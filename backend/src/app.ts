import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { config } from './config';
import { errorHandler } from './middlewares/errorHandler';
import { logger } from './config/logger';
import { swaggerSpec } from './swagger';

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});
app.use(config.apiPrefix, limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use('/uploads', express.static('uploads'));

app.use((req, _res, next) => {
  logger.http(`${req.method} ${req.url}`);
  next();
});

import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import eventRoutes from './routes/events';
import ticketRoutes from './routes/tickets';
import registrationRoutes from './routes/registrations';
import paymentRoutes from './routes/payments';
import checkInRoutes from './routes/checkIn';
import reviewRoutes from './routes/reviews';
import categoryRoutes from './routes/categories';
import notificationRoutes from './routes/notifications';
import dashboardRoutes from './routes/dashboard';
import organizerRoutes from './routes/organizers';
import speakerRoutes from './routes/speakers';
import sponsorRoutes from './routes/sponsors';
import couponRoutes from './routes/coupons';
import uploadRoutes from './routes/upload';

app.use(`${config.apiPrefix}/auth`, authRoutes);
app.use(`${config.apiPrefix}/users`, userRoutes);
app.use(`${config.apiPrefix}/events`, eventRoutes);
app.use(`${config.apiPrefix}/tickets`, ticketRoutes);
app.use(`${config.apiPrefix}/registrations`, registrationRoutes);
app.use(`${config.apiPrefix}/payments`, paymentRoutes);
app.use(`${config.apiPrefix}/checkin`, checkInRoutes);
app.use(`${config.apiPrefix}/reviews`, reviewRoutes);
app.use(`${config.apiPrefix}/categories`, categoryRoutes);
app.use(`${config.apiPrefix}/notifications`, notificationRoutes);
app.use(`${config.apiPrefix}/dashboard`, dashboardRoutes);
app.use(`${config.apiPrefix}/organizers`, organizerRoutes);
app.use(`${config.apiPrefix}/speakers`, speakerRoutes);
app.use(`${config.apiPrefix}/sponsors`, sponsorRoutes);
app.use(`${config.apiPrefix}/coupons`, couponRoutes);
app.use(`${config.apiPrefix}/upload`, uploadRoutes);

app.get(`${config.apiPrefix}/docs/swagger.json`, (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});
app.use(`${config.apiPrefix}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get(`${config.apiPrefix}/health`, (_req, res) => {
  res.json({
    success: true,
    message: 'Event Management API is running',
    timestamp: new Date().toISOString(),
  });
});

app.use(errorHandler);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

export default app;
