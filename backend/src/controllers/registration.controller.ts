import { Request, Response, NextFunction } from 'express';
import { registrationService } from '../services/registration.service';
import { sendSuccess, sendCreated } from '../utils/response';

export class RegistrationController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const registration = await registrationService.create(req.body, req.user!.userId);
      sendCreated(res, registration, 'Registration successful');
    } catch (error) {
      next(error);
    }
  }

  async myRegistrations(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await registrationService.findByUser(req.user!.userId, page, limit);
      sendSuccess(res, { data: result.registrations, meta: result.pagination });
    } catch (error) {
      next(error);
    }
  }

  async getByEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const result = await registrationService.findByEvent((req.params.eventId as string), page, limit);
      sendSuccess(res, { data: result.registrations, meta: result.pagination });
    } catch (error) {
      next(error);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const registration = await registrationService.cancel((req.params.id as string), req.user!.userId);
      sendSuccess(res, { data: registration, message: 'Registration cancelled' });
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await registrationService.getRegistrationStats((req.params.eventId as string));
      sendSuccess(res, { data: stats });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { prisma } = await import('../prisma/client');
      const registration = await prisma.registration.findUnique({
        where: { id: (req.params.id as string) },
        include: {
          event: true,
          ticket: true,
          payment: true,
          checkIn: true,
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      });
      sendSuccess(res, { data: registration });
    } catch (error) {
      next(error);
    }
  }
}

export const registrationController = new RegistrationController();
