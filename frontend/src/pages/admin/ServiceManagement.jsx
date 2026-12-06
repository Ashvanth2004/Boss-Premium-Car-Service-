import { Plus, Power, Settings, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import { formatCurrency } from '../../utils/formatters';

export default function ServiceManagement() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await adminApi.listServices();
      setServices(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load services.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({
      code: '',
      name: '',
      description: '',
      vehicleType: 'ALL',
      basePrice: '',
      estimatedDurationMinutes: 60,
      active: true,
    });
    setShowForm(true);
  };

  const openEdit = (service) => {
    setEditing(service);
    reset({
      code: service.code,
      name: service.name,
      description: service.description || '',
      vehicleType: service.vehicleType,
      basePrice: service.basePrice,
      estimatedDurationMinutes: service.estimatedDurationMinutes,
      active: service.active,
    });
    setShowForm(true);
  };

  const onSubmit = async (data) => {
    setError('');
    const payload = {
      ...data,
      basePrice: Number(data.basePrice),
      estimatedDurationMinutes: Number(data.estimatedDurationMinutes),
      active: Boolean(data.active),
    };
    try {
      if (editing) {
        await adminApi.updateService(editing.id, payload);
      } else {
        await adminApi.createService(payload);
      }
      setShowForm(false);
      await loadServices();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not save service.'));
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await adminApi.deleteService(id);
      await loadServices();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to deactivate service.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Service Catalog</h2>
          <p className="text-sm text-slate-500">Manage Car, Bike, and universal workshop services and pricing.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {showForm && (
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Settings className="h-4 w-4 text-blue-600" />
              {editing ? `Edit Service (${editing.code})` : 'Create New Service'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Service Code *</label>
              <input
                type="text"
                placeholder="CAR-OIL-01"
                {...register('code', { required: 'Code is required.' })}
                className="input-field font-mono uppercase"
              />
              {errors.code && <p className="mt-1 text-xs text-rose-600">{errors.code.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Service Name *</label>
              <input
                type="text"
                placeholder="Synthetic Oil Change"
                {...register('name', { required: 'Name is required.' })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Vehicle Type *</label>
              <select {...register('vehicleType')} className="input-field">
                <option value="ALL">All Vehicles</option>
                <option value="CAR">Car Only</option>
                <option value="BIKE">Bike Only</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('basePrice', { required: true, min: 1 })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Duration (mins) *</label>
                <input
                  type="number"
                  {...register('estimatedDurationMinutes', { required: true, min: 10 })}
                  className="input-field"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Description</label>
              <textarea rows={2} {...register('description')} className="input-field" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="svc-active" {...register('active')} className="h-4 w-4 rounded" />
              <label htmlFor="svc-active" className="text-sm font-medium text-slate-700">
                Active (visible to customers)
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editing ? 'Update Service' : 'Save Service'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Service Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Base Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Loading services...
                  </td>
                </tr>
              ) : (
                services.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-800">{s.code}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.description}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-blue-700">{s.vehicleType}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{s.estimatedDurationMinutes} mins</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{formatCurrency(s.basePrice)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          s.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {s.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="rounded border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        {s.active && (
                          <button
                            type="button"
                            onClick={() => handleDeactivate(s.id)}
                            className="inline-flex items-center gap-1 rounded border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Power className="h-3 w-3" /> Disable
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
