import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { dashboardApi, userApi } from '@/services';
import { formatCurrency, formatNumber, formatDate } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#5B5CEB', '#7C3AED', '#22C55E', '#F59E0B', '#EF4444', '#EC4899'];

export default function AdminDashboard() {
  const { data: adminData } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: dashboardApi.getAdminDashboard,
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => userApi.getAll({ limit: 100 }),
  });

  const usersByRole = adminData?.users?.map((u: any) => ({ name: u.role, value: u._count })) || [];
  const eventsByStatus = adminData?.events?.map((e: any) => ({ name: e.status, value: e._count })) || [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-3xl font-heading font-bold mb-2">Admin Dashboard</h1>
      <p className="text-white/40 mb-8">System-wide overview and management</p>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-5">
          <p className="text-2xl font-bold">{usersData?.data?.length || 0}</p>
          <p className="text-sm text-white/40">Total Users</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-2xl font-bold">{adminData?.events?.reduce((s: number, e: any) => s + e._count, 0) || 0}</p>
          <p className="text-sm text-white/40">Total Events</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-2xl font-bold">{formatCurrency(adminData?.revenue?.total || 0)}</p>
          <p className="text-sm text-white/40">Revenue</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-2xl font-bold">{adminData?.revenue?.transactions || 0}</p>
          <p className="text-sm text-white/40">Transactions</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Users by Role</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={usersByRole} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {usersByRole.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1E293B', border: '1px solid #2D3A4E', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Events by Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventsByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3A4E" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip
                  contentStyle={{ background: '#1E293B', border: '1px solid #2D3A4E', borderRadius: '8px' }}
                />
                <Bar dataKey="value" fill="#5B5CEB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Popular Events */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4">Popular Events</h3>
        <div className="space-y-3">
          {adminData?.popularEvents?.map((event: any, i: number) => (
            <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-3">
                <span className="text-sm text-white/30 w-6">{i + 1}.</span>
                <div>
                  <p className="font-medium">{event.title}</p>
                  <p className="text-xs text-white/40">{event._count?.registrations} registrations</p>
                </div>
              </div>
              <span className="text-sm text-white/40">{event.viewCount} views</span>
            </div>
          ))}
        </div>
      </div>

      {/* Users table */}
      <div className="glass-card p-6 mt-8">
        <h3 className="font-semibold mb-4">Recent Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/40 border-b border-white/5">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">Role</th>
                <th className="text-center py-3 px-4">Verified</th>
                <th className="text-right py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody>
              {usersData?.data?.slice(0, 10).map((user: any) => (
                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-4 font-medium">{user.firstName} {user.lastName}</td>
                  <td className="py-3 px-4 text-white/40">{user.email}</td>
                  <td className="py-3 px-4">
                    <span className="chip text-xs bg-primary-500/20 text-primary-300">{user.role}</span>
                  </td>
                  <td className="text-center py-3 px-4">
                    {user.isVerified ? <span className="text-success">✓</span> : <span className="text-white/20">—</span>}
                  </td>
                  <td className="text-right py-3 px-4 text-white/40">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
