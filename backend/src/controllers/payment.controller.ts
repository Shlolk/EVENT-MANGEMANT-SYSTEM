import { Request, Response, NextFunction } from 'express';
import { paymentService } from '../services/payment.service';
import { sendSuccess } from '../utils/response';

export class PaymentController {
  async processStripe(req: Request, res: Response, next: NextFunction) {
    try {
      const { registrationId, paymentMethodId } = req.body;
      const payment = await paymentService.processStripePayment(registrationId, paymentMethodId);
      sendSuccess(res, { data: payment, message: 'Payment successful' });
    } catch (error) {
      next(error);
    }
  }

  async processRazorpay(req: Request, res: Response, next: NextFunction) {
    try {
      const { registrationId, paymentId, orderId } = req.body;
      const payment = await paymentService.processRazorpayPayment(registrationId, paymentId, orderId);
      sendSuccess(res, { data: payment, message: 'Payment successful' });
    } catch (error) {
      next(error);
    }
  }

  async refund(req: Request, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.processRefund((req.params.registrationId as string), req.body.reason);
      sendSuccess(res, { data: payment, message: 'Refund processed' });
    } catch (error) {
      next(error);
    }
  }

  async getPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.getPaymentByRegistration((req.params.registrationId as string));
      sendSuccess(res, { data: payment });
    } catch (error) {
      next(error);
    }
  }

  async createRazorpayOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const { prisma } = await import('../prisma/client');
      const registration = await prisma.registration.findUnique({
        where: { id: req.body.registrationId },
        include: { payment: true },
      });
      if (!registration?.payment) throw new Error('Payment not found');
      // In production: const order = await razorpay.orders.create({...});
      sendSuccess(res, {
        data: {
          orderId: `order_mock_${Date.now()}`,
          amount: registration.payment.amount,
          currency: 'INR',
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const paymentController = new PaymentController();
