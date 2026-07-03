import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';
import { filterSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = filterSchema.parse(req.body);
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: data.dashboardId },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    const filter = await prisma.filter.create({
      data: {
        dashboardId: data.dashboardId,
        datasetId: data.datasetId,
        field: data.field,
        type: data.type,
        value: data.value ?? null,
      },
    });
    res.status(201).json(filter);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const filter = await prisma.filter.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!filter || filter.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Filter not found' });
    }
    const updated = await prisma.filter.update({
      where: { id: req.params.id },
      data: { field: req.body.field, type: req.body.type, value: req.body.value },
    });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const filter = await prisma.filter.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!filter || filter.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Filter not found' });
    }
    await prisma.filter.delete({ where: { id: req.params.id } });
    res.json({ message: 'Filter deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
