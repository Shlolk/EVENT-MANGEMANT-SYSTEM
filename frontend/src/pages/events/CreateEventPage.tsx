import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventApi } from '@/services/event.service';
import toast from 'react-hot-toast';

const categories = ['CONFERENCE', 'WORKSHOP', 'SEMINAR', 'WEBINAR', 'CONCERT', 'FESTIVAL', 'EXHIBITION', 'NETWORKING', 'TECHNOLOGY', 'BUSINESS', 'EDUCATION', 'HEALTH', 'ART', 'MUSIC', 'SPORTS', 'FOOD', 'CHARITY', 'OTHER'];

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    shortDescription: '',
    category: 'CONFERENCE',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    timezone: 'UTC',
    maxAttendees: '',
    isPublic: true,
    tags: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        ...form,
        maxAttendees: form.maxAttendees ? parseInt(form.maxAttendees) : undefined,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      };
      const event = await eventApi.create(payload as any);
      toast.success('Event created!');
      navigate(`/dashboard/events/${event.id}/edit`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-heading font-bold mb-2">Create Event</h1>
      <p className="text-white/40 mb-8">Fill in the details to create your event</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-6 space-y-5">
          <h3 className="font-semibold">Basic Information</h3>

          <div>
            <label className="input-label">Event Title *</label>
            <input type="text" name="title" value={form.title} onChange={handleChange}
              className="input-field" placeholder="Enter event title" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Category *</label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field">
                {categories.map(c => <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Timezone</label>
              <select name="timezone" value={form.timezone} onChange={handleChange} className="input-field">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern (EST)</option>
                <option value="America/Chicago">Central (CST)</option>
                <option value="America/Denver">Mountain (MST)</option>
                <option value="America/Los_Angeles">Pacific (PST)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Europe/Paris">Paris (CET)</option>
                <option value="Asia/Kolkata">India (IST)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
                <option value="Asia/Dubai">Dubai (GST)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="input-label">Short Description</label>
            <input type="text" name="shortDescription" value={form.shortDescription} onChange={handleChange}
              className="input-field" placeholder="Brief summary (max 300 chars)" />
          </div>

          <div>
            <label className="input-label">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange}
              className="input-field min-h-[120px]" placeholder="Full event description" required />
          </div>

          <div>
            <label className="input-label">Tags (comma separated)</label>
            <input type="text" name="tags" value={form.tags} onChange={handleChange}
              className="input-field" placeholder="tech, conference, 2024" />
          </div>
        </div>

        <div className="glass-card p-6 space-y-5">
          <h3 className="font-semibold">Date & Time</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Start Date *</label>
              <input type="date" name="startDate" value={form.startDate} onChange={handleChange}
                className="input-field" required />
            </div>
            <div>
              <label className="input-label">End Date *</label>
              <input type="date" name="endDate" value={form.endDate} onChange={handleChange}
                className="input-field" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Start Time *</label>
              <input type="time" name="startTime" value={form.startTime} onChange={handleChange}
                className="input-field" required />
            </div>
            <div>
              <label className="input-label">End Time *</label>
              <input type="time" name="endTime" value={form.endTime} onChange={handleChange}
                className="input-field" required />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 space-y-5">
          <h3 className="font-semibold">Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Max Attendees</label>
              <input type="number" name="maxAttendees" value={form.maxAttendees} onChange={handleChange}
                className="input-field" placeholder="Unlimited" min="1" />
            </div>
            <div className="flex items-center gap-3 pt-8">
              <input type="checkbox" name="isPublic" checked={form.isPublic} onChange={handleChange}
                className="w-4 h-4 rounded border-white/10 bg-surface-light" />
              <label className="text-sm text-white/80">Public event (visible to everyone)</label>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={isLoading} className="btn-primary">
            {isLoading ? 'Creating...' : 'Create Event'}
          </button>
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
