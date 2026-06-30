import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';
import { NotFoundError } from '../utils/errors';

export class SpeakerController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const speaker = await prisma.speaker.create({ data: req.body });
      sendCreated(res, speaker, 'Speaker added');
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const speaker = await prisma.speaker.findUnique({ where: { id: (req.params.id as string) } });
      if (!speaker) throw new NotFoundError('Speaker');
      const updated = await prisma.speaker.update({ where: { id: (req.params.id as string) }, data: req.body });
      sendSuccess(res, { data: updated, message: 'Speaker updated' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.speaker.delete({ where: { id: (req.params.id as string) } });
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }

  async getByEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const speakers = await prisma.speaker.findMany({
        where: { eventId: (req.params.eventId as string) },
        orderBy: { order: 'asc' },
      });
      sendSuccess(res, { data: speakers });
    } catch (error) {
      next(error);
    }
  }
}

export const speakerController = new SpeakerController();
