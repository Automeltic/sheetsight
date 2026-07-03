import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';
import { scheduleSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = scheduleSchema.parse(req.body);
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: data.dashboardId },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    const schedule = await prisma.schedule.create({
      data: {
        dashboardId: data.dashboardId,
        cron: data.cron,
        enabled: data.enabled ?? true,
      },
    });
    res.status(201).json(schedule);
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const schedule = await prisma.schedule.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!schedule || schedule.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    res.json(schedule);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const schedule = await prisma.schedule.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!schedule || schedule.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    const updated = await prisma.schedule.update({
      where: { id: req.params.id },
      data: { cron: req.body.cron, enabled: req.body.enabled },
    });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const schedule = await prisma.schedule.findFirst({
      where: { id: req.params.id },
      include: { dashboard: { include: { project: { select: { userId: true } } } } },
    });
    if (!schedule || schedule.dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    await prisma.schedule.delete({ where: { id: req.params.id } });
    res.json({ message: 'Schedule deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
