import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { registrationApi, paymentApi } from '@/services';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { registrationId } = useParams<{ registrationId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('stripe');

  const { data: registration } = useQuery({
    queryKey: ['registration', registrationId],
    queryFn: () => registrationApi.getById(registrationId!),
    enabled: !!registrationId,
  });

  const handlePayment = async () => {
    setIsLoading(true);
    try {
      if (paymentMethod === 'stripe') {
        // In production: integrate Stripe Elements
        await paymentApi.processStripe(registrationId!, 'pm_mock');
      } else {
        // Razorpay flow
        const order = await paymentApi.createRazorpayOrder(registrationId!);
        await paymentApi.processRazorpay(registrationId!, 'pay_mock', order.orderId);
      }
      toast.success('Payment successful!');
      navigate(`/booking-success/${registrationId}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!registration) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-heading font-bold mb-2">Checkout</h1>
        <p className="text-white/40 mb-8">Complete your payment to secure your tickets</p>

        <div className="space-y-6">
          {/* Order summary */}
          <div className="glass-card p-6">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-white/60">
                <span>{registration.ticket?.name} × {registration.quantity}</span>
                <span>{formatCurrency(registration.totalAmount)}</span>
              </div>
              {registration.discountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>-{formatCurrency(registration.discountAmount)}</span>
                </div>
              )}
              <div className="border-t border-white/5 pt-2 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="gradient-text">{formatCurrency(registration.finalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Payment method */}
          <div className="glass-card p-6">
            <h3 className="font-semibold mb-4">Payment Method</h3>
            <div className="space-y-3">
              {[
                { id: 'stripe', label: 'Credit/Debit Card', desc: 'Pay with Stripe', icon: '💳' },
                { id: 'razorpay', label: 'Razorpay', desc: 'UPI, Net Banking, Cards', icon: '🏦' },
              ].map((method) => (
                <label key={method.id} onClick={() => setPaymentMethod(method.id)}
                  className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all
                    ${paymentMethod === method.id
                      ? 'border-primary-500/30 bg-primary-500/10'
                      : 'border-white/5 hover:border-white/20 bg-surface'}`}>
                  <input type="radio" name="payment" value={method.id} checked={paymentMethod === method.id}
                    className="sr-only" onChange={() => {}} />
                  <span className="text-2xl">{method.icon}</span>
                  <div>
                    <p className="font-medium text-sm">{method.label}</p>
                    <p className="text-xs text-white/40">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button onClick={handlePayment} disabled={isLoading} className="btn-primary w-full text-lg py-4">
            {isLoading ? 'Processing...' : `Pay ${formatCurrency(registration.finalAmount)}`}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
