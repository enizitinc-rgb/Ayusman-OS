import React from 'react';
import { AlertTriangle, CheckCircle2, Pill } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const PharmacyView: React.FC = () => {
  const { prescriptions, patients, pharmacy, dispensePrescription } = useClinic();
  const signedRxs = prescriptions.filter((r) => r.signed);
  const nearExpiryCount = pharmacy.filter((p) => p.daysToExpiry < 30).length;

  return (
    <div className="stack">
      <PageHeader
        title="Pharmacy"
        subtitle="Pulls signed prescriptions automatically · Tracks batch numbers & near-expiry alerts (< 30 days)"
      />

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Pending Dispense</span>
          <span className="metric-value urgent">{signedRxs.filter((r) => !r.dispensed).length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Near Expiry (&lt;30d)</span>
          <span className="metric-value critical">{nearExpiryCount}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Active SKUs</span>
          <span className="metric-value">{pharmacy.length}</span>
        </div>
      </div>

      <div className="split-layout">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Dispensing Queue (Signed Rx)</span>
          </div>
          <div className="panel-body stack-sm">
            {signedRxs.map((rx) => {
              const pat = patients.find((p) => p.id === rx.patientId);
              return (
                <div
                  key={rx.id}
                  className="sub-surface"
                  style={{ opacity: rx.dispensed ? 0.78 : 1 }}
                >
                  <div className="row-between">
                    <div>
                      <div className="fw-600 text-sm">{pat?.name}</div>
                      <div className="text-xs muted">
                        {rx.doctorName} · <span className="mono">{rx.signedAt}</span>
                      </div>
                    </div>
                    {rx.dispensed ? (
                      <span className="badge badge-stable">
                        <CheckCircle2 size={11} /> Dispensed &amp; Billed
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => dispensePrescription(rx.id)}
                      >
                        <Pill size={13} />
                        Dispense &amp; Bill
                      </button>
                    )}
                  </div>
                  <div className="stack-sm" style={{ marginTop: 8 }}>
                    {rx.medications.map((m) => (
                      <div key={m.id} className="row-between text-xs">
                        <span>{m.drug}</span>
                        <span className="mono muted">
                          {m.frequency} · {m.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Batch Inventory &amp; Expiry Watch</span>
          </div>
          <div className="table-wrapper" style={{ border: 0, borderRadius: 0 }} tabIndex={0} role="region" aria-label="Pharmacy Stock">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch</th>
                  <th>Stock</th>
                  <th>MRP (₹)</th>
                  <th>Expiry</th>
                </tr>
              </thead>
              <tbody>
                {pharmacy.map((item) => (
                  <tr key={item.id}>
                    <th className="fw-600 text-sm">{item.name}</th>
                    <td className="mono text-xs">{item.batchNo}</td>
                    <td className="mono">{item.stock}</td>
                    <td className="mono">₹{item.unitPrice}</td>
                    <td>
                      {item.daysToExpiry < 30 ? (
                        <StatusBadge tone="warning">
                          {item.daysToExpiry}d ({item.expiryDate})
                        </StatusBadge>
                      ) : (
                        <span className="mono text-xs">{item.expiryDate}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
