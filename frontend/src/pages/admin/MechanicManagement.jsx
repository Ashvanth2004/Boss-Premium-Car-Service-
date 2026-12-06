import { Plus, UserCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';

export default function MechanicManagement() {
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const loadMechanics = async () => {
    setLoading(true);
    try {
      const data = await adminApi.listMechanics();
      setMechanics(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load mechanics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMechanics();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({
      employeeCode: '',
      fullName: '',
      phone: '',
      email: '',
      specialization: '',
      available: true,
      active: true,
    });
    setShowForm(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    reset({
      employeeCode: m.employeeCode,
      fullName: m.fullName,
      phone: m.phone,
      email: m.email || '',
      specialization: m.specialization,
      available: m.available,
      active: m.active,
    });
    setShowForm(true);
  };

  const onSubmit = async (data) => {
    setError('');
    try {
      if (editing) {
        await adminApi.updateMechanic(editing.id, data);
      } else {
        await adminApi.createMechanic(data);
      }
      setShowForm(false);
      await loadMechanics();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not save mechanic.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Mechanic Management</h2>
          <p className="text-sm text-slate-500">Manage workshop technicians, active assignments, and completed jobs.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Mechanic
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {showForm && (
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <UserCheck className="h-4 w-4 text-blue-600" />
              {editing ? `Edit Mechanic (${editing.employeeCode})` : 'Register Mechanic'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Employee Code *</label>
              <input
                type="text"
                disabled={!!editing}
                placeholder="MECH-105"
                {...register('employeeCode', { required: 'Employee code is required.' })}
                className="input-field font-mono uppercase disabled:bg-slate-100"
              />
              {errors.employeeCode && <p className="mt-1 text-xs text-rose-600">{errors.employeeCode.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Full Name *</label>
              <input
                type="text"
                placeholder="Deepak Joshi"
                {...register('fullName', { required: 'Full name is required.' })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Phone *</label>
              <input
                type="text"
                placeholder="+91-98100-11005"
                {...register('phone', { required: 'Phone is required.' })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Email</label>
              <input type="email" placeholder="deepak@autocare.local" {...register('email')} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Specialization *</label>
              <input
                type="text"
                placeholder="EV Diagnostics & Hybrid Systems"
                {...register('specialization', { required: 'Specialization is required.' })}
                className="input-field"
              />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" {...register('available')} className="h-4 w-4 rounded" /> Available
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" {...register('active')} className="h-4 w-4 rounded" /> Active
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editing ? 'Update Mechanic' : 'Save Mechanic'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="card p-8 text-center text-sm text-slate-500 sm:col-span-3">Loading mechanics...</div>
        ) : (
          mechanics.map((m) => (
            <div key={m.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                    {m.employeeCode}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      m.available && m.active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {!m.active ? 'Inactive' : m.available ? 'Available' : 'Busy'}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{m.fullName}</h3>
                <p className="text-sm font-medium text-blue-700">{m.specialization}</p>
                <p className="mt-2 text-xs text-slate-500">{m.phone}</p>
                {m.email && <p className="text-xs text-slate-500">{m.email}</p>}

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-center text-xs">
                  <div>
                    <span className="text-slate-500">Active Jobs</span>
                    <p className="font-bold text-slate-900">{m.activeTaskCount ?? 0}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Completed</span>
                    <p className="font-bold text-emerald-700">{m.completedTaskCount ?? 0}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3 text-right">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  className="rounded border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
