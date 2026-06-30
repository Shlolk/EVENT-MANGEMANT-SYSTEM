import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { speakerApi } from '@/services';
import toast from 'react-hot-toast';

export default function SpeakerManagement() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', topic: '', bio: '', company: '', designation: '', linkedIn: '' });

  const { data: speakers, isLoading } = useQuery({
    queryKey: ['speakers', id],
    queryFn: () => speakerApi.getByEvent(id!),
    enabled: !!id,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await speakerApi.create({ ...form, eventId: id! } as any);
      queryClient.invalidateQueries({ queryKey: ['speakers', id] });
      toast.success('Speaker added');
      setShowForm(false);
      setForm({ name: '', topic: '', bio: '', company: '', designation: '', linkedIn: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add speaker');
    }
  };

  const handleDelete = async (speakerId: string) => {
    if (!confirm('Delete this speaker?')) return;
    try {
      await speakerApi.delete(speakerId);
      queryClient.invalidateQueries({ queryKey: ['speakers', id] });
      toast.success('Speaker removed');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Speakers</h1>
          <p className="text-white/40">Manage event speakers</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Speaker'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                className="input-field" required />
            </div>
            <div>
              <label className="input-label">Topic *</label>
              <input type="text" value={form.topic} onChange={(e) => setForm(p => ({ ...p, topic: e.target.value }))}
                className="input-field" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Company</label>
              <input type="text" value={form.company} onChange={(e) => setForm(p => ({ ...p, company: e.target.value }))}
                className="input-field" />
            </div>
            <div>
              <label className="input-label">Designation</label>
              <input type="text" value={form.designation} onChange={(e) => setForm(p => ({ ...p, designation: e.target.value }))}
                className="input-field" />
            </div>
          </div>
          <div>
            <label className="input-label">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm(p => ({ ...p, bio: e.target.value }))}
              className="input-field min-h-[80px]" />
          </div>
          <div>
            <label className="input-label">LinkedIn URL</label>
            <input type="url" value={form.linkedIn} onChange={(e) => setForm(p => ({ ...p, linkedIn: e.target.value }))}
              className="input-field" placeholder="https://linkedin.com/in/..." />
          </div>
          <button type="submit" className="btn-primary">Add Speaker</button>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 glass-card animate-pulse" />)}</div>
      ) : speakers?.length ? (
        <div className="space-y-3">
          {speakers.map((speaker: any) => (
            <div key={speaker.id} className="glass-card p-5 flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-lg font-semibold flex-shrink-0">
                  {speaker.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{speaker.name}</h3>
                  <p className="text-sm text-primary-400">{speaker.topic}</p>
                  {speaker.company && <p className="text-xs text-white/40">{speaker.designation} at {speaker.company}</p>}
                  {speaker.bio && <p className="text-sm text-white/40 mt-2">{speaker.bio}</p>}
                </div>
              </div>
              <button onClick={() => handleDelete(speaker.id)} className="btn-danger text-xs py-1 px-3">Remove</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-white/40">No speakers added yet</div>
      )}
    </div>
  );
}
