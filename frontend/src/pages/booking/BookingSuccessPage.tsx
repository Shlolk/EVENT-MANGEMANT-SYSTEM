import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { registrationApi } from '@/services';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function BookingSuccessPage() {
  const { registrationId } = useParams<{ registrationId: string }>();

  const { data: registration } = useQuery({
    queryKey: ['registration', registrationId],
    queryFn: () => registrationApi.getById(registrationId!),
    enabled: !!registrationId,
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-20">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
        <div className="w-20 h-20 rounded-full bg-success-500/20 flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-heading font-bold mb-2">Booking Confirmed! 🎉</h1>
        <p className="text-white/40 mb-8">Your tickets have been reserved successfully</p>

        {registration && (
          <div className="glass-card p-6 text-left mb-8 max-w-md mx-auto">
            <h3 className="font-semibold mb-4">Booking Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/40">Event</span><span>{registration.event?.title}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Ticket</span><span>{registration.ticket?.name}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Quantity</span><span>{registration.quantity}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Amount</span><span className="font-semibold">{formatCurrency(registration.finalAmount)}</span></div>
              <div className="flex justify-between"><span className="text-white/40">Status</span><span className="text-success">{registration.status}</span></div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/my-registrations" className="btn-primary">
            View My Tickets
          </Link>
          <Link to="/events" className="btn-secondary">
            Browse More Events
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
