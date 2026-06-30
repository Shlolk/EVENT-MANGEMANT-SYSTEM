import { prisma } from '../prisma/client';
import { NotFoundError, ConflictError } from '../utils/errors';

export class CheckInService {
  async verifyQR(qrCodeData: string) {
    let data: any;
    try {
      data = JSON.parse(qrCodeData);
    } catch {
      throw new NotFoundError('Invalid QR code');
    }

    const registration = await prisma.registration.findFirst({
      where: {
        eventId: data.eventId,
        userId: data.userId,
        ticketId: data.ticketId,
        status: { not: 'CANCELLED' },
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, avatar: true } },
        ticket: { select: { name: true, type: true } },
        event: { select: { id: true, title: true, startDate: true } },
        checkIn: true,
      },
    });

    if (!registration) {
      throw new NotFoundError('Registration not found');
    }

    return registration;
  }

  async checkIn(registrationId: string, checkedInBy: string, options?: { isLateEntry?: boolean; notes?: string; deviceInfo?: string; location?: string }) {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { checkIn: true },
    });

    if (!registration) throw new NotFoundError('Registration');

    if (registration.status === 'CANCELLED') {
      throw new ConflictError('Registration is cancelled');
    }

    if (registration.checkIn) {
      return {
        duplicate: true,
        checkIn: registration.checkIn,
        registration,
      };
    }

    const checkIn = await prisma.checkIn.create({
      data: {
        registrationId,
        eventId: registration.eventId,
        userId: registration.userId,
        checkedInBy,
        isLateEntry: options?.isLateEntry || false,
        notes: options?.notes,
        deviceInfo: options?.deviceInfo,
        location: options?.location,
        method: 'QR_SCAN',
      },
    });

    await prisma.registration.update({
      where: { id: registrationId },
      data: {
        status: 'CHECKED_IN',
        attended: true,
        checkInTime: new Date(),
        isLateEntry: options?.isLateEntry || false,
      },
    });

    return { duplicate: false, checkIn, registration };
  }

  async manualCheckIn(eventId: string, userId: string, checkedInBy: string) {
    const registration = await prisma.registration.findFirst({
      where: { eventId, userId, status: { not: 'CANCELLED' } },
    });

    if (!registration) throw new NotFoundError('Registration');
    if (registration.checkInTime) throw new ConflictError('Already checked in');

    return this.checkIn(registration.id, checkedInBy);
  }

  async getEventCheckIns(eventId: string, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;
    const [checkIns, total] = await Promise.all([
      prisma.checkIn.findMany({
        where: { eventId },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
          registration: {
            include: { ticket: { select: { name: true, type: true } } },
          },
        },
        orderBy: { checkInTime: 'desc' },
        skip,
        take: limit,
      }),
      prisma.checkIn.count({ where: { eventId } }),
    ]);

    return { checkIns, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getAttendanceStats(eventId: string) {
    const [total, checkedIn, lateEntries] = await Promise.all([
      prisma.registration.count({ where: { eventId, status: { not: 'CANCELLED' } } }),
      prisma.checkIn.count({ where: { eventId } }),
      prisma.checkIn.count({ where: { eventId, isLateEntry: true } }),
    ]);

    return {
      total,
      checkedIn,
      lateEntries,
      attendanceRate: total > 0 ? ((checkedIn / total) * 100).toFixed(1) : '0',
    };
  }
}

export const checkInService = new CheckInService();
