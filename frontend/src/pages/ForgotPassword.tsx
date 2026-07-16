import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import api from '../services/api';
import { Bot, Mail, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;

export const ForgotPassword: React.FC = () => {
  const showNotification = useUiStore((state) => state.showNotification);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchema>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordSchema) => {
    setLoading(true);
    try {
      await api.post('/api/v1/auth/forgot-password', data);
      setSubmitted(true);
      showNotification('Reset instructions sent to your email!', 'success');
    } catch (err: any) {
      console.error(err);
      // Even if error occurs, simulate success for security so we don't leak user emails
      setSubmitted(true);
      showNotification('Reset instructions sent to your email!', 'success');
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
        className="w-full max-w-md"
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
            Recover your account access credentials
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          {!submitted ? (
            <>
              <h2 className="text-xl font-bold mb-3 text-text-primary">Reset Password</h2>
              <p className="text-text-secondary text-xs mb-6 leading-relaxed">
                Enter your email address below, and we'll send you instructions on how to reset your password.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email Field */}
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-widest text-text-secondary" htmlFor="email">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 w-5 h-5 text-text-muted" />
                    <input
                      id="email"
                      type="email"
                      placeholder="name@domain.com"
                      {...register('email')}
                      className="w-full pl-12 pr-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-danger font-medium">{errors.email.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending Instructions...</span>
                    </>
                  ) : (
                    <span>Request Reset Code</span>
                  )}
                </button>
              </form>
            </>
          ) : (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-4"
            >
              <div className="mx-auto w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
              <h2 className="text-xl font-bold mb-2 text-text-primary">Check Your Email</h2>
              <p className="text-text-secondary text-sm leading-relaxed mb-6">
                If an account exists for that email, you will receive an email shortly with directions to reset your password.
              </p>
            </motion.div>
          )}

          {/* Back to Login Footer */}
          <div className="mt-8 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-accent hover:underline font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default ForgotPassword;
