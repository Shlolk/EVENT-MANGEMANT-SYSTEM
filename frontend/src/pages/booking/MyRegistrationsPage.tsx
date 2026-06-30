import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { registrationApi } from '@/services';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';

export default function MyRegistrationsPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['my-registrations', page],
    queryFn: () => registrationApi.getMyRegistrations(page),
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-heading font-bold mb-2">My Tickets</h1>
        <p className="text-white/40 mb-8">View and manage your event registrations</p>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass-card p-6 animate-pulse">
                <div className="h-5 bg-surface-lighter rounded w-1/3 mb-3" />
                <div className="h-4 bg-surface-lighter rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : data?.registrations?.length ? (
          <div className="space-y-4">
            {data.registrations.map((reg: any, i: number) => (
              <motion.div key={reg.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <Link to={`/events/${reg.event?.slug}`} className="font-semibold hover:text-primary-400 transition-colors">
                        {reg.event?.title}
                      </Link>
                      <span className={`chip text-xs ${getStatusColor(reg.status)}`}>{reg.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-white/40">
                      <span>📅 {reg.event?.startDate ? formatDate(reg.event.startDate) : ''}</span>
                      <span>🎫 {reg.ticket?.name} × {reg.quantity}</span>
                      <span>💰 {formatCurrency(reg.finalAmount)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {reg.qrCode && (
                      <Link to={`/my-registrations`} className="btn-secondary text-xs py-2 px-3">
                        View QR
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            {data.meta && data.meta.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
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
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎫</div>
            <h2 className="text-xl font-semibold mb-2">No tickets yet</h2>
            <p className="text-white/40 mb-6">Browse events and book your first ticket</p>
            <Link to="/events" className="btn-primary">Browse Events</Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
