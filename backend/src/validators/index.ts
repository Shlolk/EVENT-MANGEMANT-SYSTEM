import { z } from 'zod';

export const createVenueSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(200),
    address: z.string().min(5).max(500),
    city: z.string().min(2).max(100),
    state: z.string().max(100).optional(),
    country: z.string().min(2).max(100),
    zipCode: z.string().max(20).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    capacity: z.number().int().positive().optional(),
    phone: z.string().optional(),
    website: z.string().url().optional().or(z.literal('')),
    mapUrl: z.string().url().optional().or(z.literal('')),
    amenities: z.array(z.string()).default([]),
  }),
});

export const createSpeakerSchema = z.object({
  body: z.object({
    eventId: z.string().uuid(),
    name: z.string().min(2).max(200),
    email: z.string().email().optional().or(z.literal('')),
    bio: z.string().max(1000).optional(),
    company: z.string().max(200).optional(),
    designation: z.string().max(200).optional(),
    linkedIn: z.string().url().optional().or(z.literal('')),
    twitter: z.string().url().optional().or(z.literal('')),
    website: z.string().url().optional().or(z.literal('')),
    topic: z.string().min(5).max(300),
    sessionTime: z.string().optional(),
    isKeynote: z.boolean().default(false),
  }),
});

export const createReviewSchema = z.object({
  body: z.object({
    eventId: z.string().uuid(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(1000).optional(),
  }),
});

export const createNotificationSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    type: z.enum(['EMAIL', 'SMS', 'PUSH', 'IN_APP']),
    channel: z.enum([
      'TICKET_CONFIRMATION', 'EVENT_REMINDER', 'PAYMENT_RECEIPT',
      'CHECK_IN_SUCCESS', 'EVENT_CANCELLED', 'EVENT_UPDATED',
      'PASSWORD_RESET', 'WELCOME', 'WAITLIST_CONFIRMED',
    ]),
    title: z.string().min(1).max(200),
    message: z.string().min(1).max(2000),
    data: z.any().optional(),
  }),
});
