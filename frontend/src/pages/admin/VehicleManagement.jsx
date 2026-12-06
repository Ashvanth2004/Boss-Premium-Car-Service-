import { Car, History, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [history, setHistory] = useState([]);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.listVehicles(search.trim());
      setVehicles(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch vehicles.'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const viewHistory = async (vehicle) => {
    setSelectedVehicle(vehicle);
    try {
      const hist = await adminApi.getVehicleHistory(vehicle.vehicleNumber);
      setHistory(hist);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load vehicle service history.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Vehicle Management</h2>
          <p className="text-sm text-slate-500">Registered vehicles and their complete multi-visit service records.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plate, brand, model..."
            className="input-field pl-9"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Vehicle No.</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Brand &amp; Model</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Loading vehicles...
                    </td>
                  </tr>
                ) : vehicles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No vehicles found.
                    </td>
                  </tr>
                ) : (
                  vehicles.map((v) => (
                    <tr
                      key={v.id}
                      className={`hover:bg-slate-50 ${
                        selectedVehicle?.id === v.id ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">{v.vehicleNumber}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700">{v.vehicleType}</td>
                      <td className="px-4 py-3 text-slate-800">
                        {v.brand} {v.model}
                        {v.manufactureYear ? ` (${v.manufactureYear})` : ''}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{v.customerContact || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => viewHistory(v)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                        >
                          <History className="h-3.5 w-3.5" /> View History
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Car className="h-4 w-4 text-blue-600" />
            {selectedVehicle ? `History: ${selectedVehicle.vehicleNumber}` : 'Select a Vehicle'}
          </h3>
          {!selectedVehicle ? (
            <p className="mt-3 text-sm text-slate-500">
              Click &quot;View History&quot; on any vehicle to inspect all past and active service records.
            </p>
          ) : history.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No bookings recorded for this vehicle.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {history.map((b) => (
                <div key={b.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/admin/bookings/${b.id}`}
                      className="font-mono font-bold text-blue-700 hover:underline"
                    >
                      {b.bookingReference}
                    </Link>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-1 text-slate-600">Date: {formatDate(b.bookingDate)}</p>
                  <p className="mt-1 text-slate-700">{b.services.map((s) => s.serviceName).join(', ')}</p>
                  <p className="mt-1 font-semibold text-slate-900">Est: {formatCurrency(b.estimatedTotal)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
