import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';
import { NotFoundError } from '../utils/errors';

export class ReviewController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const existing = await prisma.review.findUnique({
        where: { userId_eventId: { userId: req.user!.userId, eventId: req.body.eventId } },
      });
      if (existing) {
        const updated = await prisma.review.update({
          where: { id: existing.id },
          data: { rating: req.body.rating, comment: req.body.comment },
        });
        return sendSuccess(res, { data: updated, message: 'Review updated' });
      }
      const review = await prisma.review.create({
        data: { ...req.body, userId: req.user!.userId },
        include: { user: { select: { firstName: true, lastName: true, avatar: true } } },
      });
      sendCreated(res, review, 'Review submitted');
    } catch (error) {
      next(error);
    }
  }

  async getByEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await prisma.review.findMany({
        where: { eventId: req.params.eventId, isApproved: true },
        include: { user: { select: { firstName: true, lastName: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
      });
      const stats = await prisma.review.aggregate({
        where: { eventId: req.params.eventId, isApproved: true },
        _avg: { rating: true },
        _count: true,
      });
      sendSuccess(res, { data: { reviews, stats: { averageRating: stats._avg.rating || 0, total: stats._count } } });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.review.delete({ where: { id: req.params.id, userId: req.user!.userId } });
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
