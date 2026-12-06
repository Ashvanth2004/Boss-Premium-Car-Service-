import { AlertCircle, CheckCircle2, KeyRound, UserCog } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function AdminProfile() {
  const { admin } = useAdminAuth();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await adminApi.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setSuccess(res.message || 'Password updated successfully.');
      reset();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Admin Profile &amp; Security</h2>
        <p className="text-sm text-slate-500">Account details and credential management.</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <UserCog className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{admin?.fullName}</h3>
            <p className="text-sm text-slate-600">
              @{admin?.username} • {admin?.email}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Role: <strong>{admin?.role}</strong> • Last Login: {formatDateTime(admin?.lastLoginAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <KeyRound className="h-4 w-4 text-blue-600" /> Change Password
        </h3>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}
        {success && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Current Password</label>
            <input
              type="password"
              {...register('currentPassword', { required: 'Current password is required.' })}
              className="input-field"
            />
            {errors.currentPassword && (
              <p className="mt-1 text-xs text-rose-600">{errors.currentPassword.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">New Password</label>
            <input
              type="password"
              {...register('newPassword', {
                required: 'New password is required.',
                minLength: { value: 8, message: 'Password must be at least 8 characters.' },
              })}
              className="input-field"
            />
            {errors.newPassword && <p className="mt-1 text-xs text-rose-600">{errors.newPassword.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Confirm New Password</label>
            <input
              type="password"
              {...register('confirmPassword', {
                required: 'Please confirm your new password.',
                validate: (val) => val === newPassword || 'Passwords do not match.',
              })}
              className="input-field"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>
            )}
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
