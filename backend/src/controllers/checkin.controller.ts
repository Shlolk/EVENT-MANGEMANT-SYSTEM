import { Request, Response, NextFunction } from 'express';
import { checkInService } from '../services/checkin.service';
import { sendSuccess } from '../utils/response';

export class CheckInController {
  async verifyQR(req: Request, res: Response, next: NextFunction) {
    try {
      const registration = await checkInService.verifyQR(req.body.qrData);
      sendSuccess(res, { data: registration });
    } catch (error) {
      next(error);
    }
  }

  async checkIn(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await checkInService.checkIn((req.params.registrationId as string), req.user!.userId, {
        isLateEntry: req.body.isLateEntry,
        notes: req.body.notes,
        deviceInfo: req.headers['user-agent'],
      });
      const message = result.duplicate ? 'Duplicate check-in detected' : 'Check-in successful';
      sendSuccess(res, { data: result, message });
    } catch (error) {
      next(error);
    }
  }

  async getEventCheckIns(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const result = await checkInService.getEventCheckIns((req.params.eventId as string), page, limit);
      sendSuccess(res, { data: result.checkIns, meta: result.pagination });
    } catch (error) {
      next(error);
    }
  }

  async getAttendanceStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await checkInService.getAttendanceStats((req.params.eventId as string));
      sendSuccess(res, { data: stats });
    } catch (error) {
      next(error);
    }
  }
}

export const checkInController = new CheckInController();
