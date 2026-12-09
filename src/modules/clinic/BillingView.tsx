import React, { useState } from 'react';
import { Plus, Printer, Receipt, RotateCcw } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { Bill, BillLineItem } from '../../types/clinical';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const BillingView: React.FC = () => {
  const { mode, bills, patients, doctors, createBill, settleBill, refundBill } = useClinic();

  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? '');
  const [items, setItems] = useState<BillLineItem[]>([
    { id: 'li-1', category: 'Consultation', description: 'OPD Consultation', amount: 650, gstPct: 0 },
  ]);
  const [paymentMode, setPaymentMode] = useState<Bill['paymentMode']>('UPI');
  const [upiRef, setUpiRef] = useState('UTR434409210884');
  const [paidNow, setPaidNow] = useState('650');
  const [receiptBillId, setReceiptBillId] = useState<string | null>(null);

  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const gstTotal = Math.round(items.reduce((s, i) => s + (i.amount * i.gstPct) / 100, 0));
  const grandTotal = subtotal + gstTotal;

  const totalCollected = bills.filter((b) => b.status !== 'Refunded').reduce((s, b) => s + b.paidAmount, 0);
  const totalDue = bills.filter((b) => b.status !== 'Refunded').reduce((s, b) => s + (b.totalAmount - b.paidAmount), 0);

  const addQuickItem = (category: BillLineItem['category'], description: string, amount: number, gstPct: number) => {
    const next = [...items, { id: `li-${Date.now()}`, category, description, amount, gstPct }];
    setItems(next);
    const nextTotal = Math.round(next.reduce((s, i) => s + i.amount * (1 + i.gstPct / 100), 0));
    setPaidNow(String(nextTotal));
  };

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createBill({
      patientId,
      doctorId,
      items,
      paidAmount: Math.min(grandTotal, Number(paidNow) || 0),
      paymentMode,
      upiRef: paymentMode === 'UPI' ? upiRef : undefined,
    });
    setReceiptBillId(created.id);
  };

  const receiptBill = bills.find((b) => b.id === receiptBillId);
  const receiptPatient = receiptBill ? patients.find((p) => p.id === receiptBill.patientId) : undefined;

  return (
    <div className="stack">
      <PageHeader
        title={mode === 'clinic' ? 'OPD Billing & Receipts' : 'Consolidated Billing'}
        subtitle={
          mode === 'clinic'
            ? 'Generate OPD bills, collect Cash/UPI payments, manage partial balances & refunds'
            : 'Unified invoice combining consultations, procedures, lab tests, and pharmacy items with GST'
        }
      />

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Collected Today</span>
          <span className="metric-value stable">₹{totalCollected.toLocaleString('en-IN')}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Pending Balance</span>
          <span className="metric-value urgent">₹{totalDue.toLocaleString('en-IN')}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Invoices Issued</span>
          <span className="metric-value">{bills.length}</span>
        </div>
      </div>

      <div className="split-layout">
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Invoices Ledger">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice / Patient</th>
                <th>Line Items</th>
                <th>Total (₹)</th>
                <th>Paid (₹)</th>
                <th>Mode / Ref</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => {
                const pat = patients.find((p) => p.id === b.patientId);
                const balance = b.totalAmount - b.paidAmount;
                return (
                  <tr key={b.id}>
                    <th>
                      <div className="mono fw-600">{b.invoiceNo}</div>
                      <div className="text-xs muted">{pat?.name}</div>
                    </th>
                    <td>
                      <div className="text-xs">{b.items.map((i) => i.category).join(' + ')}</div>
                    </td>
                    <td className="mono fw-600">₹{b.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="mono">₹{b.paidAmount.toLocaleString('en-IN')}</td>
                    <td>
                      <div className="text-xs fw-600">{b.paymentMode}</div>
                      {b.upiRef && <div className="text-xs mono muted">{b.upiRef}</div>}
                    </td>
                    <td>
                      <StatusBadge
                        tone={
                          b.status === 'Paid'
                            ? 'stable'
                            : b.status === 'Partial'
                            ? 'urgent'
                            : b.status === 'Refunded'
                            ? 'critical'
                            : 'neutral'
                        }
                      >
                        {b.status}
                      </StatusBadge>
                    </td>
                    <td>
                      <div className="row" style={{ flexWrap: 'nowrap' }}>
                        {balance > 0 && b.status !== 'Refunded' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => settleBill(b.id, balance, 'UPI', `UTR${Date.now().toString().slice(-8)}`)}
                          >
                            Settle ₹{balance}
                          </button>
                        )}
                        <button type="button" className="btn btn-sm" onClick={() => setReceiptBillId(b.id)}>
                          <Printer size={12} />
                          Receipt
                        </button>
                        {b.status !== 'Refunded' && b.paidAmount > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => refundBill(b.id)}
                            aria-label="Issue refund"
                          >
                            <RotateCcw size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form className="panel" onSubmit={handleCreateBill}>
          <div className="panel-header">
            <span className="panel-title">New Invoice</span>
            <span className="mono fw-600">₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="panel-body stack">
            <div className="grid-2">
              <div className="field">
                <label className="field-label">Patient</label>
                <select className="select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Clinician</label>
                <select className="select" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => addQuickItem('Procedure', '12-Lead ECG / Dressing', 450, 0)}
              >
                <Plus size={12} /> Procedure
              </button>
              {mode !== 'clinic' && (
                <>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => addQuickItem('Lab', 'CBC + Metabolic Panel', 850, 0)}
                  >
                    <Plus size={12} /> Lab Panel
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => addQuickItem('Pharmacy', 'Dispensed Medicines (12% GST)', 500, 12)}
                  >
                    <Plus size={12} /> Pharmacy
                  </button>
                </>
              )}
            </div>

            <div className="stack-sm">
              {items.map((it) => (
                <div key={it.id} className="row-between text-sm" style={{ padding: '4px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <span>
                    <span className="badge" style={{ marginRight: 6 }}>
                      {it.category}
                    </span>
                    {it.description}
                  </span>
                  <span className="mono">
                    ₹{it.amount} {it.gstPct > 0 ? `(+${it.gstPct}% GST)` : ''}
                  </span>
                </div>
              ))}
              <div className="row-between text-xs muted">
                <span>Subtotal ₹{subtotal} · GST ₹{gstTotal}</span>
                <strong className="mono" style={{ color: 'var(--color-ink)' }}>
                  Net ₹{grandTotal}
                </strong>
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">Payment Mode</label>
                <select
                  className="select"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as Bill['paymentMode'])}
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Split">Split (Cash + UPI)</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Amount Collected (₹)</label>
                <input
                  className="input mono"
                  type="number"
                  min={0}
                  max={grandTotal}
                  value={paidNow}
                  onChange={(e) => setPaidNow(e.target.value)}
                />
              </div>
            </div>

            {paymentMode === 'UPI' && (
              <div className="field">
                <label className="field-label">UPI Reference / UTR</label>
                <input className="input mono" value={upiRef} onChange={(e) => setUpiRef(e.target.value)} />
              </div>
            )}

            <button type="submit" className="btn btn-primary">
              <Receipt size={14} />
              Issue Invoice &amp; Receipt
            </button>
          </div>
        </form>
      </div>

      <ModalDialog
        open={Boolean(receiptBill)}
        onClose={() => setReceiptBillId(null)}
        title="Payment Receipt"
        subtitle={receiptBill ? `${receiptBill.invoiceNo} · ${receiptBill.date}` : undefined}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setReceiptBillId(null)}>
              Close
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={14} />
              Print Receipt
            </button>
          </>
        }
      >
        {receiptBill && (
          <div className="stack">
            <div className="row-between text-sm">
              <div>
                <strong>{receiptPatient?.name}</strong> ({receiptPatient?.uhid})
              </div>
              <span className="badge badge-stable">{receiptBill.status}</span>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>GST</th>
                    <th>Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {receiptBill.items.map((it) => (
                    <tr key={it.id}>
                      <th>{it.category}</th>
                      <td>{it.description}</td>
                      <td className="mono">{it.gstPct}%</td>
                      <td className="mono">₹{it.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row-between text-sm fw-600">
              <span>Mode: {receiptBill.paymentMode} {receiptBill.upiRef ? `(${receiptBill.upiRef})` : ''}</span>
              <span className="mono">
                Paid ₹{receiptBill.paidAmount} / ₹{receiptBill.totalAmount}
              </span>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
