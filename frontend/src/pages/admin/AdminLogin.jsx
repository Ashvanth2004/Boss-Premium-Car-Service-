import { AlertCircle, Lock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axiosClient';
import { BossEmblemSvg } from '../../components/BossLogo';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminLogin() {
  const { isAuthenticated, login } = useAdminAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const onSubmit = async (data) => {
    setError('');
    setSubmitting(true);
    try {
      await login(data);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid admin credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="carbon-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-charcoalLight p-8 text-white shadow-2xl">
        <div className="text-center">
          <BossEmblemSvg className="mx-auto h-16 w-16" />
          <h1 className="mt-3 font-display text-3xl font-black uppercase italic text-racing">
            Boss <span className="text-white">Admin Portal</span>
          </h1>
          <p className="mt-1 text-xs text-neutral-400">
            Authorized Boss Car Services administrators only.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Admin Email or Username
            </label>
            <input
              type="text"
              autoComplete="username"
              placeholder="admin@autocare.local"
              {...register('usernameOrEmail', { required: 'Username or email is required.' })}
              className="input-field"
            />
            {errors.usernameOrEmail && (
              <p className="mt-1 text-xs text-rose-400">{errors.usernameOrEmail.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Password
            </label>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password', { required: 'Password is required.' })}
              className="input-field"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3 uppercase tracking-wider">
            <Lock className="h-4 w-4" />
            {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link to="/" className="text-xs font-medium text-neutral-400 hover:text-racing">
            ← Return to Public Customer Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
