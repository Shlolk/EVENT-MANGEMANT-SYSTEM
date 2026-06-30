import { Router } from 'express';
import { speakerController } from '../controllers/speaker.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createSpeakerSchema } from '../validators';

const router = Router();

router.get('/event/:eventId', speakerController.getByEvent);

router.use(authenticate);
router.post('/', authorize('ORGANIZER', 'ADMINISTRATOR'), validate(createSpeakerSchema), speakerController.create);
router.patch('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), speakerController.update);
router.delete('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), speakerController.delete);

export default router;
