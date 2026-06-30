import { prisma } from '../prisma/client';
import { getFirestore } from '../firebase';

const firestore = getFirestore();

export class DashboardService {
  async getOrganizerDashboard(organizerId: string) {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) throw new Error('Organizer not found');

    const orgId = organizer.id;

    const [events, recentRegistrationsSnap, allPaymentsSnap] = await Promise.all([
      prisma.event.findMany({
        where: { organizerId: orgId },
        include: {
          _count: { select: { registrations: true } },
          tickets: { select: { sold: true, price: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      firestore.collection('registrations')
        .where('eventId', '==', 'dummy') // We'll do this manually below
        .orderBy('createdAt', 'desc')
        .limit(10)
        .get(),
      firestore.collection('payments')
        .where('status', '==', 'SUCCESSFUL')
        .get(),
    ]);

    // Get event IDs for this organizer
    const eventIds = events.map((e: any) => e.id);

    // Count non-cancelled registrations for these events
    const regSnap = eventIds.length > 0
      ? await firestore.collection('registrations')
          .where('eventId', 'in', eventIds.slice(0, 10))
          .get()
      : { docs: [] };
    
    const allRegistrations = regSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const activeRegistrations = allRegistrations.filter((r: any) => r.status !== 'CANCELLED');
    const totalRegistrations = activeRegistrations.length;

    // Filter payments by event IDs
    const successfulPayments = allPaymentsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((p: any) => p.registrationId && eventIds.includes(p.registrationId));
    const totalRevenue = successfulPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

    // Get recent registrations
    const recentRegDocs = allRegistrations
      .sort((a: any, b: any) => b.createdAt?.localeCompare?.(a.createdAt || '') || 0)
      .slice(0, 10);

    const recentRegistrations = await Promise.all(
      recentRegDocs.map(async (r: any) => {
        const result: any = { ...r };
        // Resolve user
        if (r.userId) {
          const uSnap = await firestore.collection('users').doc(r.userId).get();
          if (uSnap.exists) {
            const ud = uSnap.data()!;
            result.user = { firstName: ud.firstName, lastName: ud.lastName, email: ud.email, avatar: ud.avatar };
          }
        }
        // Resolve event
        const e = events.find((ev: any) => ev.id === r.eventId);
        result.event = e ? { title: e.title } : { title: 'Unknown' };
        // Resolve ticket
        if (r.ticketId) {
          const tSnap = await firestore.collection('tickets').doc(r.ticketId).get();
          result.ticket = tSnap.exists ? { name: tSnap.data()!.name } : { name: 'Unknown' };
        }
        return result;
      })
    );

    const totalEvents = events.length;
    const publishedEvents = events.filter((e: any) => e.status === 'PUBLISHED').length;
    const totalSales = events.reduce((sum: number, e: any) => sum + (e.tickets || []).reduce((s: number, t: any) => s + (t.sold || 0), 0), 0);

    const revenueByEvent = events.map((e: any) => ({
      id: e.id,
      title: e.title,
      revenue: (e.tickets || []).reduce((sum: number, t: any) => sum + (t.sold || 0) * (t.price || 0), 0),
      registrations: e._count?.registrations || 0,
    }));

    return {
      stats: {
        totalEvents,
        publishedEvents,
        totalRegistrations,
        totalRevenue,
        totalSales,
      },
      revenueByEvent,
      recentRegistrations,
      events,
    };
  }

  async getAdminDashboard() {
    const [usersSnap, eventsSnap, regSnap, paymentsSnap, popularEvents] = await Promise.all([
      firestore.collection('users').get(),
      firestore.collection('events').get(),
      firestore.collection('registrations').get(),
      firestore.collection('payments').where('status', '==', 'SUCCESSFUL').get(),
      prisma.event.findMany({
        orderBy: { viewCount: 'desc' },
        take: 10,
        select: { id: true, title: true, slug: true, viewCount: true },
      }),
    ]);

    // Group users by role
    const userGroups: Record<string, number> = {};
    usersSnap.docs.forEach((d) => {
      const role = d.data().role || 'ATTENDEE';
      userGroups[role] = (userGroups[role] || 0) + 1;
    });

    // Group events by status
    const eventGroups: Record<string, number> = {};
    eventsSnap.docs.forEach((d) => {
      const status = d.data().status || 'DRAFT';
      eventGroups[status] = (eventGroups[status] || 0) + 1;
    });

    // Group registrations by status
    const regGroups: Record<string, number> = {};
    regSnap.docs.forEach((d) => {
      const status = d.data().status || 'CONFIRMED';
      regGroups[status] = (regGroups[status] || 0) + 1;
    });

    const users = Object.entries(userGroups).map(([role, _count]) => ({ role, _count }));
    const events = Object.entries(eventGroups).map(([status, _count]) => ({ status, _count }));
    const registrations = Object.entries(regGroups).map(([status, _count]) => ({ status, _count }));

    const totalRevenue = paymentsSnap.docs.reduce((sum, d) => sum + (d.data().amount || 0), 0);

    // Resolve _count for popular events
    const popularWithCount = await Promise.all(
      popularEvents.map(async (e: any) => {
        const countSnap = await firestore.collection('registrations').where('eventId', '==', e.id).count().get();
        return { ...e, _count: { registrations: countSnap.data().count } };
      })
    );

    return {
      users,
      events,
      registrations,
      revenue: {
        total: totalRevenue,
        transactions: paymentsSnap.size,
      },
      popularEvents: popularWithCount,
    };
  }

  async getRevenueChart(organizerId: string, period: 'day' | 'week' | 'month' = 'month') {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) return [];

    const events = await prisma.event.findMany({
      where: { organizerId: organizer.id },
      select: { id: true },
    });
    const eventIds = events.map((e: any) => e.id);
    if (eventIds.length === 0) return [];

    const paymentsSnap = await firestore.collection('payments')
      .where('status', '==', 'SUCCESSFUL')
      .get();

    const payments = paymentsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((p: any) => p.registrationId && eventIds.includes(p.registrationId));

    const grouped: Record<string, number> = {};
    payments.forEach((p: any) => {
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
      grouped[key] = (grouped[key] || 0) + (p.amount || 0);
    });

    return Object.entries(grouped).map(([date, amount]) => ({ date, amount }));
  }

  async getTicketSalesChart(organizerId: string) {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) return [];

    const events = await prisma.event.findMany({
      where: { organizerId: organizer.id },
      select: { id: true },
    });
    const eventIds = events.map((e: any) => e.id);
    if (eventIds.length === 0) return [];

    const ticketsSnap = await firestore.collection('tickets').get();
    const tickets = ticketsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((t: any) => eventIds.includes(t.eventId));

    return tickets.map((t: any) => ({
      name: t.name,
      type: t.type,
      sold: t.sold || 0,
      revenue: (t.sold || 0) * (t.price || 0),
    }));
  }

  async getRegistrationTrend(organizerId: string) {
    const organizer = await prisma.organizer.findUnique({ where: { userId: organizerId } });
    if (!organizer) return [];

    const events = await prisma.event.findMany({
      where: { organizerId: organizer.id },
      select: { id: true },
    });
    const eventIds = events.map((e: any) => e.id);
    if (eventIds.length === 0) return [];

    const regSnap = await firestore.collection('registrations').get();
    const registrations = regSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((r: any) => eventIds.includes(r.eventId));

    const grouped: Record<string, number> = {};
    registrations.forEach((r: any) => {
      const key = new Date(r.createdAt).toISOString().split('T')[0];
      grouped[key] = (grouped[key] || 0) + 1;
    });

    return Object.entries(grouped).map(([date, count]) => ({ date, count }));
  }
}

export const dashboardService = new DashboardService();
