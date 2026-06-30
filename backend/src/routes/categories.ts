import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { sendSuccess, sendCreated } from '../utils/response';
import { prisma } from '../prisma/client';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    sendSuccess(res, { data: categories });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const category = await prisma.category.findUnique({ where: { id: (req.params.id as string) } });
    sendSuccess(res, { data: category });
  } catch (error) {
    next(error);
  }
});

router.use(authenticate);
router.post('/', authorize('ADMINISTRATOR'), async (req, res, next) => {
  try {
    const category = await prisma.category.create({
      data: {
        ...req.body,
        slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      },
    });
    sendCreated(res, category, 'Category created');
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authorize('ADMINISTRATOR'), async (req, res, next) => {
  try {
    const category = await prisma.category.update({
      where: { id: (req.params.id as string) },
      data: req.body,
    });
    sendSuccess(res, { data: category, message: 'Category updated' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authorize('ADMINISTRATOR'), async (req, res, next) => {
  try {
    await prisma.category.delete({ where: { id: (req.params.id as string) } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
