import { History, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export default function ServiceHistory() {
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .listHistory()
      .then((data) => setEntries(data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load service history.')))
      .finally(() => setLoading(false));
  }, []);

  const filtered = entries.filter((e) => {
    if (!filter.trim()) return true;
    const q = filter.trim().toUpperCase();
    return (
      e.vehicleNumber.toUpperCase().includes(q) ||
      e.bookingReference.toUpperCase().includes(q) ||
      (e.changedBy || '').toUpperCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <History className="h-6 w-6 text-blue-600" /> Complete Service Audit History
          </h2>
          <p className="text-sm text-slate-500">Immutable record of all status changes, assignments, and billing events.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by vehicle, ref, admin..."
            className="input-field pl-9"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Transition</th>
                <th className="px-4 py-3">Changed By</th>
                <th className="px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading audit trail...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-600">
                      {formatDateTime(item.changedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/bookings/${item.bookingId}`}
                        className="font-mono text-xs font-bold text-blue-700 hover:underline"
                      >
                        {item.bookingReference}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                      {item.vehicleNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {item.previousStatus && (
                          <span className="text-[11px] text-slate-400">{item.previousStatus} →</span>
                        )}
                        <StatusBadge status={item.newStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">{item.changedBy}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{item.remarks}</td>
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
