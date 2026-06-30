import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

router.use(authenticate);
router.post('/stripe', paymentController.processStripe);
router.post('/razorpay', paymentController.processRazorpay);
router.post('/razorpay/order', paymentController.createRazorpayOrder);
router.get('/:registrationId', paymentController.getPayment);

router.post('/:registrationId/refund', authorize('ORGANIZER', 'ADMINISTRATOR'), paymentController.refund);

export default router;
