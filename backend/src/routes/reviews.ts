import { Router } from 'express';
import { reviewController } from '../controllers/review.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createReviewSchema } from '../validators';

const router = Router();

router.get('/event/:eventId', reviewController.getByEvent);

router.use(authenticate);
router.post('/', validate(createReviewSchema), reviewController.create);
router.delete('/:id', reviewController.delete);

export default router;
