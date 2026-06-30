import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { dashboardApi } from '@/services';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useState, useEffect } from 'react';

const COLORS = ['#5B5CEB', '#7C3AED', '#22C55E', '#F59E0B', '#EF4444'];

export default function OrganizerDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['organizer-dashboard'],
    queryFn: dashboardApi.getOrganizerDashboard,
  });

  const { data: revenueData } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: () => dashboardApi.getRevenueChart('month'),
  });

  const { data: registrationTrend } = useQuery({
    queryKey: ['registration-trend'],
    queryFn: dashboardApi.getRegistrationTrend,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 glass-card" />)}
        </div>
        <div className="h-80 glass-card" />
      </div>
    );
  }

  const stats = dashboard?.stats;
  const events = dashboard?.events || [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Dashboard</h1>
          <p className="text-white/40">Overview of your events and performance</p>
        </div>
        <Link to="/dashboard/events/new" className="btn-primary">
          + Create Event
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Events', value: stats?.totalEvents || 0, icon: '📅', color: 'from-primary-500/20 to-primary-500/5' },
          { label: 'Total Registrations', value: stats?.totalRegistrations || 0, icon: '🎫', color: 'from-secondary-500/20 to-secondary-500/5' },
          { label: 'Revenue', value: formatCurrency(stats?.totalRevenue || 0), icon: '💰', color: 'from-success-500/20 to-success-500/5' },
          { label: 'Tickets Sold', value: stats?.totalSales || 0, icon: '🎟️', color: 'from-warning-500/20 to-warning-500/5' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={`glass-card p-5 bg-gradient-to-br ${stat.color}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{stat.icon}</span>
            </div>
            <p className="text-2xl font-bold">{typeof stat.value === 'number' ? formatNumber(stat.value) : stat.value}</p>
            <p className="text-sm text-white/40">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Revenue Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3A4E" />
                <XAxis dataKey="date" stroke="#6B7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6B7280" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#1E293B', border: '1px solid #2D3A4E', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="amount" fill="#5B5CEB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Registration Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={registrationTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3A4E" />
                <XAxis dataKey="date" stroke="#6B7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6B7280" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#1E293B', border: '1px solid #2D3A4E', borderRadius: '8px' }}
                />
                <Line type="monotone" dataKey="count" stroke="#7C3AED" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Revenue by Event */}
      <div className="glass-card p-6 mb-8">
        <h3 className="font-semibold mb-4">Revenue by Event</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/40 border-b border-white/5">
                <th className="text-left py-3 px-4">Event</th>
                <th className="text-right py-3 px-4">Registrations</th>
                <th className="text-right py-3 px-4">Revenue</th>
                <th className="text-right py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event: any) => (
                <tr key={event.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4">
                    <Link to={`/dashboard/events/${event.id}/edit`} className="font-medium hover:text-primary-400">
                      {event.title}
                    </Link>
                  </td>
                  <td className="text-right py-3 px-4 text-white/60">{event._count?.registrations || 0}</td>
                  <td className="text-right py-3 px-4 font-medium">
                    {formatCurrency(event.tickets?.reduce((s: number, t: any) => s + t.sold * t.price, 0) || 0)}
                  </td>
                  <td className="text-right py-3 px-4">
                    <span className={`chip text-xs ${getStatusColor(event.status)}`}>{event.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Registrations */}
      {dashboard?.recentRegistrations?.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Recent Registrations</h3>
          <div className="space-y-3">
            {dashboard.recentRegistrations.slice(0, 5).map((reg: any) => (
              <div key={reg.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-medium">
                    {reg.user?.firstName?.charAt(0)}{reg.user?.lastName?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{reg.user?.firstName} {reg.user?.lastName}</p>
                    <p className="text-xs text-white/40">{reg.event?.title} • {reg.ticket?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`chip text-xs ${getStatusColor(reg.status)}`}>{reg.status}</span>
                  <p className="text-xs text-white/30 mt-1">{formatDate(reg.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
