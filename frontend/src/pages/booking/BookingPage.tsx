import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { eventApi } from '@/services/event.service';
import { registrationApi, couponApi } from '@/services';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function BookingPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const { data: event } = useQuery({
    queryKey: ['event-detail', eventId],
    queryFn: () => eventApi.getById(eventId!),
    enabled: !!eventId,
  });

  const [selectedTickets, setSelectedTickets] = useState<Record<string, number>>({});
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const activeTickets = event?.tickets?.filter(t => t.isActive && t.available > 0) || [];

  const handleQuantityChange = (ticketId: string, delta: number) => {
    setSelectedTickets(prev => {
      const current = prev[ticketId] || 0;
      const ticket = activeTickets.find(t => t.id === ticketId);
      const newQty = Math.max(0, Math.min(current + delta, ticket?.maxPerOrder || 10, ticket?.available || 100));
      return { ...prev, [ticketId]: newQty };
    });
  };

  const totalItems = Object.values(selectedTickets).reduce((a, b) => a + b, 0);
  const subtotal = activeTickets.reduce((sum, t) => sum + (selectedTickets[t.id] || 0) * t.price, 0);
  const discount = couponResult?.valid ? (couponResult.coupon.discountType === 'PERCENTAGE'
    ? Math.min(subtotal * couponResult.coupon.discountValue / 100, couponResult.coupon.maxDiscount || Infinity)
    : couponResult.coupon.discountValue) : 0;
  const total = Math.max(0, subtotal - discount);

  const validateCoupon = async () => {
    if (!couponCode) return;
    setCouponLoading(true);
    try {
      const result = await couponApi.validate(couponCode);
      setCouponResult(result);
      if (!result.valid) toast.error(result.message);
    } catch {
      toast.error('Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleBooking = async () => {
    if (totalItems === 0) {
      toast.error('Select at least one ticket');
      return;
    }
    setIsLoading(true);
    try {
      // Create registrations for each ticket type
      for (const [ticketId, qty] of Object.entries(selectedTickets)) {
        if (qty > 0) {
          const reg = await registrationApi.create({
            eventId: eventId!,
            ticketId,
            quantity: qty,
            couponCode: couponResult?.valid ? couponCode : undefined,
          });
          if (reg.finalAmount > 0) {
            navigate(`/checkout/${reg.id}`);
          } else {
            navigate(`/booking-success/${reg.id}`);
          }
          return;
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!event) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-heading font-bold mb-2">Book Tickets</h1>
        <p className="text-white/40 mb-8">{event.title} • {formatDate(event.startDate)}</p>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {activeTickets.map((ticket) => {
              const qty = selectedTickets[ticket.id] || 0;
              return (
                <div key={ticket.id} className="glass-card p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="chip bg-primary-500/20 text-primary-300 border-primary-500/30 text-xs">
                          {ticket.type}
                        </span>
                        {ticket.benefits?.length > 0 && (
                          <span className="text-xs text-white/30">+{ticket.benefits.length} benefits</span>
                        )}
                      </div>
                      <h3 className="font-semibold text-lg">{ticket.name}</h3>
                      {ticket.description && <p className="text-sm text-white/40">{ticket.description}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold gradient-text">
                        {ticket.type === 'FREE' ? 'Free' : formatCurrency(ticket.price)}
                      </p>
                      <p className="text-xs text-white/30">{ticket.available} left</p>
                    </div>
                  </div>

                  {ticket.benefits?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {ticket.benefits.map((b, i) => (
                        <span key={i} className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded">✓ {b}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <span className="text-sm text-white/40">Qty:</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleQuantityChange(ticket.id, -1)}
                        className="w-8 h-8 rounded-lg bg-surface border border-white/10 flex items-center justify-center hover:border-white/30 transition-colors text-white/60">−</button>
                      <span className="w-8 text-center font-medium">{qty}</span>
                      <button onClick={() => handleQuantityChange(ticket.id, 1)}
                        className="w-8 h-8 rounded-lg bg-surface border border-white/10 flex items-center justify-center hover:border-white/30 transition-colors text-white/60">+</button>
                    </div>
                    <span className="text-sm text-white/30 ml-auto">
                      Min: {ticket.minPerOrder} • Max: {ticket.maxPerOrder}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div>
            <div className="sticky top-24 glass-card p-6 space-y-4">
              <h3 className="font-semibold text-lg">Order Summary</h3>

              {totalItems === 0 ? (
                <p className="text-sm text-white/30">Select tickets to continue</p>
              ) : (
                <div className="space-y-2 text-sm">
                  {activeTickets.filter(t => selectedTickets[t.id] > 0).map(t => (
                    <div key={t.id} className="flex justify-between text-white/60">
                      <span>{t.name} × {selectedTickets[t.id]}</span>
                      <span>{formatCurrency((selectedTickets[t.id] || 0) * t.price)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-white/5 pt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-white/40">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm mb-1 text-success">
                    <span>Discount</span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg mt-2">
                  <span>Total</span>
                  <span className="gradient-text">{total === 0 ? 'Free' : formatCurrency(total)}</span>
                </div>
              </div>

              {/* Coupon */}
              <div>
                <div className="flex gap-2">
                  <input type="text" value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="input-field text-sm" placeholder="Coupon code" />
                  <button onClick={validateCoupon} disabled={couponLoading || !couponCode}
                    className="btn-secondary text-sm py-2 px-4">
                    Apply
                  </button>
                </div>
                {couponResult && (
                  <p className={`text-xs mt-1 ${couponResult.valid ? 'text-success' : 'text-danger'}`}>
                    {couponResult.valid ? `✓ ${couponResult.coupon.discountValue}% off applied` : couponResult.message}
                  </p>
                )}
              </div>

              <button onClick={handleBooking} disabled={totalItems === 0 || isLoading} className="btn-primary w-full">
                {isLoading ? 'Processing...' : total === 0 ? 'Get Free Tickets' : 'Proceed to Checkout'}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
