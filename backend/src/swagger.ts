import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Event Management API',
      version: '1.0.0',
      description: 'Enterprise-grade Event Management System API',
      contact: {
        name: 'API Support',
        email: 'support@eventmanagement.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Development server',
      },
      {
        url: 'https://api.eventmanagement.com/api',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string', enum: ['ADMINISTRATOR', 'ORGANIZER', 'ATTENDEE', 'VOLUNTEER', 'SPEAKER'] },
            phone: { type: 'string' },
            avatar: { type: 'string' },
            isVerified: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Event: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            slug: { type: 'string' },
            description: { type: 'string' },
            category: { type: 'string' },
            status: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'POSTPONED'] },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            venue: { $ref: '#/components/schemas/Venue' },
            tickets: { type: 'array', items: { $ref: '#/components/schemas/Ticket' } },
          },
        },
        Ticket: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            type: { type: 'string', enum: ['VIP', 'PREMIUM', 'GENERAL', 'STUDENT', 'EARLY_BIRD', 'FREE'] },
            name: { type: 'string' },
            price: { type: 'number' },
            quantity: { type: 'integer' },
            available: { type: 'integer' },
          },
        },
        Venue: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            address: { type: 'string' },
            city: { type: 'string' },
            country: { type: 'string' },
            capacity: { type: 'integer' },
          },
        },
        Registration: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            status: { type: 'string', enum: ['CONFIRMED', 'CANCELLED', 'CHECKED_IN', 'NO_SHOW', 'WAITLISTED'] },
            quantity: { type: 'integer' },
            totalAmount: { type: 'number' },
            finalAmount: { type: 'number' },
            qrCode: { type: 'string' },
            attended: { type: 'boolean' },
          },
        },
        Payment: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            provider: { type: 'string', enum: ['STRIPE', 'RAZORPAY', 'FREE'] },
            status: { type: 'string', enum: ['PENDING', 'SUCCESSFUL', 'FAILED', 'REFUNDED'] },
            amount: { type: 'number' },
            transactionId: { type: 'string' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            code: { type: 'string' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management' },
      { name: 'Events', description: 'Event management' },
      { name: 'Tickets', description: 'Ticket management' },
      { name: 'Registrations', description: 'Registration and booking' },
      { name: 'Payments', description: 'Payment processing' },
      { name: 'Check-In', description: 'QR check-in system' },
      { name: 'Reviews', description: 'Event reviews' },
      { name: 'Categories', description: 'Event categories' },
      { name: 'Notifications', description: 'Notification management' },
      { name: 'Dashboard', description: 'Dashboard analytics' },
      { name: 'Organizers', description: 'Organizer profile management' },
      { name: 'Speakers', description: 'Speaker management' },
      { name: 'Sponsors', description: 'Sponsor management' },
      { name: 'Coupons', description: 'Coupon management' },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
