import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/services/auth.service';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().optional(),
  bio: z.string().max(500).optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    try {
      const updated = await authApi.updateProfile(data);
      updateUser({ ...user!, ...updated });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-heading font-bold mb-2">Profile</h1>
        <p className="text-white/40 mb-8">Manage your account information</p>

        <div className="flex items-center gap-4 mb-8 glass-card p-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-2xl font-bold">
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user?.firstName} {user?.lastName}</h2>
            <p className="text-sm text-white/40">{user?.email} • {user?.role}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">First Name</label>
              <input type="text" {...register('firstName')} className="input-field" />
              {errors.firstName && <p className="input-error">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="input-label">Last Name</label>
              <input type="text" {...register('lastName')} className="input-field" />
              {errors.lastName && <p className="input-error">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="input-label">Email</label>
            <input type="email" value={user?.email} disabled className="input-field opacity-50" />
          </div>

          <div>
            <label className="input-label">Phone</label>
            <input type="tel" {...register('phone')} className="input-field" placeholder="+1 (555) 000-0000" />
          </div>

          <div>
            <label className="input-label">Bio</label>
            <textarea {...register('bio')} className="input-field min-h-[100px]" placeholder="Tell us about yourself..." />
          </div>

          <button type="submit" disabled={!isDirty} className="btn-primary">
            Save Changes
          </button>
        </form>
      </motion.div>
    </div>
  );
}
