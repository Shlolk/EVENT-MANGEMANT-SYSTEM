import { z } from 'zod';

export const createEventSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(200),
    description: z.string().min(20, 'Description must be at least 20 characters'),
    shortDescription: z.string().max(300).optional(),
    category: z.enum([
      'CONFERENCE', 'WORKSHOP', 'SEMINAR', 'WEBINAR', 'CONCERT',
      'FESTIVAL', 'EXHIBITION', 'NETWORKING', 'CHARITY', 'SPORTS',
      'FOOD', 'ART', 'MUSIC', 'TECHNOLOGY', 'BUSINESS', 'EDUCATION',
      'HEALTH', 'OTHER',
    ]),
    startDate: z.string().datetime({ message: 'Invalid start date' }),
    endDate: z.string().datetime({ message: 'Invalid end date' }),
    startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:mm)'),
    endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:mm)'),
    timezone: z.string().default('UTC'),
    maxAttendees: z.number().int().positive().optional(),
    isPublic: z.boolean().default(true),
    tags: z.array(z.string()).default([]),
    faqs: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })).optional(),
    agenda: z.array(z.object({
      time: z.string(),
      title: z.string(),
      description: z.string().optional(),
      speaker: z.string().optional(),
    })).optional(),
    videoUrl: z.string().url().optional().or(z.literal('')),
    socialLinks: z.object({
      facebook: z.string().url().optional().or(z.literal('')),
      twitter: z.string().url().optional().or(z.literal('')),
      instagram: z.string().url().optional().or(z.literal('')),
      linkedin: z.string().url().optional().or(z.literal('')),
    }).optional(),
  }),
});

export const updateEventSchema = createEventSchema.partial();

export const eventQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'POSTPONED']).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    location: z.string().optional(),
    organizer: z.string().optional(),
    sortBy: z.enum(['date', 'price', 'popularity', 'title']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
    featured: z.string().optional(),
    isPublic: z.string().optional(),
  }),
});
