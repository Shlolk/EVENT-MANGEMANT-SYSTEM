import { prisma } from '../prisma/client';
import { AppError, NotFoundError } from '../utils/errors';
import { config } from '../config';
import { logger } from '../config/logger';

export class PaymentService {
  async processStripePayment(registrationId: string, paymentMethodId: string) {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { payment: true, event: true },
    });

    if (!registration || !registration.payment) throw new NotFoundError('Registration');

    try {
      // In production, use Stripe SDK:
      // const paymentIntent = await stripe.paymentIntents.create({...});

      const payment = await prisma.payment.update({
        where: { id: registration.payment.id },
        data: {
          status: 'SUCCESSFUL',
          transactionId: `pi_mock_${Date.now()}`,
          providerPaymentId: paymentMethodId,
          paidAt: new Date(),
        },
      });

      await prisma.registration.update({
        where: { id: registrationId },
        data: { status: 'CONFIRMED' },
      });

      return payment;
    } catch (error) {
      await prisma.payment.update({
        where: { id: registration.payment.id },
        data: { status: 'FAILED' },
      });
      throw new AppError('Payment processing failed', 400);
    }
  }

  async processRazorpayPayment(registrationId: string, paymentId: string, orderId: string) {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { payment: true },
    });

    if (!registration || !registration.payment) throw new NotFoundError('Registration');

    const payment = await prisma.payment.update({
      where: { id: registration.payment.id },
      data: {
        status: 'SUCCESSFUL',
        transactionId: paymentId,
        providerOrderId: orderId,
        paidAt: new Date(),
      },
    });

    await prisma.registration.update({
      where: { id: registrationId },
      data: { status: 'CONFIRMED' },
    });

    return payment;
  }

  async processRefund(registrationId: string, reason?: string) {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { payment: true },
    });

    if (!registration || !registration.payment) throw new NotFoundError('Registration');
    if (registration.payment.status !== 'SUCCESSFUL') {
      throw new AppError('Payment is not eligible for refund', 400);
    }

    const payment = await prisma.payment.update({
      where: { id: registration.payment.id },
      data: {
        status: 'REFUNDED',
        refundAmount: registration.payment.amount,
        refundReason: reason,
        refundedAt: new Date(),
      },
    });

    await prisma.registration.update({
      where: { id: registrationId },
      data: {
        status: 'CANCELLED',
        refundAmount: registration.payment.amount,
        refundReason: reason,
        cancelledAt: new Date(),
      },
    });

    return payment;
  }

  async getPaymentByRegistration(registrationId: string) {
    return prisma.payment.findUnique({
      where: { registrationId },
    });
  }

  async getRevenueStats(userId?: string) {
    const where: any = { payment: { status: 'SUCCESSFUL' } };
    if (userId) {
      where.userId = userId;
    }

    const payments = await prisma.payment.findMany({
      where: { status: 'SUCCESSFUL' },
      select: { amount: true, createdAt: true, currency: true },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalTransactions = payments.length;

    return { totalRevenue, totalTransactions, averageOrderValue: totalTransactions > 0 ? totalRevenue / totalTransactions : 0 };
  }
}

export const paymentService = new PaymentService();
