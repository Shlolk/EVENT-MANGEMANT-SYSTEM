import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { couponApi } from '@/services';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CouponManagement() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: '', discountType: 'PERCENTAGE', discountValue: 10,
    maxUses: '', validUntil: '', minAmount: '', maxDiscount: '',
  });

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: couponApi.getAll,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await couponApi.create({
        ...form,
        maxUses: form.maxUses ? parseInt(form.maxUses) : undefined,
        minAmount: form.minAmount ? parseFloat(form.minAmount) : undefined,
        maxDiscount: form.maxDiscount ? parseFloat(form.maxDiscount) : undefined,
        validUntil: form.validUntil || undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Coupon created');
      setShowForm(false);
      setForm({ code: '', discountType: 'PERCENTAGE', discountValue: 10, maxUses: '', validUntil: '', minAmount: '', maxDiscount: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await couponApi.delete(id);
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Coupon deactivated');
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Coupons</h1>
          <p className="text-white/40">Create and manage discount coupons</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Create Coupon'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Code *</label>
              <input type="text" value={form.code} onChange={(e) => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                className="input-field" placeholder="SAVE20" required />
            </div>
            <div>
              <label className="input-label">Discount Type</label>
              <select value={form.discountType} onChange={(e) => setForm(p => ({ ...p, discountType: e.target.value }))} className="input-field">
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Discount Value *</label>
              <input type="number" value={form.discountValue} onChange={(e) => setForm(p => ({ ...p, discountValue: parseFloat(e.target.value) || 0 }))}
                className="input-field" min="1" required />
            </div>
            <div>
              <label className="input-label">Max Uses</label>
              <input type="number" value={form.maxUses} onChange={(e) => setForm(p => ({ ...p, maxUses: e.target.value }))}
                className="input-field" placeholder="Unlimited" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Min Order Amount</label>
              <input type="number" value={form.minAmount} onChange={(e) => setForm(p => ({ ...p, minAmount: e.target.value }))}
                className="input-field" placeholder="No minimum" />
            </div>
            <div>
              <label className="input-label">Max Discount</label>
              <input type="number" value={form.maxDiscount} onChange={(e) => setForm(p => ({ ...p, maxDiscount: e.target.value }))}
                className="input-field" placeholder="No limit" />
            </div>
          </div>
          <div>
            <label className="input-label">Valid Until</label>
            <input type="date" value={form.validUntil} onChange={(e) => setForm(p => ({ ...p, validUntil: e.target.value }))}
              className="input-field" />
          </div>
          <button type="submit" className="btn-primary">Create Coupon</button>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 glass-card animate-pulse" />)}</div>
      ) : coupons?.length ? (
        <div className="space-y-3">
          {coupons.map((coupon: any) => (
            <div key={coupon.id} className="glass-card p-5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-primary-400">{coupon.code}</span>
                  <span className="chip text-xs bg-success-500/20 text-success-300 border-success-500/30">
                    {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}% OFF` : `${formatCurrency(coupon.discountValue)} OFF`}
                  </span>
                  {!coupon.isActive && <span className="chip text-xs bg-gray-500/20 text-gray-300">Inactive</span>}
                </div>
                <p className="text-xs text-white/40">
                  Used {coupon.usedCount} times{coupon.maxUses ? ` / ${coupon.maxUses} max` : ''}
                  {coupon.validUntil && ` • Expires ${formatDate(coupon.validUntil)}`}
                </p>
              </div>
              <button onClick={() => handleDelete(coupon.id)} className="btn-danger text-xs py-1 px-3">Deactivate</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-white/40">No coupons created yet</div>
      )}
    </div>
  );
}
