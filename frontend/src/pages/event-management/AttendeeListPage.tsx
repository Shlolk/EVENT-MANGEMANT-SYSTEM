import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { registrationApi } from '@/services';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';

export default function AttendeeListPage() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['registrations', id, page],
    queryFn: () => registrationApi.getByEvent(id!, page, 50),
    enabled: !!id,
  });

  const filteredRegs = data?.registrations?.filter((reg: any) =>
    !search || `${reg.user?.firstName} ${reg.user?.lastName} ${reg.user?.email}`.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Ticket', 'Quantity', 'Amount', 'Status', 'Date'];
    const rows = filteredRegs.map((reg: any) => [
      `${reg.user?.firstName} ${reg.user?.lastName}`,
      reg.user?.email,
      reg.ticket?.name,
      reg.quantity,
      reg.finalAmount,
      reg.status,
      formatDate(reg.createdAt),
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendees-${id}.csv`;
    a.click();
  };

  const stats = {
    total: data?.registrations?.length || 0,
    confirmed: data?.registrations?.filter((r: any) => r.status === 'CONFIRMED').length || 0,
    checkedIn: data?.registrations?.filter((r: any) => r.status === 'CHECKED_IN').length || 0,
    cancelled: data?.registrations?.filter((r: any) => r.status === 'CANCELLED').length || 0,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Attendees</h1>
          <p className="text-white/40">View and manage registrations</p>
        </div>
        <button onClick={exportCSV} className="btn-primary">
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4"><p className="text-2xl font-bold">{stats.total}</p><p className="text-xs text-white/40">Total</p></div>
        <div className="glass-card p-4"><p className="text-2xl font-bold text-success">{stats.confirmed}</p><p className="text-xs text-white/40">Confirmed</p></div>
        <div className="glass-card p-4"><p className="text-2xl font-bold text-primary-400">{stats.checkedIn}</p><p className="text-xs text-white/40">Checked In</p></div>
        <div className="glass-card p-4"><p className="text-2xl font-bold text-danger">{stats.cancelled}</p><p className="text-xs text-white/40">Cancelled</p></div>
      </div>

      <div className="glass-card p-4 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          className="input-field" placeholder="Search attendees..." />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/40 border-b border-white/5">
                <th className="text-left py-3 px-4">Attendee</th>
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">Ticket</th>
                <th className="text-center py-3 px-4">Qty</th>
                <th className="text-right py-3 px-4">Amount</th>
                <th className="text-center py-3 px-4">Status</th>
                <th className="text-right py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegs.map((reg: any) => (
                <tr key={reg.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-[10px] font-medium">
                        {reg.user?.firstName?.charAt(0)}{reg.user?.lastName?.charAt(0)}
                      </div>
                      <span className="font-medium">{reg.user?.firstName} {reg.user?.lastName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/40">{reg.user?.email}</td>
                  <td className="py-3 px-4">{reg.ticket?.name}</td>
                  <td className="text-center py-3 px-4">{reg.quantity}</td>
                  <td className="text-right py-3 px-4">{formatCurrency(reg.finalAmount)}</td>
                  <td className="text-center py-3 px-4">
                    <span className={`chip text-xs ${getStatusColor(reg.status)}`}>{reg.status}</span>
                  </td>
                  <td className="text-right py-3 px-4 text-white/40">{formatDate(reg.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {data?.meta && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {[...Array(data.meta.totalPages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-10 h-10 rounded-lg text-sm font-medium border transition-all
                ${page === i + 1 ? 'bg-primary-500/20 text-primary-300 border-primary-500/30' : 'bg-surface text-white/40 border-white/5 hover:border-white/20'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
