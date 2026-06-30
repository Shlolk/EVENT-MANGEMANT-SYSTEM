import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { sendSuccess, sendCreated } from '../utils/response';
import { prisma } from '../prisma/client';
import { NotFoundError } from '../utils/errors';

const router = Router();

router.use(authenticate);

router.get('/profile', async (req, res, next) => {
  try {
    const organizer = await prisma.organizer.findUnique({
      where: { userId: req.user!.userId },
      include: { user: { select: { firstName: true, lastName: true, email: true, avatar: true } } },
    });
    sendSuccess(res, { data: organizer });
  } catch (error) {
    next(error);
  }
});

router.patch('/profile', async (req, res, next) => {
  try {
    const organizer = await prisma.organizer.update({
      where: { userId: req.user!.userId },
      data: req.body,
    });
    sendSuccess(res, { data: organizer, message: 'Organizer profile updated' });
  } catch (error) {
    next(error);
  }
});

router.get('/events', async (req, res, next) => {
  try {
    const organizer = await prisma.organizer.findUnique({ where: { userId: req.user!.userId } });
    if (!organizer) throw new NotFoundError('Organizer');
    const events = await prisma.event.findMany({
      where: { organizerId: organizer.id },
      include: {
        _count: { select: { registrations: true } },
        tickets: { select: { sold: true, price: true, available: true } },
        venue: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, { data: events });
  } catch (error) {
    next(error);
  }
});

export default router;
