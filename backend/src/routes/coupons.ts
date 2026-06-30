import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';
import { prisma } from '../prisma/client';
import { createCouponSchema } from '../validators/ticket';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ORGANIZER', 'ADMINISTRATOR'), validate(createCouponSchema), async (req, res, next) => {
  try {
    const organizer = await prisma.organizer.findUnique({ where: { userId: req.user!.userId } });
    if (!organizer) throw new Error('Organizer not found');
    const coupon = await prisma.coupon.create({
      data: {
        ...req.body,
        organizerId: organizer.id,
        validFrom: req.body.validFrom ? new Date(req.body.validFrom) : undefined,
        validUntil: req.body.validUntil ? new Date(req.body.validUntil) : undefined,
      },
    });
    sendCreated(res, coupon, 'Coupon created');
  } catch (error) { next(error); }
});

router.get('/', authorize('ORGANIZER', 'ADMINISTRATOR'), async (req, res, next) => {
  try {
    const organizer = await prisma.organizer.findUnique({ where: { userId: req.user!.userId } });
    if (!organizer) throw new Error('Organizer not found');
    const coupons = await prisma.coupon.findMany({
      where: { organizerId: organizer.id },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, { data: coupons });
  } catch (error) { next(error); }
});

router.get('/validate/:code', async (req, res, next) => {
  try {
    const coupon = await prisma.coupon.findUnique({ where: { code: (req.params.code as string).toUpperCase() } });
    if (!coupon || !coupon.isActive) {
      return sendSuccess(res, { data: { valid: false, message: 'Invalid coupon code' } });
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return sendSuccess(res, { data: { valid: false, message: 'Coupon has expired' } });
    }
    sendSuccess(res, { data: { valid: true, coupon } });
  } catch (error) { next(error); }
});

router.delete('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), async (req, res, next) => {
  try {
    await prisma.coupon.update({ where: { id: (req.params.id as string) }, data: { isActive: false } });
    sendNoContent(res);
  } catch (error) { next(error); }
});

export default router;
