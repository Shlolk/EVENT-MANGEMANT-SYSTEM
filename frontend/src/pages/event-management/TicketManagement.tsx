import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ticketApi } from '@/services';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

const ticketTypes = ['VIP', 'PREMIUM', 'GENERAL', 'STUDENT', 'EARLY_BIRD', 'FREE'];

export default function TicketManagement() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'GENERAL', name: '', price: 0, quantity: 100, description: '' });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () => ticketApi.getByEvent(id!),
    enabled: !!id,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ticketApi.create({ ...form, eventId: id! } as any);
      queryClient.invalidateQueries({ queryKey: ['tickets', id] });
      toast.success('Ticket created');
      setShowForm(false);
      setForm({ type: 'GENERAL', name: '', price: 0, quantity: 100, description: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create ticket');
    }
  };

  const handleDelete = async (ticketId: string) => {
    try {
      await ticketApi.delete(ticketId);
      queryClient.invalidateQueries({ queryKey: ['tickets', id] });
      toast.success('Ticket deactivated');
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Tickets</h1>
          <p className="text-white/40">Manage ticket types and pricing</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Ticket'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Type</label>
              <select value={form.type} onChange={(e) => setForm(p => ({ ...p, type: e.target.value }))} className="input-field">
                {ticketTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Ticket Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                className="input-field" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Price</label>
              <input type="number" value={form.price} onChange={(e) => setForm(p => ({ ...p, price: parseFloat(e.target.value) || 0 }))}
                className="input-field" min="0" step="0.01" />
            </div>
            <div>
              <label className="input-label">Quantity</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm(p => ({ ...p, quantity: parseInt(e.target.value) || 0 }))}
                className="input-field" min="1" />
            </div>
          </div>
          <div>
            <label className="input-label">Description</label>
            <textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
              className="input-field min-h-[60px]" />
          </div>
          <button type="submit" className="btn-primary">Create Ticket</button>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 glass-card animate-pulse" />)}</div>
      ) : tickets?.length ? (
        <div className="space-y-3">
          {tickets.map((ticket: any) => (
            <div key={ticket.id} className="glass-card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center font-bold text-primary-300">
                  {ticket.type.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{ticket.name}</h3>
                    <span className="chip text-xs bg-primary-500/20 text-primary-300">{ticket.type}</span>
                    {!ticket.isActive && <span className="chip text-xs bg-gray-500/20 text-gray-300">Inactive</span>}
                  </div>
                  <p className="text-sm text-white/40">
                    {formatCurrency(ticket.price)} • {ticket.available} available • {ticket.sold} sold
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleDelete(ticket.id)} className="btn-danger text-xs py-1 px-3">
                  {ticket.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-white/40">No tickets created yet</div>
      )}
    </div>
  );
}
