import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { sendSuccess, sendCreated } from '../utils/response';

export class DashboardController {
  async getOrganizerDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { dashboardService } = await import('../services/dashboard.service');
      const data = await dashboardService.getOrganizerDashboard(req.user!.userId);
      sendSuccess(res, { data });
    } catch (error) {
      next(error);
    }
  }

  async getAdminDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { dashboardService } = await import('../services/dashboard.service');
      const data = await dashboardService.getAdminDashboard();
      sendSuccess(res, { data });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueChart(req: Request, res: Response, next: NextFunction) {
    try {
      const { dashboardService } = await import('../services/dashboard.service');
      const data = await dashboardService.getRevenueChart(req.user!.userId, req.query.period as any);
      sendSuccess(res, { data });
    } catch (error) {
      next(error);
    }
  }

  async getTicketSalesChart(req: Request, res: Response, next: NextFunction) {
    try {
      const { dashboardService } = await import('../services/dashboard.service');
      const data = await dashboardService.getTicketSalesChart(req.user!.userId);
      sendSuccess(res, { data });
    } catch (error) {
      next(error);
    }
  }

  async getRegistrationTrend(req: Request, res: Response, next: NextFunction) {
    try {
      const { dashboardService } = await import('../services/dashboard.service');
      const data = await dashboardService.getRegistrationTrend(req.user!.userId);
      sendSuccess(res, { data });
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
