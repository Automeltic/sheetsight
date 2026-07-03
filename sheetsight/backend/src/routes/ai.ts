import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/analyze', async (req: AuthRequest, res: Response) => {
  try {
    const { datasetId } = req.body;
    if (!datasetId) {
      return res.status(400).json({ error: 'datasetId is required' });
    }

    const dataset = await prisma.dataset.findFirst({
      where: { id: datasetId },
      include: { project: { select: { userId: true } } },
    });
    if (!dataset || dataset.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    const existing = await prisma.analysisResult.findUnique({
      where: { datasetId },
    });
    if (existing) {
      return res.json(existing);
    }

    const rows = await prisma.dataRow.findMany({
      where: { datasetId },
      orderBy: { rowIndex: 'asc' },
    });

    const numericColumns = (dataset.columns as string[]).filter(col => {
      return rows.some(r => {
        const val = (r.data as any)[col];
        return val !== undefined && val !== null && val !== '' && !isNaN(Number(val));
      });
    });

    const chartSuggestions = numericColumns.slice(0, 3).map((col, i) => ({
      title: `${col} Analysis`,
      chartType: i === 0 ? 'BAR' : i === 1 ? 'LINE' : 'PIE',
      xField: dataset.columns[0] as string,
      yField: col,
    }));

    const anomalies: any[] = [];
    for (const col of numericColumns.slice(0, 5)) {
      const values = rows
        .map(r => Number((r.data as any)[col]))
        .filter(v => !isNaN(v));
      if (values.length < 3) continue;
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const std = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
      if (std === 0) continue;
      values.forEach((val, idx) => {
        const zScore = Math.abs((val - mean) / std);
        if (zScore > 2) {
          anomalies.push({ row: idx, field: col, value: val, zScore: Math.round(zScore * 100) / 100 });
        }
      });
    }

    const summary = `Analysis complete for "${dataset.name}". Found ${numericColumns.length} numeric columns, ${anomalies.length} anomalies detected. Top chart suggestion: ${chartSuggestions[0]?.title || 'N/A'}.`;

    const result = await prisma.analysisResult.create({
      data: {
        datasetId,
        status: 'completed',
        chartSuggestions,
        anomalies,
        summary,
      },
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/status/:datasetId', async (req: AuthRequest, res: Response) => {
  try {
    const dataset = await prisma.dataset.findFirst({
      where: { id: req.params.datasetId },
      include: { project: { select: { userId: true } } },
    });
    if (!dataset || dataset.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dataset not found' });
    }
    const result = await prisma.analysisResult.findUnique({
      where: { datasetId: req.params.datasetId },
    });
    if (!result) {
      return res.json({ status: 'not_started' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
