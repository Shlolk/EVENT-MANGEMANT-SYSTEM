import QRCode from 'qrcode';
import { prisma } from '../prisma/client';
import { AppError, NotFoundError, ConflictError, ForbiddenError } from '../utils/errors';
import { logger } from '../config/logger';

interface CreateRegistrationInput {
  eventId: string;
  ticketId: string;
  quantity: number;
  couponCode?: string;
  specialRequirements?: string;
  paymentProvider?: string;
}

export class RegistrationService {
  async create(input: CreateRegistrationInput, userId: string) {
    const event = await prisma.event.findUnique({
      where: { id: input.eventId },
      select: { id: true, status: true, title: true, maxAttendees: true },
    });

    if (!event) throw new NotFoundError('Event');
    if (event.status !== 'PUBLISHED') {
      throw new AppError('Event is not accepting registrations', 400);
    }

    const ticket = await prisma.ticket.findUnique({ where: { id: input.ticketId } });
    if (!ticket || !ticket.isActive) throw new NotFoundError('Ticket');
    if (ticket.available < input.quantity) {
      throw new AppError('Not enough tickets available', 400);
    }

    if (input.quantity < ticket.minPerOrder || input.quantity > ticket.maxPerOrder) {
      throw new AppError(
        `Quantity must be between ${ticket.minPerOrder} and ${ticket.maxPerOrder}`,
        400
      );
    }

    let discountAmount = 0;
    let couponId: string | null = null;

    if (input.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: input.couponCode.toUpperCase() },
      });

      if (!coupon || !coupon.isActive) {
        throw new AppError('Invalid coupon code', 400);
      }

      if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
        throw new AppError('Coupon has reached maximum uses', 400);
      }

      if (coupon.validUntil && new Date(coupon.validUntil) < new Date()) {
        throw new AppError('Coupon has expired', 400);
      }

      if (coupon.validFrom && new Date(coupon.validFrom) > new Date()) {
        throw new AppError('Coupon is not yet valid', 400);
      }

      const totalAmount = ticket.price * input.quantity;

      if (coupon.minAmount && totalAmount < coupon.minAmount) {
        throw new AppError(`Minimum order amount of ${coupon.minAmount} required`, 400);
      }

      if (coupon.discountType === 'PERCENTAGE') {
        discountAmount = (totalAmount * coupon.discountValue) / 100;
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      couponId = coupon.id;
    }

    const totalAmount = ticket.price * input.quantity;
    const finalAmount = Math.max(0, totalAmount - discountAmount);

    // Generate QR code data
    const qrData = JSON.stringify({
      eventId: input.eventId,
      ticketId: input.ticketId,
      userId,
      timestamp: Date.now(),
    });
    const qrCode = await QRCode.toDataURL(qrData);

    const registration = await prisma.registration.create({
      data: {
        userId,
        eventId: input.eventId,
        ticketId: input.ticketId,
        couponId,
        quantity: input.quantity,
        totalAmount,
        discountAmount,
        finalAmount,
        status: finalAmount === 0 ? 'CONFIRMED' : 'CONFIRMED',
        qrCode,
        qrCodeData: qrData,
        specialRequirements: input.specialRequirements,
      },
      include: {
        event: { select: { title: true, startDate: true, endDate: true } },
        ticket: { select: { name: true, type: true, price: true } },
        payment: true,
      },
    });

    // Update ticket availability
    await prisma.ticket.update({
      where: { id: input.ticketId },
      data: {
        available: { decrement: input.quantity },
        sold: { increment: input.quantity },
      },
    });

    // Update coupon usage
    if (couponId) {
      await prisma.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    // Create payment record for paid tickets
    if (finalAmount > 0) {
      await prisma.payment.create({
        data: {
          registrationId: registration.id,
          userId,
          provider: (input.paymentProvider as any) || 'STRIPE',
          amount: finalAmount,
          status: 'PENDING',
        },
      });
    }

    // Create notification
    await prisma.notification.create({
      data: {
        userId,
        type: 'IN_APP',
        channel: 'TICKET_CONFIRMATION',
        title: 'Registration Confirmed',
        message: `Your registration for "${registration.event.title}" has been confirmed.`,
        data: { registrationId: registration.id },
      },
    });

    return registration;
  }

  async findByUser(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [registrations, total] = await Promise.all([
      prisma.registration.findMany({
        where: { userId },
        include: {
          event: {
            select: { id: true, title: true, slug: true, startDate: true, endDate: true, banner: true, venueId: true },
          },
          ticket: { select: { name: true, type: true, price: true } },
          payment: { select: { status: true, amount: true, provider: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.registration.count({ where: { userId } }),
    ]);

    return { registrations, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async findByEvent(eventId: string, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;
    const [registrations, total] = await Promise.all([
      prisma.registration.findMany({
        where: { eventId },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
          ticket: { select: { name: true, type: true, price: true } },
          payment: { select: { status: true, amount: true } },
          checkIn: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.registration.count({ where: { eventId } }),
    ]);

    return { registrations, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async cancel(id: string, userId: string) {
    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { payment: true, event: { select: { title: true } } },
    });

    if (!registration) throw new NotFoundError('Registration');
    if (registration.userId !== userId) {
      throw new ForbiddenError('Not authorized');
    }
    if (registration.status === 'CANCELLED') {
      throw new AppError('Registration already cancelled', 400);
    }

    const updated = await prisma.registration.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    // Restore ticket availability
    await prisma.ticket.update({
      where: { id: registration.ticketId },
      data: {
        available: { increment: registration.quantity },
        sold: { decrement: registration.quantity },
      },
    });

    return updated;
  }

  async getRegistrationStats(eventId: string) {
    const [total, checkedIn, cancelled, byTicket] = await Promise.all([
      prisma.registration.count({ where: { eventId } }),
      prisma.registration.count({ where: { eventId, attended: true } }),
      prisma.registration.count({ where: { eventId, status: 'CANCELLED' } }),
      prisma.registration.groupBy({
        by: ['ticketId'],
        where: { eventId },
        _count: true,
      }),
    ]);

    return { total, checkedIn, cancelled, byTicket };
  }
}

export const registrationService = new RegistrationService();
