import { ArrowLeft, CheckCircle2, Clock, Download, FileText, UserCheck, Wrench } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [selectedMechanicId, setSelectedMechanicId] = useState('');
  const [mechanicNotes, setMechanicNotes] = useState('');
  const [progressNote, setProgressNote] = useState('');
  const [spareParts, setSpareParts] = useState('');
  const [labourCharges, setLabourCharges] = useState('0');
  const [partsCharges, setPartsCharges] = useState('0');
  const [additionalCharges, setAdditionalCharges] = useState('0');

  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bData, mList] = await Promise.all([
        adminApi.getBooking(id),
        adminApi.listMechanics(),
      ]);
      setBooking(bData);
      setMechanics(mList.filter((m) => m.active));
      setSpareParts(bData.sparePartsUsed || '');
      setLabourCharges(String(bData.labourCharges || 0));
      setPartsCharges(String(bData.partsCharges || 0));
      setAdditionalCharges(String(bData.additionalCharges || 0));
      if (bData.activeMechanic) {
        setSelectedMechanicId(String(bData.activeMechanic.mechanicId));
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load booking details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const runAction = async (remarks) => {
    if (!dialog) return;
    setBusy(true);
    setError('');
    setSuccessMsg('');
    try {
      const extra = dialog.extraPayload ? dialog.extraPayload() : {};
      await dialog.fn(booking.id, { ...(remarks ? { remarks } : {}), ...extra });
      setSuccessMsg(dialog.successMessage || 'Booking updated successfully.');
      setDialog(null);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Operation failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAssignMechanic = async (e) => {
    e.preventDefault();
    if (!selectedMechanicId) return;
    setBusy(true);
    setError('');
    setSuccessMsg('');
    try {
      await adminApi.assignMechanic(booking.id, {
        mechanicId: Number(selectedMechanicId),
        notes: mechanicNotes || null,
      });
      setMechanicNotes('');
      setSuccessMsg('Mechanic assigned successfully.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to assign mechanic.'));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateProgress = async (e) => {
    e.preventDefault();
    if (!progressNote.trim()) return;
    setBusy(true);
    setError('');
    setSuccessMsg('');
    try {
      await adminApi.updateProgress(booking.id, {
        remarks: progressNote.trim(),
        sparePartsUsed: spareParts || null,
      });
      setProgressNote('');
      setSuccessMsg('Service progress note saved.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update progress.'));
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateInvoice = async () => {
    setBusy(true);
    setError('');
    try {
      const inv = await adminApi.generateInvoice(booking.id, {
        taxRate: 18,
        discountAmount: 0,
        labourCharges: Number(labourCharges) || 0,
        partsCharges: Number(partsCharges) || 0,
        additionalCharges: Number(additionalCharges) || 0,
      });
      setSuccessMsg(`Invoice ${inv.invoiceNumber} generated!`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not generate invoice.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!booking?.invoiceId) return;
    try {
      const blob = await adminApi.downloadInvoicePdf(booking.invoiceId);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${booking.invoiceNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to download invoice PDF.'));
    }
  };

  if (loading) {
    return <div className="card p-8 text-center text-sm text-slate-500">Loading booking details...</div>;
  }

  if (!booking) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-rose-600">{error || 'Booking not found.'}</p>
        <button type="button" onClick={() => navigate('/admin/bookings')} className="btn-secondary mt-4">
          Back to Bookings
        </button>
      </div>
    );
  }

  const canInvoice =
    !booking.invoiceId &&
    ['COMPLETED', 'READY_FOR_DELIVERY', 'DELIVERED'].includes(booking.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/bookings" className="btn-secondary px-3 py-2">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-mono text-xl font-bold text-slate-900">{booking.bookingReference}</h2>
              <StatusBadge status={booking.status} />
            </div>
            <p className="text-xs text-slate-500">
              Booking #{booking.id} • Date: {formatDate(booking.bookingDate)} • Center:{' '}
              {booking.serviceCenter?.name || 'Central Hub'}
              {booking.slotWindow ? ` • Slot: ${booking.slotWindow}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {booking.status === 'PENDING' && (
            <>
              <button
                type="button"
                onClick={() =>
                  setDialog({
                    title: 'Confirm Booking',
                    description: `Confirm booking ${booking.bookingReference}?`,
                    confirmLabel: 'Confirm',
                    showRemarks: true,
                    fn: adminApi.confirmBooking,
                  })
                }
                className="btn-primary"
              >
                Confirm Booking
              </button>
              <button
                type="button"
                onClick={() =>
                  setDialog({
                    title: 'Reject Booking',
                    description: 'Enter rejection reason for the customer.',
                    confirmLabel: 'Reject Booking',
                    confirmVariant: 'danger',
                    showRemarks: true,
                    remarksRequired: true,
                    fn: adminApi.rejectBooking,
                  })
                }
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Reject
              </button>
            </>
          )}

          {booking.status === 'CONFIRMED' && (
            <button
              type="button"
              onClick={() =>
                setDialog({
                  title: 'Record Vehicle Drop-off',
                  description: 'Record actual vehicle received timestamp and inspection remarks.',
                  confirmLabel: 'Mark Received',
                  showRemarks: true,
                  remarksPlaceholder: 'Initial vehicle condition & inspection remarks...',
                  extraPayload: () => ({ vehicleConditionNotes: 'Inspected upon drop-off' }),
                  fn: adminApi.receiveVehicle,
                })
              }
              className="btn-primary"
            >
              Record Vehicle Received
            </button>
          )}

          {booking.status === 'VEHICLE_RECEIVED' && (
            <button
              type="button"
              onClick={() =>
                setDialog({
                  title: 'Start Servicing',
                  description: 'Record actual service start timestamp?',
                  confirmLabel: 'Start Service',
                  showRemarks: true,
                  fn: adminApi.startServicing,
                })
              }
              className="btn-primary"
            >
              Start Servicing
            </button>
          )}

          {booking.status === 'IN_PROGRESS' && (
            <button
              type="button"
              onClick={() =>
                setDialog({
                  title: 'Complete Servicing',
                  description: 'Record actual completion timestamp and save parts/labour charges.',
                  confirmLabel: 'Mark Completed',
                  showRemarks: true,
                  extraPayload: () => ({
                    sparePartsUsed: spareParts || null,
                    labourCharges: Number(labourCharges) || 0,
                    partsCharges: Number(partsCharges) || 0,
                    additionalCharges: Number(additionalCharges) || 0,
                  }),
                  fn: adminApi.completeServicing,
                })
              }
              className="btn-primary"
            >
              Mark Completed
            </button>
          )}

          {booking.status === 'COMPLETED' && (
            <button
              type="button"
              onClick={() =>
                setDialog({
                  title: 'Ready for Delivery',
                  description: 'Mark vehicle ready for customer pickup?',
                  confirmLabel: 'Ready for Delivery',
                  showRemarks: true,
                  fn: adminApi.markReadyForDelivery,
                })
              }
              className="btn-primary"
            >
              Mark Ready for Delivery
            </button>
          )}

          {booking.status === 'READY_FOR_DELIVERY' && (
            <button
              type="button"
              onClick={() =>
                setDialog({
                  title: 'Deliver Vehicle',
                  description: 'Record actual customer pickup timestamp and close service?',
                  confirmLabel: 'Mark Delivered',
                  showRemarks: true,
                  fn: adminApi.deliverVehicle,
                })
              }
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Mark Delivered
            </button>
          )}

          {canInvoice && (
            <button type="button" onClick={handleGenerateInvoice} disabled={busy} className="btn-secondary">
              <FileText className="h-4 w-4" /> Generate Invoice
            </button>
          )}

          {booking.invoiceId && (
            <button type="button" onClick={handleDownloadPdf} className="btn-secondary">
              <Download className="h-4 w-4" /> PDF ({booking.invoiceNumber})
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> {successMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h3 className="text-base font-bold text-slate-900">Vehicle &amp; Customer Information</h3>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Registration No.</p>
                <p className="font-mono font-bold text-slate-900">{booking.vehicle.vehicleNumber}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Vehicle</p>
                <p className="font-semibold text-slate-900">
                  {booking.vehicle.brand} {booking.vehicle.model} ({booking.vehicle.vehicleType})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Customer Contact</p>
                <p className="font-semibold text-slate-900">{booking.customerContact || 'Not provided'}</p>
              </div>
            </div>
            {booking.notes && (
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                <strong>Customer Notes:</strong> {booking.notes}
              </div>
            )}
            {booking.vehicleConditionNotes && (
              <div className="mt-2 rounded-lg bg-indigo-50 p-3 text-xs text-indigo-900">
                <strong>Drop-off Condition:</strong> {booking.vehicleConditionNotes}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-4 w-4 text-blue-600" /> Service Timing Tracking
            </h3>
            <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3.5">
                <p className="font-semibold uppercase text-slate-500">Planned Schedule</p>
                <p className="mt-2 text-slate-700">
                  <strong>Expected Drop-off:</strong> {formatDateTime(booking.expectedDropoffAt)}
                </p>
                <p className="mt-1 text-slate-700">
                  <strong>Expected Pickup:</strong> {formatDateTime(booking.expectedPickupAt)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-semibold uppercase text-slate-500">Actual Timestamps (Admin Logged)</p>
                <p className="mt-2 text-slate-800">
                  <strong>Received:</strong> {formatDateTime(booking.actualReceivedAt)}
                </p>
                <p className="mt-1 text-slate-800">
                  <strong>Started:</strong> {formatDateTime(booking.actualServiceStartAt)}
                </p>
                <p className="mt-1 text-slate-800">
                  <strong>Completed:</strong> {formatDateTime(booking.actualServiceCompletionAt)}
                </p>
                <p className="mt-1 text-slate-800">
                  <strong>Delivered:</strong> {formatDateTime(booking.actualDeliveredAt)}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-base font-bold text-slate-900">Booked Services &amp; Charges</h3>
            <div className="mt-3 divide-y divide-slate-100">
              {booking.services.map((s) => (
                <div key={s.serviceId} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{s.serviceName}</p>
                    <p className="text-xs text-slate-500">Est. {s.durationMinutes} mins</p>
                  </div>
                  <span className="font-bold text-slate-900">{formatCurrency(s.unitPrice)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 text-sm font-bold">
                <span>Base Services Total</span>
                <span className="text-blue-700">{formatCurrency(booking.estimatedTotal)}</span>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="mb-4 text-base font-bold text-slate-900">Status History &amp; Audit Log</h3>
            <ol className="space-y-4 border-l-2 border-slate-200 pl-5">
              {booking.history.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {h.previousStatus && (
                        <span className="text-xs text-slate-400">{h.previousStatus} →</span>
                      )}
                      <StatusBadge status={h.newStatus} />
                      <span className="text-xs font-medium text-slate-500">by {h.changedBy}</span>
                    </div>
                    <span className="text-xs text-slate-500">{formatDateTime(h.changedAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{h.remarks}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <UserCheck className="h-4 w-4 text-blue-600" /> Mechanic Assignment
            </h3>
            {booking.activeMechanic && (
              <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
                <p className="font-bold text-blue-950">{booking.activeMechanic.mechanicName}</p>
                <p className="text-xs text-blue-800">
                  {booking.activeMechanic.employeeCode} • {booking.activeMechanic.specialization}
                </p>
              </div>
            )}
            <form onSubmit={handleAssignMechanic} className="mt-4 space-y-3">
              <select
                value={selectedMechanicId}
                onChange={(e) => setSelectedMechanicId(e.target.value)}
                className="input-field"
              >
                <option value="">Select mechanic...</option>
                {mechanics.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.specialization}) {m.available ? '' : '[Unavailable]'}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={mechanicNotes}
                onChange={(e) => setMechanicNotes(e.target.value)}
                placeholder="Assignment instructions..."
                className="input-field"
              />
              <button
                type="submit"
                disabled={busy || !selectedMechanicId}
                className="btn-primary w-full"
              >
                Assign Mechanic
              </button>
            </form>
          </div>

          {booking.status === 'IN_PROGRESS' && (
            <div className="card p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Wrench className="h-4 w-4 text-purple-600" /> Progress, Parts &amp; Charges
              </h3>
              {booking.progressNotes && (
                <p className="mt-2 rounded bg-purple-50 p-2.5 text-xs text-purple-900">
                  Current: {booking.progressNotes}
                </p>
              )}
              <form onSubmit={handleUpdateProgress} className="mt-3 space-y-3">
                <textarea
                  rows={2}
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                  placeholder="Enter live inspection or repair update..."
                  className="input-field"
                />
                <input
                  type="text"
                  value={spareParts}
                  onChange={(e) => setSpareParts(e.target.value)}
                  placeholder="Spare parts replaced (e.g., Oil Filter, Spark Plug)"
                  className="input-field"
                />
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Labour (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={labourCharges}
                      onChange={(e) => setLabourCharges(e.target.value)}
                      className="input-field px-2 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Parts (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={partsCharges}
                      onChange={(e) => setPartsCharges(e.target.value)}
                      className="input-field px-2 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Extra (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={additionalCharges}
                      onChange={(e) => setAdditionalCharges(e.target.value)}
                      className="input-field px-2 py-1.5"
                    />
                  </div>
                </div>
                <button type="submit" disabled={busy || !progressNote.trim()} className="btn-primary w-full">
                  Save Progress Update
                </button>
              </form>
            </div>
          )}

          {booking.invoiceId && (
            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900">Invoice Summary</h3>
              <p className="mt-2 font-mono text-sm font-bold text-slate-900">{booking.invoiceNumber}</p>
              <p className="mt-1 text-lg font-bold text-blue-700">{formatCurrency(booking.invoiceTotal)}</p>
              <div className="mt-2">
                <StatusBadge status={booking.invoicePaymentStatus} />
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <button type="button" onClick={handleDownloadPdf} className="btn-primary w-full">
                  <Download className="h-4 w-4" /> Download PDF Invoice
                </button>
                <Link to="/admin/invoices" className="btn-secondary w-full">
                  Open Invoice Management
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!dialog}
        title={dialog?.title}
        description={dialog?.description}
        confirmLabel={dialog?.confirmLabel}
        confirmVariant={dialog?.confirmVariant || 'primary'}
        showRemarks={dialog?.showRemarks}
        remarksRequired={dialog?.remarksRequired}
        remarksPlaceholder={dialog?.remarksPlaceholder}
        loading={busy}
        onConfirm={runAction}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
