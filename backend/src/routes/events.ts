import { Router } from 'express';
import { eventController } from '../controllers/event.controller';
import { authenticate, authorize, optionalAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createEventSchema, updateEventSchema, eventQuerySchema } from '../validators/event';
import { createVenueSchema } from '../validators';
import { uploadFields } from '../middlewares/upload';

const router = Router();

router.get('/featured', eventController.getFeatured);
router.get('/upcoming', eventController.getUpcoming);
router.get('/venues', eventController.getAllVenues);

router.get('/', validate(eventQuerySchema), eventController.findAll);
router.get('/:slug', eventController.findBySlug);

router.use(authenticate);

router.post('/', authorize('ORGANIZER', 'ADMINISTRATOR'), uploadFields, validate(createEventSchema), eventController.create);
router.patch('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), validate(updateEventSchema), eventController.update);
router.delete('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), eventController.delete);
router.patch('/:id/status', authorize('ORGANIZER', 'ADMINISTRATOR'), eventController.updateStatus);
router.post('/:id/duplicate', authorize('ORGANIZER', 'ADMINISTRATOR'), eventController.duplicate);
router.get('/detail/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), eventController.findById);

router.post('/venues', authorize('ORGANIZER', 'ADMINISTRATOR'), validate(createVenueSchema), eventController.createVenue);

export default router;
