import { CreditCard, Download, FileText, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { extractErrorMessage } from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function InvoiceManagement() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [txRef, setTxRef] = useState('');
  const [payRemarks, setPayRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const data = await adminApi.listInvoices();
      setInvoices(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load invoices.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const openPayModal = (inv) => {
    setSelectedInvoice(inv);
    setPayAmount(String(inv.balanceDue));
    setPayMethod('UPI');
    setTxRef('');
    setPayRemarks('');
    setError('');
  };

  const handleDownloadPdf = async (inv) => {
    try {
      const blob = await adminApi.downloadInvoicePdf(inv.id);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${inv.invoiceNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to download PDF.'));
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setSubmitting(true);
    setError('');
    try {
      await adminApi.recordPayment(selectedInvoice.id, {
        amount: Number(payAmount),
        paymentMethod: payMethod,
        transactionReference: txRef.trim() || null,
        remarks: payRemarks || null,
      });
      setSelectedInvoice(null);
      await loadInvoices();
    } catch (err) {
      setError(extractErrorMessage(err, 'Payment failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Invoice &amp; Billing Management</h2>
        <p className="text-sm text-slate-500">
          Review generated invoices, labour &amp; parts breakdowns, download PDFs, and record payments.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Invoice No.</th>
                <th className="px-4 py-3">Booking / Vehicle</th>
                <th className="px-4 py-3">Breakdown</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Balance Due</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No invoices generated yet. Complete a booking to generate an invoice.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-slate-900">{inv.invoiceNumber}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(inv.issuedAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/bookings/${inv.bookingId}`}
                        className="font-mono text-xs font-semibold text-blue-700 hover:underline"
                      >
                        {inv.bookingReference}
                      </Link>
                      <p className="text-xs text-slate-600">
                        {inv.vehicleNumber} • {inv.vehicleBrandModel}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      Svc {formatCurrency(inv.servicesSubtotal)} + Labour {formatCurrency(inv.labourCharges)} + Parts{' '}
                      {formatCurrency(inv.partsCharges)} + Tax {formatCurrency(inv.taxAmount)}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{formatCurrency(inv.totalAmount)}</td>
                    <td className="px-4 py-3 font-semibold text-rose-700">{formatCurrency(inv.balanceDue)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(inv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Download className="h-3.5 w-3.5" /> PDF
                        </button>
                        {inv.paymentStatus !== 'PAID' ? (
                          <button
                            type="button"
                            onClick={() => openPayModal(inv)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CreditCard className="h-3.5 w-3.5" /> Pay
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <FileText className="h-3.5 w-3.5" /> Settled
                          </span>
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

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Record Payment — {selectedInvoice.invoiceNumber}
              </h3>
              <button type="button" onClick={() => setSelectedInvoice(null)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Remaining balance: <strong>{formatCurrency(selectedInvoice.balanceDue)}</strong>
            </p>
            <form onSubmit={handlePayment} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  max={selectedInvoice.balanceDue}
                  min="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Payment Method</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="input-field">
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Transaction Reference (Optional)
                </label>
                <input
                  type="text"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  placeholder="Unique UTR / Gateway Ref (prevents duplicates)"
                  className="input-field font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Remarks</label>
                <input
                  type="text"
                  value={payRemarks}
                  onChange={(e) => setPayRemarks(e.target.value)}
                  placeholder="Receipt note"
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedInvoice(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Saving...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
