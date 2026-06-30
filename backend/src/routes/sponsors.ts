import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';
import { prisma } from '../prisma/client';

const router = Router();

router.get('/event/:eventId', async (req, res, next) => {
  try {
    const sponsors = await prisma.sponsor.findMany({
      where: { eventId: (req.params.eventId as string), isActive: true },
      orderBy: { order: 'asc' },
    });
    sendSuccess(res, { data: sponsors });
  } catch (error) { next(error); }
});

router.use(authenticate);
router.post('/', authorize('ORGANIZER', 'ADMINISTRATOR'), async (req, res, next) => {
  try {
    const { eventId, organizerId } = req.body;
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event || event.organizerId !== organizerId) throw new Error('Not authorized');
    const sponsor = await prisma.sponsor.create({ data: req.body });
    sendCreated(res, sponsor, 'Sponsor added');
  } catch (error) { next(error); }
});

router.patch('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), async (req, res, next) => {
  try {
    const sponsor = await prisma.sponsor.update({ where: { id: (req.params.id as string) }, data: req.body });
    sendSuccess(res, { data: sponsor, message: 'Sponsor updated' });
  } catch (error) { next(error); }
});

router.delete('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), async (req, res, next) => {
  try {
    await prisma.sponsor.delete({ where: { id: (req.params.id as string) } });
    sendNoContent(res);
  } catch (error) { next(error); }
});

export default router;
