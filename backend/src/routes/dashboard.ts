import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

router.use(authenticate);
router.get('/organizer', authorize('ORGANIZER', 'ADMINISTRATOR'), dashboardController.getOrganizerDashboard);
router.get('/admin', authorize('ADMINISTRATOR'), dashboardController.getAdminDashboard);
router.get('/revenue-chart', authorize('ORGANIZER', 'ADMINISTRATOR'), dashboardController.getRevenueChart);
router.get('/ticket-sales', authorize('ORGANIZER', 'ADMINISTRATOR'), dashboardController.getTicketSalesChart);
router.get('/registration-trend', authorize('ORGANIZER', 'ADMINISTRATOR'), dashboardController.getRegistrationTrend);

export default router;
