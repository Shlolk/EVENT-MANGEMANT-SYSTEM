import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { getFirestore } from '../firebase';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';

const firestore = getFirestore();

export class ReviewController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { eventId } = req.body;
      const userId = req.user!.userId;

      const existing = await prisma.review.findFirst({
        where: { userId, eventId },
      });
      if (existing) {
        const updated = await prisma.review.update({
          where: { id: existing.id },
          data: { rating: req.body.rating, comment: req.body.comment },
        });
        return sendSuccess(res, { data: updated, message: 'Review updated' });
      }
      const review = await prisma.review.create({
        data: { ...req.body, userId },
        include: { user: { select: { firstName: true, lastName: true, avatar: true } } },
      });
      sendCreated(res, review, 'Review submitted');
    } catch (error) {
      next(error);
    }
  }

  async getByEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const eventId = req.params.eventId as string;
      const reviews = await prisma.review.findMany({
        where: { eventId, isApproved: true },
        include: { user: { select: { firstName: true, lastName: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
      });

      const allSnap = await firestore.collection('reviews')
        .where('eventId', '==', eventId)
        .where('isApproved', '==', true)
        .get();
      const total = allSnap.size;
      const ratings = allSnap.docs.map((d) => d.data().rating || 0);
      const averageRating = total > 0 ? ratings.reduce((s, r) => s + r, 0) / total : 0;

      sendSuccess(res, { data: { reviews, stats: { averageRating, total } } });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const review = await prisma.review.findUnique({ where: { id } });
      if (!review || review.userId !== req.user!.userId) {
        return sendNoContent(res);
      }
      await prisma.review.delete({ where: { id } });
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
