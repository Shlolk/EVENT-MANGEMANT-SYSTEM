import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { sendSuccess, sendCreated } from '../utils/response';
import { NotFoundError } from '../utils/errors';

export class TicketController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await prisma.event.findUnique({ where: { id: req.body.eventId } });
      if (!event) throw new NotFoundError('Event');
      if (event.organizerId !== req.user!.userId) {
        throw new Error('Not authorized');
      }
      const ticket = await prisma.ticket.create({
        data: {
          ...req.body,
          available: req.body.quantity,
          salesStart: req.body.salesStart ? new Date(req.body.salesStart) : undefined,
          salesEnd: req.body.salesEnd ? new Date(req.body.salesEnd) : undefined,
        },
      });
      sendCreated(res, ticket, 'Ticket created');
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const ticket = await prisma.ticket.findUnique({ where: { id: (req.params.id as string) }, include: { event: true } });
      if (!ticket) throw new NotFoundError('Ticket');
      if (ticket.event.organizerId !== req.user!.userId) throw new Error('Not authorized');

      const updated = await prisma.ticket.update({
        where: { id: (req.params.id as string) },
        data: {
          ...req.body,
          ...(req.body.quantity && { available: req.body.quantity - ticket.sold }),
          salesStart: req.body.salesStart ? new Date(req.body.salesStart) : undefined,
          salesEnd: req.body.salesEnd ? new Date(req.body.salesEnd) : undefined,
        },
      });
      sendSuccess(res, { data: updated, message: 'Ticket updated' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const ticket = await prisma.ticket.findUnique({ where: { id: (req.params.id as string) }, include: { event: true } });
      if (!ticket) throw new NotFoundError('Ticket');
      if (ticket.event.organizerId !== req.user!.userId) throw new Error('Not authorized');
      await prisma.ticket.update({ where: { id: (req.params.id as string) }, data: { isActive: false } });
      sendSuccess(res, { message: 'Ticket deactivated' });
    } catch (error) {
      next(error);
    }
  }

  async getByEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const tickets = await prisma.ticket.findMany({
        where: { eventId: (req.params.eventId as string), isActive: true },
        orderBy: { price: 'asc' },
      });
      sendSuccess(res, { data: tickets });
    } catch (error) {
      next(error);
    }
  }
}

export const ticketController = new TicketController();
