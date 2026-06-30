import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { sendSuccess, sendCreated } from '../utils/response';

export class NotificationController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;
      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where: { userId: req.user!.userId },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.notification.count({ where: { userId: req.user!.userId } }),
      ]);
      sendSuccess(res, {
        data: notifications,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.notification.updateMany({
        where: { id: { in: req.body.ids || [(req.params.id as string)] }, userId: req.user!.userId },
        data: { isRead: true, readAt: new Date() },
      });
      sendSuccess(res, { message: 'Notifications marked as read' });
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await prisma.notification.count({
        where: { userId: req.user!.userId, isRead: false },
      });
      sendSuccess(res, { data: { count } });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const notification = await prisma.notification.create({ data: req.body });
      sendCreated(res, notification, 'Notification sent');
    } catch (error) {
      next(error);
    }
  }
}

export const notificationController = new NotificationController();
