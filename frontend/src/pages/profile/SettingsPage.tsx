import { useState } from 'react';
import { motion } from 'framer-motion';
import { authApi } from '@/services/auth.service';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setIsLoading(true);
    try {
      await authApi.changePassword(passwords.currentPassword, passwords.newPassword);
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotificationToggle = async (type: string) => {
    toast.success(`${type} notifications ${true ? 'enabled' : 'disabled'}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-heading font-bold mb-2">Settings</h1>
        <p className="text-white/40 mb-8">Manage your preferences</p>

        {/* Password */}
        <form onSubmit={handlePasswordChange} className="glass-card p-6 space-y-5 mb-6">
          <h3 className="font-semibold">Change Password</h3>
          <div>
            <label className="input-label">Current Password</label>
            <input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords(p => ({ ...p, currentPassword: e.target.value }))}
              className="input-field" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">New Password</label>
              <input type="password" value={passwords.newPassword} onChange={(e) => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                className="input-field" required minLength={8} />
            </div>
            <div>
              <label className="input-label">Confirm Password</label>
              <input type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                className="input-field" required minLength={8} />
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="btn-primary">
            {isLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        {/* Notifications */}
        <div className="glass-card p-6 space-y-5">
          <h3 className="font-semibold">Notification Preferences</h3>
          {[
            { id: 'email_tickets', label: 'Ticket confirmations via email' },
            { id: 'email_reminders', label: 'Event reminders via email' },
            { id: 'in_app', label: 'In-app notifications' },
          ].map((item) => (
            <label key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <span className="text-sm">{item.label}</span>
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-white/10 bg-surface-light" onChange={() => handleNotificationToggle(item.id)} />
            </label>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
