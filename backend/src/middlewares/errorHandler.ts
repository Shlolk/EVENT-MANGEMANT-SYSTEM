import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { logger } from '../config/logger';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    logger.warn(`${err.statusCode} - ${err.message}`);
    const response: Record<string, any> = {
      success: false,
      message: err.message,
      code: err.code,
    };
    if (err instanceof ValidationError) {
      response.errors = err.errors;
    }
    res.status(err.statusCode).json(response);
    return;
  }

  logger.error(`500 - ${err.message}`, { stack: err.stack });
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
