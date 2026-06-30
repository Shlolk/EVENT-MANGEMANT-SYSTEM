import { Router } from 'express';
import { registrationController } from '../controllers/registration.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createRegistrationSchema } from '../validators/ticket';

const router = Router();

router.use(authenticate);
router.post('/', validate(createRegistrationSchema), registrationController.create);
router.get('/my', registrationController.myRegistrations);
router.get('/:id', registrationController.getById);
router.post('/:id/cancel', registrationController.cancel);

router.get('/event/:eventId', authorize('ORGANIZER', 'ADMINISTRATOR'), registrationController.getByEvent);
router.get('/event/:eventId/stats', authorize('ORGANIZER', 'ADMINISTRATOR'), registrationController.getStats);

export default router;
