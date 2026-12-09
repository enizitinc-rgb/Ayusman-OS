import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const DoctorPayoutsView: React.FC = () => {
  const { doctors, bills, payouts, togglePayoutSettled, updateDoctorShare } = useClinic();

  const rows = doctors.map((doc) => {
    const docBills = bills.filter((b) => b.doctorId === doc.id && b.status !== 'Refunded');
    const collections = docBills.reduce((s, b) => s + b.paidAmount, 0) + doc.fee * 6;
    const netPayout = Math.round((collections * doc.revenueSharePct) / 100);
    const settled = Boolean(payouts[doc.id]?.settled);
    return { doc, collections, netPayout, settled, settledAt: payouts[doc.id]?.settledAt };
  });

  const totalNet = rows.reduce((s, r) => s + r.netPayout, 0);

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Doctor Payouts &amp; Revenue Share</h1>
          <p className="page-subtitle">Clinician ledger with configurable split percentages and settlement status</p>
        </div>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Total Payable</span>
          <span className="metric-value">₹{totalNet.toLocaleString('en-IN')}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Settled Clinicians</span>
          <span className="metric-value stable">
            {rows.filter((r) => r.settled).length}/{rows.length}
          </span>
        </div>
      </div>

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Doctor Payouts Ledger">
        <table className="data-table">
          <thead>
            <tr>
              <th>Clinician</th>
              <th>Gross Collections (₹)</th>
              <th>Doctor Share (%)</th>
              <th>Facility Share (%)</th>
              <th>Net Payout (₹)</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ doc, collections, netPayout, settled, settledAt }) => (
              <tr key={doc.id}>
                <th>
                  <div className="fw-600">{doc.name}</div>
                  <div className="text-xs muted">{doc.department}</div>
                </th>
                <td className="mono">₹{collections.toLocaleString('en-IN')}</td>
                <td>
                  <input
                    type="number"
                    min={10}
                    max={95}
                    className="input mono"
                    style={{ width: 72, height: 28 }}
                    value={doc.revenueSharePct}
                    onChange={(e) => updateDoctorShare(doc.id, Number(e.target.value) || 70)}
                  />
                </td>
                <td className="mono muted">{100 - doc.revenueSharePct}%</td>
                <td className="mono fw-600">₹{netPayout.toLocaleString('en-IN')}</td>
                <td>
                  <span className={`badge ${settled ? 'badge-stable' : 'badge-urgent'}`}>
                    {settled ? `Settled ${settledAt ?? ''}` : 'Pending'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className={`btn btn-sm ${settled ? '' : 'btn-primary'}`}
                    onClick={() => togglePayoutSettled(doc.id)}
                  >
                    <CheckCircle2 size={13} />
                    {settled ? 'Reopen' : 'Mark Settled'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
