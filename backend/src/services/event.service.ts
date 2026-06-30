import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';
import { AppError, NotFoundError, ForbiddenError } from '../utils/errors';
import { logger } from '../config/logger';

interface CreateEventInput {
  title: string;
  description: string;
  shortDescription?: string;
  category: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  timezone?: string;
  maxAttendees?: number;
  isPublic?: boolean;
  tags?: string[];
  faqs?: any;
  agenda?: any;
  videoUrl?: string;
  socialLinks?: any;
}

interface EventQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  organizer?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  featured?: boolean;
  isPublic?: boolean;
  organizerId?: string;
}

export class EventService {
  async create(data: CreateEventInput, organizerId: string, banner?: string, gallery?: string[]) {
    const slug = this.generateSlug(data.title);

    const event = await prisma.event.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        shortDescription: data.shortDescription,
        category: data.category as any,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        startTime: data.startTime,
        endTime: data.endTime,
        timezone: data.timezone || 'UTC',
        maxAttendees: data.maxAttendees,
        isPublic: data.isPublic ?? true,
        tags: data.tags || [],
        faqs: data.faqs || [],
        agenda: data.agenda || [],
        videoUrl: data.videoUrl,
        socialLinks: data.socialLinks,
        banner: banner,
        gallery: gallery || [],
        organizerId,
      },
      include: {
        venue: true,
        tickets: true,
        speakers: true,
      },
    });

    return event;
  }

  async findAll(query: EventQuery) {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      status = 'PUBLISHED',
      startDate,
      endDate,
      minPrice,
      maxPrice,
      location,
      sortBy = 'date',
      sortOrder = 'desc',
      featured,
      isPublic,
      organizerId,
    } = query;

    const where: Prisma.EventWhereInput = {};

    if (organizerId) {
      where.organizerId = organizerId;
    }

    if (status) {
      where.status = status as any;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ];
    }

    if (category) {
      where.category = category as any;
    }

    if (startDate) {
      where.startDate = { gte: new Date(startDate) };
    }

    if (endDate) {
      where.endDate = { lte: new Date(endDate) };
    }

    if (featured) {
      where.isFeatured = true;
    }

    if (isPublic !== undefined) {
      where.isPublic = isPublic;
    }

    const orderBy: Prisma.EventOrderByWithRelationInput = {};
    switch (sortBy) {
      case 'date':
        orderBy.startDate = sortOrder;
        break;
      case 'title':
        orderBy.title = sortOrder;
        break;
      case 'popularity':
        orderBy.viewCount = sortOrder;
        break;
      default:
        orderBy.createdAt = sortOrder;
    }

    const skip = (page - 1) * limit;

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          venue: true,
          tickets: {
            where: { isActive: true },
            select: {
              id: true,
              type: true,
              name: true,
              price: true,
              available: true,
              sold: true,
            },
          },
          organizer: {
            select: {
              id: true,
              companyName: true,
              logo: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
          _count: {
            select: { registrations: true, reviews: true },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findBySlug(slug: string) {
    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        venue: true,
        tickets: {
          where: { isActive: true },
          orderBy: { price: 'asc' },
        },
        speakers: { orderBy: { order: 'asc' } },
        sponsors: { where: { isActive: true }, orderBy: { order: 'asc' } },
        organizer: {
          select: {
            id: true,
            companyName: true,
            website: true,
            description: true,
            logo: true,
            isVerified: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        reviews: {
          include: {
            user: { select: { firstName: true, lastName: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        attachments: { where: { isPublic: true } },
        _count: {
          select: { registrations: true, reviews: true },
        },
      },
    });

    if (!event) throw new NotFoundError('Event');

    await prisma.event.update({
      where: { id: event.id },
      data: { viewCount: { increment: 1 } },
    });

    return event;
  }

  async findById(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        venue: true,
        tickets: { orderBy: { price: 'asc' } },
        speakers: { orderBy: { order: 'asc' } },
        sponsors: { orderBy: { order: 'asc' } },
        organizer: {
          select: {
            id: true,
            companyName: true,
            logo: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        attachments: true,
        _count: {
          select: { registrations: true, reviews: true },
        },
      },
    });

    if (!event) throw new NotFoundError('Event');
    return event;
  }

  async update(id: string, data: Partial<CreateEventInput>, organizerId: string) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError('Event');
    if (event.organizerId !== organizerId) {
      throw new ForbiddenError('Not authorized to update this event');
    }

    const updateData: any = {};
    if (data.title) {
      updateData.title = data.title;
      updateData.slug = this.generateSlug(data.title);
    }
    if (data.description) updateData.description = data.description;
    if (data.shortDescription) updateData.shortDescription = data.shortDescription;
    if (data.category) updateData.category = data.category;
    if (data.startDate) updateData.startDate = new Date(data.startDate);
    if (data.endDate) updateData.endDate = new Date(data.endDate);
    if (data.startTime) updateData.startTime = data.startTime;
    if (data.endTime) updateData.endTime = data.endTime;
    if (data.timezone) updateData.timezone = data.timezone;
    if (data.maxAttendees !== undefined) updateData.maxAttendees = data.maxAttendees;
    if (data.isPublic !== undefined) updateData.isPublic = data.isPublic;
    if (data.tags) updateData.tags = data.tags;
    if (data.faqs) updateData.faqs = data.faqs;
    if (data.agenda) updateData.agenda = data.agenda;
    if (data.videoUrl !== undefined) updateData.videoUrl = data.videoUrl;
    if (data.socialLinks) updateData.socialLinks = data.socialLinks;

    return prisma.event.update({
      where: { id },
      data: updateData,
      include: {
        venue: true,
        tickets: true,
        speakers: true,
      },
    });
  }

  async delete(id: string, organizerId: string) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError('Event');
    if (event.organizerId !== organizerId) {
      throw new ForbiddenError('Not authorized to delete this event');
    }

    await prisma.event.delete({ where: { id } });
  }

  async updateStatus(id: string, status: string, organizerId: string) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError('Event');
    if (event.organizerId !== organizerId) {
      throw new ForbiddenError('Not authorized to update this event');
    }

    return prisma.event.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async duplicate(id: string, organizerId: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: { tickets: true, speakers: true, venue: true },
    });
    if (!event) throw new NotFoundError('Event');
    if (event.organizerId !== organizerId) {
      throw new ForbiddenError('Not authorized to duplicate this event');
    }

    const newSlug = this.generateSlug(`${event.title} (Copy)`);
    const duplicated = await prisma.event.create({
      data: {
        title: `${event.title} (Copy)`,
        slug: newSlug,
        description: event.description,
        shortDescription: event.shortDescription,
        category: event.category,
        status: 'DRAFT',
        startDate: event.startDate,
        endDate: event.endDate,
        startTime: event.startTime,
        endTime: event.endTime,
        timezone: event.timezone,
        venueId: event.venueId,
        maxAttendees: event.maxAttendees,
        isPublic: event.isPublic,
        tags: event.tags,
        faqs: event.faqs,
        agenda: event.agenda,
        banner: event.banner,
        gallery: event.gallery,
        organizerId,
        tickets: {
          create: event.tickets.map((t) => ({
            type: t.type,
            name: t.name,
            description: t.description,
            price: t.price,
            quantity: t.quantity,
            available: t.quantity,
            sold: 0,
            minPerOrder: t.minPerOrder,
            maxPerOrder: t.maxPerOrder,
            benefits: t.benefits,
            sortOrder: t.sortOrder,
          })),
        },
      },
      include: { tickets: true },
    });

    return duplicated;
  }

  async getFeatured() {
    return prisma.event.findMany({
      where: { isFeatured: true, status: 'PUBLISHED', startDate: { gte: new Date() } },
      include: {
        venue: true,
        organizer: { select: { companyName: true, logo: true } },
        tickets: { where: { isActive: true }, select: { price: true, type: true } },
      },
      orderBy: { startDate: 'asc' },
      take: 6,
    });
  }

  async getUpcoming(limit: number = 10) {
    return prisma.event.findMany({
      where: { status: 'PUBLISHED', startDate: { gte: new Date() } },
      include: {
        venue: true,
        tickets: { where: { isActive: true }, select: { price: true, type: true } },
      },
      orderBy: { startDate: 'asc' },
      take: limit,
    });
  }

  async createVenue(data: any) {
    return prisma.venue.create({ data });
  }

  async updateVenue(id: string, data: any) {
    const venue = await prisma.venue.findUnique({ where: { id } });
    if (!venue) throw new NotFoundError('Venue');
    return prisma.venue.update({ where: { id }, data });
  }

  async deleteVenue(id: string) {
    await prisma.venue.delete({ where: { id } });
  }

  async getAllVenues() {
    return prisma.venue.findMany({ orderBy: { name: 'asc' } });
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      + '-' + Math.random().toString(36).substring(2, 7);
  }
}

export const eventService = new EventService();
