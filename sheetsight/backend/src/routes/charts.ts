import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';
import { chartSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = chartSchema.parse(req.body);
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: data.dashboardId },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    const chart = await prisma.chart.create({
      data: {
        dashboardId: data.dashboardId,
        datasetId: data.datasetId,
        title: data.title,
        chartType: data.chartType,
        xField: data.xField,
        yField: data.yField,
        colorField: data.colorField,
        options: data.options || {},
        position: data.position || { x: 0, y: 0, w: 6, h: 4 },
      },
    });
    res.status(201).json(chart);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const chart = await prisma.chart.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!chart || chart.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Chart not found' });
    }
    const updated = await prisma.chart.update({
      where: { id: req.params.id },
      data: {
        title: req.body.title,
        chartType: req.body.chartType,
        xField: req.body.xField,
        yField: req.body.yField,
        colorField: req.body.colorField,
        options: req.body.options,
        position: req.body.position,
      },
    });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const chart = await prisma.chart.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!chart || chart.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Chart not found' });
    }
    await prisma.chart.delete({ where: { id: req.params.id } });
    res.json({ message: 'Chart deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
