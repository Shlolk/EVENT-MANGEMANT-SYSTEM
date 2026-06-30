import { prisma } from '../prisma/client';

export class DashboardService {
  async getOrganizerDashboard(organizerId: string) {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) throw new Error('Organizer not found');

    const [events, totalRegistrations, totalRevenue, recentRegistrations] = await Promise.all([
      prisma.event.findMany({
        where: { organizerId: organizer.id },
        include: {
          _count: { select: { registrations: true } },
          tickets: { select: { sold: true, price: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.registration.count({
        where: { event: { organizerId: organizer.id }, status: { not: 'CANCELLED' } },
      }),
      prisma.payment.aggregate({
        where: { registration: { event: { organizerId: organizer.id } }, status: 'SUCCESSFUL' },
        _sum: { amount: true },
      }),
      prisma.registration.findMany({
        where: { event: { organizerId: organizer.id } },
        include: {
          user: { select: { firstName: true, lastName: true, email: true, avatar: true } },
          event: { select: { title: true } },
          ticket: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const totalEvents = events.length;
    const publishedEvents = events.filter((e) => e.status === 'PUBLISHED').length;
    const totalSales = events.reduce((sum, e) => sum + e.tickets.reduce((s, t) => s + t.sold, 0), 0);

    const revenueByEvent = events.map((e) => ({
      id: e.id,
      title: e.title,
      revenue: e.tickets.reduce((sum, t) => sum + t.sold * t.price, 0),
      registrations: e._count.registrations,
    }));

    return {
      stats: {
        totalEvents,
        publishedEvents,
        totalRegistrations,
        totalRevenue: totalRevenue._sum.amount || 0,
        totalSales,
      },
      revenueByEvent,
      recentRegistrations,
      events,
    };
  }

  async getAdminDashboard() {
    const [users, events, registrations, revenue, popularEvents] = await Promise.all([
      prisma.user.groupBy({ by: ['role'], _count: true }),
      prisma.event.groupBy({ by: ['status'], _count: true }),
      prisma.registration.groupBy({ by: ['status'], _count: true }),
      prisma.payment.aggregate({
        where: { status: 'SUCCESSFUL' },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.event.findMany({
        orderBy: { viewCount: 'desc' },
        take: 10,
        select: { id: true, title: true, slug: true, viewCount: true, _count: { select: { registrations: true } } },
      }),
    ]);

    return {
      users,
      events,
      registrations,
      revenue: {
        total: revenue._sum.amount || 0,
        transactions: revenue._count,
      },
      popularEvents,
    };
  }

  async getRevenueChart(organizerId: string, period: 'day' | 'week' | 'month' = 'month') {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) return [];

    const payments = await prisma.payment.findMany({
      where: {
        registration: { event: { organizerId: organizer.id } },
        status: 'SUCCESSFUL',
      },
      select: { amount: true, paidAt: true },
      orderBy: { paidAt: 'asc' },
    });

    const grouped: Record<string, number> = {};
    payments.forEach((p) => {
      if (!p.paidAt) return;
      let key: string;
      const d = new Date(p.paidAt);
      if (period === 'day') {
        key = d.toISOString().split('T')[0];
      } else if (period === 'week') {
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      }
      grouped[key] = (grouped[key] || 0) + p.amount;
    });

    return Object.entries(grouped).map(([date, amount]) => ({ date, amount }));
  }

  async getTicketSalesChart(organizerId: string) {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) return [];

    const tickets = await prisma.ticket.findMany({
      where: { event: { organizerId: organizer.id } },
      select: { name: true, type: true, sold: true, price: true },
    });

    return tickets.map((t) => ({
      name: t.name,
      type: t.type,
      sold: t.sold,
      revenue: t.sold * t.price,
    }));
  }

  async getRegistrationTrend(organizerId: string) {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) return [];

    const registrations = await prisma.registration.findMany({
      where: { event: { organizerId: organizer.id } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const grouped: Record<string, number> = {};
    registrations.forEach((r) => {
      const key = r.createdAt.toISOString().split('T')[0];
      grouped[key] = (grouped[key] || 0) + 1;
    });

    return Object.entries(grouped).map(([date, count]) => ({ date, count }));
  }
}

export const dashboardService = new DashboardService();
