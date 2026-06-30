import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { eventApi } from '@/services/event.service';
import { registrationApi, checkInApi, speakerApi } from '@/services';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventApi.getById(id!),
    enabled: !!id,
  });

  const { data: regData } = useQuery({
    queryKey: ['registrations', id],
    queryFn: () => registrationApi.getByEvent(id!),
    enabled: !!id,
  });

  const { data: checkinStats } = useQuery({
    queryKey: ['checkin-stats', id],
    queryFn: () => checkInApi.getAttendanceStats(id!),
    enabled: !!id,
  });

  const handleStatusChange = async (status: string) => {
    try {
      await eventApi.updateStatus(id!, status);
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      toast.success(`Event ${status.toLowerCase()}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await eventApi.delete(id!);
      toast.success('Event deleted');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (isLoading || !event) return <div className="animate-pulse h-96 glass-card" />;

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">{event.title}</h1>
          <p className="text-white/40">Manage your event</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={event.status} onChange={(e) => handleStatusChange(e.target.value)}
            className="input-field w-auto text-sm">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="COMPLETED">Completed</option>
            <option value="POSTPONED">Postponed</option>
          </select>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-4">
          <p className="text-2xl font-bold">{regData?.meta?.total || 0}</p>
          <p className="text-sm text-white/40">Registrations</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-2xl font-bold">{checkinStats?.checkedIn || 0}</p>
          <p className="text-sm text-white/40">Checked In</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-2xl font-bold">{checkinStats?.attendanceRate || 0}%</p>
          <p className="text-sm text-white/40">Attendance Rate</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-2xl font-bold">{event.viewCount}</p>
          <p className="text-sm text-white/40">Views</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Link to={`/dashboard/events/${id}/tickets`} className="glass-card p-5 text-center hover:border-primary-500/30 transition-all group">
          <div className="text-3xl mb-2">🎟️</div>
          <h3 className="font-semibold group-hover:text-primary-400">Tickets</h3>
          <p className="text-sm text-white/40">Manage ticket types</p>
        </Link>
        <Link to={`/dashboard/events/${id}/speakers`} className="glass-card p-5 text-center hover:border-primary-500/30 transition-all group">
          <div className="text-3xl mb-2">🎤</div>
          <h3 className="font-semibold group-hover:text-primary-400">Speakers</h3>
          <p className="text-sm text-white/40">Manage speakers</p>
        </Link>
        <Link to={`/dashboard/events/${id}/attendees`} className="glass-card p-5 text-center hover:border-primary-500/30 transition-all group">
          <div className="text-3xl mb-2">👥</div>
          <h3 className="font-semibold group-hover:text-primary-400">Attendees</h3>
          <p className="text-sm text-white/40">View registrations</p>
        </Link>
      </div>

      {/* Registrations */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Recent Registrations</h3>
          <div className="flex gap-2">
            <Link to={`/dashboard/events/${id}/attendees`} className="btn-secondary text-xs py-2 px-3">View All</Link>
            <Link to={`/dashboard/events/${id}/checkin`} className="btn-primary text-xs py-2 px-3">Check-in</Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/40 border-b border-white/5">
                <th className="text-left py-3 px-4">Attendee</th>
                <th className="text-left py-3 px-4">Ticket</th>
                <th className="text-right py-3 px-4">Amount</th>
                <th className="text-right py-3 px-4">Status</th>
                <th className="text-right py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {regData?.registrations?.slice(0, 10).map((reg: any) => (
                <tr key={reg.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-xs">
                        {reg.user?.firstName?.charAt(0)}{reg.user?.lastName?.charAt(0)}
                      </div>
                      <span>{reg.user?.firstName} {reg.user?.lastName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/60">{reg.ticket?.name}</td>
                  <td className="text-right py-3 px-4">{formatCurrency(reg.finalAmount)}</td>
                  <td className="text-right py-3 px-4">
                    <span className={`chip text-xs ${getStatusColor(reg.status)}`}>{reg.status}</span>
                  </td>
                  <td className="text-right py-3 px-4 text-white/40">{formatDate(reg.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
