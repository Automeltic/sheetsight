import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';
import { dashboardSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.get('/detail/:id', async (req: AuthRequest, res: Response) => {
  try {
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: req.params.id },
      include: {
        charts: true,
        filters: true,
        project: { select: { userId: true } },
      },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    res.json(dashboard);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:projectId', async (req: AuthRequest, res: Response) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.projectId, userId: req.userId },
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const dashboards = await prisma.dashboard.findMany({
      where: { projectId: req.params.projectId },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(dashboards);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = dashboardSchema.parse(req.body);
    const project = await prisma.project.findFirst({
      where: { id: data.projectId, userId: req.userId },
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const dashboard = await prisma.dashboard.create({
      data: { projectId: data.projectId, name: data.name },
    });
    res.status(201).json(dashboard);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: req.params.id },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    const updated = await prisma.dashboard.update({
      where: { id: req.params.id },
      data: { name: req.body.name, layout: req.body.layout },
    });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: req.params.id },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    await prisma.dashboard.delete({ where: { id: req.params.id } });
    res.json({ message: 'Dashboard deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
