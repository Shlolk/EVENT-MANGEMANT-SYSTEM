import { Response } from 'express';

interface ApiResponseOptions {
  statusCode?: number;
  message?: string;
  data?: any;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export const sendSuccess = (res: Response, options: ApiResponseOptions = {}) => {
  const { statusCode = 200, message = 'Success', data, meta } = options;
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

export const sendCreated = (res: Response, data?: any, message = 'Created successfully') => {
  return sendSuccess(res, { statusCode: 201, message, data });
};

export const sendNoContent = (res: Response) => {
  return res.status(204).send();
};

export const paginationHelper = (
  page: number = 1,
  limit: number = 10,
  total: number
) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    skip: (page - 1) * limit,
  };
};
