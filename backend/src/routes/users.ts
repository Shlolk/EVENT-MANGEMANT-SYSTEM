import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { sendSuccess } from '../utils/response';
import { prisma } from '../prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMINISTRATOR'), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string;
    const role = req.query.role as string;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: { id: true, email: true, firstName: true, lastName: true, role: true, isVerified: true, isActive: true, createdAt: true, lastLogin: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    sendSuccess(res, { data: users, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authorize('ADMINISTRATOR'), async (req, res, next) => {
  try {
    const user = await prisma.user.update({
      where: { id: (req.params.id as string) },
      data: { isActive: req.body.isActive },
    });
    sendSuccess(res, { data: user, message: 'User status updated' });
  } catch (error) { next(error); }
});

router.patch('/:id/role', authorize('ADMINISTRATOR'), async (req, res, next) => {
  try {
    const user = await prisma.user.update({
      where: { id: (req.params.id as string) },
      data: { role: req.body.role },
    });
    sendSuccess(res, { data: user, message: 'User role updated' });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    // Users can view their own profile, admin can view any
    if (req.user?.userId !== (req.params.id as string) && req.user?.role !== 'ADMINISTRATOR') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await prisma.user.findUnique({
      where: { id: (req.params.id as string) },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, phone: true, avatar: true, bio: true, isVerified: true, createdAt: true },
    });
    sendSuccess(res, { data: user });
  } catch (error) { next(error); }
});

export default router;
