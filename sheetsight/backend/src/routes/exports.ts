import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/:dashboardId/export', async (req: AuthRequest, res: Response) => {
  try {
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: req.params.dashboardId },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    const job = await prisma.exportJob.create({
      data: { dashboardId: req.params.dashboardId, status: 'pending' },
    });
    res.status(201).json({ jobId: job.id, status: 'pending' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:dashboardId/embed', async (req: AuthRequest, res: Response) => {
  try {
    const dashboard = await prisma.dashboard.findFirst({
      where: { id: req.params.dashboardId },
      include: { project: { select: { userId: true } } },
    });
    if (!dashboard || dashboard.project.userId !== req.userId) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    const embedUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/embed/${dashboard.id}`;
    const snippet = `<iframe src="${embedUrl}" width="800" height="600" frameborder="0"></iframe>`;
    res.json({ embedUrl, snippet });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:jobId', async (req: AuthRequest, res: Response) => {
  try {
    const job = await prisma.exportJob.findUnique({
      where: { id: req.params.jobId },
    });
    if (!job) {
      return res.status(404).json({ error: 'Export job not found' });
    }
    res.json(job);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
