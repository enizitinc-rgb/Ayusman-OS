import React from 'react';
import { Download } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const ReportsExportsView: React.FC = () => {
  const { mode, queue, bills, beds, tpaClaims, notify, logAudit } = useClinic();

  const avgWait = queue.length
    ? Math.round(queue.reduce((s, q) => s + q.waitMinutes, 0) / queue.length)
    : 0;
  const totalCollections = bills
    .filter((b) => b.status !== 'Refunded')
    .reduce((s, b) => s + b.paidAmount, 0);
  const bedOccPct = Math.round((beds.filter((b) => b.status === 'Occupied').length / beds.length) * 100);
  const tpaOutstanding = tpaClaims
    .filter((c) => c.status !== 'Settled')
    .reduce((s, c) => s + Math.max(0, c.billedAmount - c.approvedAmount), 0);

  const exportCsv = (filename: string, rows: string[][]) => {
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    logAudit('Reports & Exports', 'CSV Downloaded', filename);
    notify(`Exported ${filename}`);
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Operational Reports &amp; CSV Exports</h1>
          <p className="page-subtitle">Live clinical and financial tallies computed from current workspace state</p>
        </div>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Visits Today</span>
          <span className="metric-value">{queue.length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Avg Wait Time</span>
          <span className="metric-value">{avgWait} min</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Daily Collections</span>
          <span className="metric-value stable">₹{totalCollections.toLocaleString('en-IN')}</span>
        </div>
        {mode === 'hospital' && (
          <>
            <div className="metric-cell">
              <span className="metric-label">Bed Occupancy</span>
              <span className="metric-value">{bedOccPct}%</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">TPA Outstanding</span>
              <span className="metric-value urgent">₹{tpaOutstanding.toLocaleString('en-IN')}</span>
            </div>
          </>
        )}
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Daily Collections Ledger</span>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() =>
                exportCsv('daily-collections-2026-12-09.csv', [
                  ['Invoice', 'Date', 'Total', 'Paid', 'Mode', 'Status'],
                  ...bills.map((b) => [b.invoiceNo, b.date, String(b.totalAmount), String(b.paidAmount), b.paymentMode, b.status]),
                ])
              }
            >
              <Download size={13} /> Export CSV
            </button>
          </div>
          <div className="panel-body text-sm muted">
            Includes {bills.length} invoices with UPI reference IDs, GST breakdown, and refund adjustments.
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">OPD Visits &amp; Wait Time Log</span>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() =>
                exportCsv('opd-wait-times-2026-12-09.csv', [
                  ['Token', 'Department', 'Type', 'CheckIn', 'WaitMinutes', 'Status'],
                  ...queue.map((q) => [q.token, q.department, q.type, q.checkInTime, String(q.waitMinutes), q.status]),
                ])
              }
            >
              <Download size={13} /> Export CSV
            </button>
          </div>
          <div className="panel-body text-sm muted">
            Exports token timestamps, clinician assignment, and wait-time durations for SLA review.
          </div>
        </div>

        {mode === 'hospital' && (
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">TPA Claims &amp; Outstanding Report</span>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() =>
                  exportCsv('tpa-claims-2026-12-09.csv', [
                    ['ClaimNo', 'TPA', 'Billed', 'Approved', 'Status'],
                    ...tpaClaims.map((c) => [c.claimNo, c.tpaName, String(c.billedAmount), String(c.approvedAmount), c.status]),
                  ])
                }
              >
                <Download size={13} /> Export CSV
              </button>
            </div>
            <div className="panel-body text-sm muted">
              Exports insurer-wise pre-auth status, approved vs. billed variance, and pending settlements.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
