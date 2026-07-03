import { Router, Response } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800') },
});

router.use(authenticate);

router.post('/upload', upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, name } = req.body;
    if (!projectId || !name) {
      return res.status(400).json({ error: 'projectId and name are required' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: req.userId },
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const csvString = req.file.buffer.toString('utf-8');
    const records = parse(csvString, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (records.length === 0) {
      return res.status(400).json({ error: 'CSV file is empty' });
    }

    const columns = Object.keys(records[0]);
    const dataset = await prisma.dataset.create({
      data: {
        projectId,
        name,
        source: 'csv',
        columns,
        rowCount: records.length,
      },
    });

    await prisma.dataRow.createMany({
      data: records.map((row: any, index: number) => ({
        datasetId: dataset.id,
        rowIndex: index,
        data: row,
      })),
    });

    res.status(201).json(dataset);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/google-import', async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, name, sheetId, range } = req.body;
    if (!projectId || !name || !sheetId) {
      return res.status(400).json({ error: 'projectId, name, and sheetId are required' });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: req.userId },
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const dataset = await prisma.dataset.create({
      data: {
        projectId,
        name,
        source: 'google_sheets',
        columns: [],
        rowCount: 0,
        sheetId,
      },
    });

    res.status(201).json(dataset);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const dataset = await prisma.dataset.findFirst({
      where: { id: req.params.id },
      include: { project: { select: { userId: true } } },
    });
    if (!dataset || dataset.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dataset not found' });
    }
    res.json(dataset);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/data', async (req: AuthRequest, res: Response) => {
  try {
    const dataset = await prisma.dataset.findFirst({
      where: { id: req.params.id },
      include: { project: { select: { userId: true } } },
    });
    if (!dataset || dataset.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 100;
    const skip = (page - 1) * limit;

    const [rows, total] = await Promise.all([
      prisma.dataRow.findMany({
        where: { datasetId: dataset.id },
        orderBy: { rowIndex: 'asc' },
        skip,
        take: limit,
      }),
      prisma.dataRow.count({ where: { datasetId: dataset.id } }),
    ]);

    res.json({
      columns: dataset.columns,
      rows: rows.map(r => r.data),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const dataset = await prisma.dataset.findFirst({
      where: { id: req.params.id },
      include: { project: { select: { userId: true } } },
    });
    if (!dataset || dataset.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dataset not found' });
    }
    await prisma.dataset.delete({ where: { id: req.params.id } });
    res.json({ message: 'Dataset deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
