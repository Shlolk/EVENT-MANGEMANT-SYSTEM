import { Router } from 'express';
import { ticketController } from '../controllers/ticket.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createTicketSchema, updateTicketSchema } from '../validators/ticket';

const router = Router();

router.get('/event/:eventId', ticketController.getByEvent);

router.use(authenticate);
router.post('/', authorize('ORGANIZER', 'ADMINISTRATOR'), validate(createTicketSchema), ticketController.create);
router.patch('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), validate(updateTicketSchema), ticketController.update);
router.delete('/:id', authorize('ORGANIZER', 'ADMINISTRATOR'), ticketController.delete);

export default router;
