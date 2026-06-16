/**
 * CustomerInvoicesPage
 * GET /api/customer/portal/invoices/       → list
 * GET /api/customer/portal/invoices/{id}/  → detail
 *
 * CustomerInvoiceSerializer fields:
 *   id, invoice_number, order, order_number,
 *   subtotal, tax_amount, total_amount,
 *   status, issued_at, pdf_path, created_at
 */
import React, { useEffect, useState } from 'react';
import { FileText, ChevronRight, X, Download, Hash, Calendar, DollarSign } from 'lucide-react';
import customerApi from '../../services/customerApi';
import toast from 'react-hot-toast';

const INVOICE_STATUS_STYLES = {
  Paid:     'bg-success/10 text-success border-success/20',
  Unpaid:   'bg-warning/10 text-warning border-warning/20',
  Overdue:  'bg-danger/10 text-danger border-danger/20',
  Draft:    'bg-gray-100 text-gray-600 border-gray-200',
  Void:     'bg-gray-100 text-gray-400 border-gray-200',
};

const InvoiceDetailModal = ({ invoice, onClose }) => {
  if (!invoice) return null;
  const statusCls = INVOICE_STATUS_STYLES[invoice.status] || 'bg-gray-100 text-gray-600 border-gray-200';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border rounded-2xl shadow-glass w-full max-w-lg animate-in slide-in-from-bottom-4 duration-300">
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="font-bold text-text-primary text-lg">{invoice.invoice_number}</h2>
            <p className="text-xs text-text-secondary">Invoice Detail</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusCls}`}>{invoice.status}</span>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-background transition-colors"><X size={18} /></button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-text-secondary text-xs mb-1">Invoice Number</p>
              <p className="font-semibold text-text-primary font-mono">{invoice.invoice_number}</p>
            </div>
            <div>
              <p className="text-text-secondary text-xs mb-1">Order Number</p>
              <p className="font-semibold text-text-primary font-mono">{invoice.order_number}</p>
            </div>
            <div>
              <p className="text-text-secondary text-xs mb-1">Issued At</p>
              <p className="font-semibold text-text-primary">
                {invoice.issued_at ? new Date(invoice.issued_at).toLocaleDateString() : '—'}
              </p>
            </div>
            <div>
              <p className="text-text-secondary text-xs mb-1">Created</p>
              <p className="font-semibold text-text-primary">{new Date(invoice.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="bg-background rounded-xl border border-border p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Subtotal</span>
              <span className="font-semibold text-text-primary">₹{Number(invoice.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Tax</span>
              <span className="font-semibold text-text-primary">₹{Number(invoice.tax_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm border-t border-border pt-2 mt-2">
              <span className="font-bold text-text-primary">Total</span>
              <span className="font-bold text-primary text-lg">₹{Number(invoice.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {invoice.pdf_path && (
            <a
              href={invoice.pdf_path}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-5 py-3
                bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition-colors
                shadow-lg shadow-primary/20"
            >
              <Download size={16} />
              Download PDF
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const CustomerInvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [fetchingId, setFID]    = useState(null);

  useEffect(() => {
    customerApi.getInvoices()
      .then(data => setInvoices(Array.isArray(data) ? data : data.results ?? []))
      .catch(() => toast.error('Failed to load invoices'))
      .finally(() => setLoading(false));
  }, []);

  const handleView = async (id) => {
    setFID(id);
    try {
      const detail = await customerApi.getInvoice(id);
      setSelected(detail);
    } catch {
      toast.error('Failed to load invoice');
    } finally {
      setFID(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <FileText size={22} />
          Invoices
        </h1>
        <p className="text-text-secondary mt-1">View and download your invoices.</p>
      </div>

      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-background rounded-xl animate-pulse" />)}
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-20 text-text-secondary">
            <FileText size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No invoices yet</p>
            <p className="text-sm mt-1">Invoices will appear here once orders are processed.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Invoice #</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Order #</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Date</th>
                  <th className="text-right px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Total</th>
                  <th className="text-left px-6 py-3.5 text-text-secondary font-semibold text-xs uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3.5" />
                </tr>
              </thead>
              <tbody>
                {invoices.map(inv => {
                  const statusCls = INVOICE_STATUS_STYLES[inv.status] || 'bg-gray-100 text-gray-600 border-gray-200';
                  return (
                    <tr key={inv.id} className="border-b border-border last:border-0 hover:bg-background/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-semibold text-text-primary font-mono text-xs">{inv.invoice_number}</span>
                      </td>
                      <td className="px-6 py-4 text-text-secondary font-mono text-xs">{inv.order_number}</td>
                      <td className="px-6 py-4 text-text-secondary">
                        {inv.issued_at ? new Date(inv.issued_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-text-primary">
                        ₹{Number(inv.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusCls}`}>{inv.status}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleView(inv.id)}
                          disabled={fetchingId === inv.id}
                          className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline disabled:opacity-50 disabled:pointer-events-none"
                        >
                          View <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && <InvoiceDetailModal invoice={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default CustomerInvoicesPage;
