import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import api from '../services/api';
import { Bot, Mail, Lock, User as UserIcon, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least 1 number'),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterSchema = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const loginUser = useAuthStore((state) => state.login);
  const showNotification = useUiStore((state) => state.showNotification);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterSchema) => {
    setLoading(true);
    setApiError(null);

    try {
      const response = await api.post('/api/v1/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
      });

      const { user, accessToken, refreshToken } = response.data;
      
      loginUser(user, accessToken, refreshToken);
      showNotification('Account created successfully!', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to register. Email might be in use.';
      setApiError(errMsg);
      showNotification(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-secondary/20 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md my-8"
      >
        {/* Brand Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
              <Bot className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              CareerPilot<span className="text-accent">.AI</span>
            </span>
          </Link>
          <p className="text-text-secondary text-sm text-center">
            Create an account to start your smart career pilot
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          <h2 className="text-xl font-bold mb-6 text-text-primary">Create Account</h2>

          {apiError && (
            <div className="mb-6 p-4 bg-danger/10 border border-danger/30 rounded-xl flex items-start gap-3 text-sm text-danger animate-pulse">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary" htmlFor="fullName">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-3 w-5 h-5 text-text-muted" />
                <input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  {...register('fullName')}
                  className="w-full pl-12 pr-4 py-2.5 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all"
                />
              </div>
              {errors.fullName && (
                <p className="text-xs text-danger font-medium">{errors.fullName.message}</p>
              )}
            </div>

            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3 w-5 h-5 text-text-muted" />
                <input
                  id="email"
                  type="email"
                  placeholder="name@domain.com"
                  {...register('email')}
                  className="w-full pl-12 pr-4 py-2.5 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-danger font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-3 w-5 h-5 text-text-muted" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full pl-12 pr-4 py-2.5 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-danger font-medium">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-1">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-3 w-5 h-5 text-text-muted" />
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  className="w-full pl-12 pr-4 py-2.5 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all"
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-danger font-medium">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Registration Footer */}
          <div className="mt-6 text-center text-sm text-text-secondary">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:underline font-semibold">
              Sign In
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default Register;
