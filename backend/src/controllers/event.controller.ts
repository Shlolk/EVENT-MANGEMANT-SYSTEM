import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/event.service';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';

export class EventController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = (req.files as any)?.banner?.[0]?.filename;
      const gallery = (req.files as any)?.gallery?.map((f: any) => f.filename);
      const event = await eventService.create(req.body, req.user!.userId, banner, gallery);
      sendCreated(res, event, 'Event created');
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = {
        ...req.query,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 12,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
        featured: req.query.featured === 'true',
      };
      const result = await eventService.findAll(query);
      sendSuccess(res, { data: result.events, meta: result.pagination });
    } catch (error) {
      next(error);
    }
  }

  async findBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.findBySlug((req.params.slug as string));
      sendSuccess(res, { data: event });
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.findById((req.params.id as string));
      sendSuccess(res, { data: event });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.update((req.params.id as string), req.body, req.user!.userId);
      sendSuccess(res, { data: event, message: 'Event updated' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await eventService.delete((req.params.id as string), req.user!.userId);
      sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.updateStatus((req.params.id as string), req.body.status, req.user!.userId);
      sendSuccess(res, { data: event, message: `Event ${req.body.status.toLowerCase()}` });
    } catch (error) {
      next(error);
    }
  }

  async duplicate(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.duplicate((req.params.id as string), req.user!.userId);
      sendCreated(res, event, 'Event duplicated');
    } catch (error) {
      next(error);
    }
  }

  async getFeatured(req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.getFeatured();
      sendSuccess(res, { data: events });
    } catch (error) {
      next(error);
    }
  }

  async getUpcoming(req: Request, res: Response, next: NextFunction) {
    try {
      const events = await eventService.getUpcoming();
      sendSuccess(res, { data: events });
    } catch (error) {
      next(error);
    }
  }

  async createVenue(req: Request, res: Response, next: NextFunction) {
    try {
      const venue = await eventService.createVenue(req.body);
      sendCreated(res, venue, 'Venue created');
    } catch (error) {
      next(error);
    }
  }

  async getAllVenues(req: Request, res: Response, next: NextFunction) {
    try {
      const venues = await eventService.getAllVenues();
      sendSuccess(res, { data: venues });
    } catch (error) {
      next(error);
    }
  }
}

export const eventController = new EventController();
