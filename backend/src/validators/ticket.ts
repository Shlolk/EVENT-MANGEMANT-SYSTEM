import { z } from 'zod';

export const createTicketSchema = z.object({
  body: z.object({
    eventId: z.string().uuid(),
    type: z.enum(['VIP', 'PREMIUM', 'GENERAL', 'STUDENT', 'EARLY_BIRD', 'FREE']),
    name: z.string().min(2).max(100),
    description: z.string().max(500).optional(),
    price: z.number().min(0, 'Price cannot be negative'),
    quantity: z.number().int().positive('Quantity must be positive'),
    minPerOrder: z.number().int().min(1).default(1),
    maxPerOrder: z.number().int().min(1).default(10),
    salesStart: z.string().datetime().optional(),
    salesEnd: z.string().datetime().optional(),
    benefits: z.array(z.string()).default([]),
  }),
});

export const updateTicketSchema = createTicketSchema.partial();

export const createRegistrationSchema = z.object({
  body: z.object({
    eventId: z.string().uuid(),
    ticketId: z.string().uuid(),
    quantity: z.number().int().min(1, 'Minimum 1 ticket').max(10, 'Maximum 10 tickets'),
    couponCode: z.string().optional(),
    specialRequirements: z.string().max(500).optional(),
    paymentProvider: z.enum(['STRIPE', 'RAZORPAY']).optional(),
  }),
});

export const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3).max(20).transform((v) => v.toUpperCase()),
    description: z.string().max(200).optional(),
    discountType: z.enum(['PERCENTAGE', 'FIXED']),
    discountValue: z.number().positive(),
    minAmount: z.number().min(0).optional(),
    maxDiscount: z.number().min(0).optional(),
    maxUses: z.number().int().positive().optional(),
    isPublic: z.boolean().default(false),
    validFrom: z.string().datetime().optional(),
    validUntil: z.string().datetime().optional(),
    applicableTicketTypes: z.array(z.enum(['VIP', 'PREMIUM', 'GENERAL', 'STUDENT', 'EARLY_BIRD', 'FREE'])).optional(),
  }),
});
