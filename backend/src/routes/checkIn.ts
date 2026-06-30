import { Router } from 'express';
import { checkInController } from '../controllers/checkin.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

router.use(authenticate);
router.post('/verify', authorize('ORGANIZER', 'VOLUNTEER', 'ADMINISTRATOR'), checkInController.verifyQR);
router.post('/:registrationId', authorize('ORGANIZER', 'VOLUNTEER', 'ADMINISTRATOR'), checkInController.checkIn);
router.get('/event/:eventId', authorize('ORGANIZER', 'ADMINISTRATOR'), checkInController.getEventCheckIns);
router.get('/event/:eventId/stats', authorize('ORGANIZER', 'ADMINISTRATOR'), checkInController.getAttendanceStats);

export default router;
