import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'At least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase, and number'),
  role: z.enum(['ATTENDEE', 'ORGANIZER']),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'ATTENDEE' },
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await registerUser(data);
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold mb-2">Create account</h1>
          <p className="text-white/40">Get started with EventHub</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">First Name</label>
              <input type="text" {...register('firstName')} className="input-field" placeholder="John" />
              {errors.firstName && <p className="input-error">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="input-label">Last Name</label>
              <input type="text" {...register('lastName')} className="input-field" placeholder="Doe" />
              {errors.lastName && <p className="input-error">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="input-label">Email</label>
            <input type="email" {...register('email')} className="input-field" placeholder="you@example.com" />
            {errors.email && <p className="input-error">{errors.email.message}</p>}
          </div>

          <div>
            <label className="input-label">Password</label>
            <input type="password" {...register('password')} className="input-field" placeholder="••••••••" />
            {errors.password && <p className="input-error">{errors.password.message}</p>}
          </div>

          <div>
            <label className="input-label">I want to</label>
            <div className="grid grid-cols-2 gap-3">
              <label className={`flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all
                ${true ? 'border-primary-500/30 bg-primary-500/10' : 'border-white/10 hover:border-white/20'}`}>
                <input type="radio" value="ATTENDEE" {...register('role')} className="sr-only" />
                <span>🎫</span>
                <span className="text-sm">Attend Events</span>
              </label>
              <label className={`flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all
                ${true ? 'border-primary-500/30 bg-primary-500/10' : 'border-white/10 hover:border-white/20'}`}>
                <input type="radio" value="ORGANIZER" {...register('role')} className="sr-only" />
                <span>🎪</span>
                <span className="text-sm">Organize Events</span>
              </label>
            </div>
          </div>

          <button type="submit" disabled={isLoading} className="btn-primary w-full mt-2">
            {isLoading ? 'Creating account...' : 'Create account'}
          </button>

          <p className="text-center text-sm text-white/40">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300">Sign in</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
