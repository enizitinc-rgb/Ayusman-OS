import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { TpaClaim } from '../../types/clinical';

const PIPELINE: TpaClaim['status'][] = ['Pre-Auth Submitted', 'Query Raised', 'Approved', 'Settled'];

export const TpaClaimsView: React.FC = () => {
  const { tpaClaims, patients, updateTpaClaim } = useClinic();

  const totalBilled = tpaClaims.reduce((s, c) => s + c.billedAmount, 0);
  const totalApproved = tpaClaims.reduce((s, c) => s + c.approvedAmount, 0);
  const outstanding = tpaClaims
    .filter((c) => c.status !== 'Settled')
    .reduce((s, c) => s + Math.max(0, c.billedAmount - c.approvedAmount), 0);

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Insurance &amp; TPA Claims Pipeline</h1>
          <p className="page-subtitle">Star Health, HDFC ERGO, Medi Assist · Document checklist, pre-auth &amp; insurer balance</p>
        </div>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Total Billed</span>
          <span className="metric-value">₹{totalBilled.toLocaleString('en-IN')}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Approved</span>
          <span className="metric-value stable">₹{totalApproved.toLocaleString('en-IN')}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Insurer Balance</span>
          <span className="metric-value urgent">₹{outstanding.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="stack">
        {tpaClaims.map((claim) => {
          const pat = patients.find((p) => p.id === claim.patientId);
          const balance = Math.max(0, claim.billedAmount - claim.approvedAmount);
          return (
            <div key={claim.id} className="panel">
              <div className="panel-header">
                <div className="row">
                  <ShieldCheck size={15} style={{ color: 'var(--color-accent)' }} />
                  <span className="mono fw-600">{claim.claimNo}</span>
                  <span className="fw-600">{claim.tpaName}</span>
                  <span className="text-sm muted">· {pat?.name}</span>
                </div>
                <select
                  className="select"
                  style={{ width: 'auto', height: 28 }}
                  value={claim.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as TpaClaim['status'];
                    updateTpaClaim(claim.id, {
                      status: nextStatus,
                      approvedAmount:
                        nextStatus === 'Approved' || nextStatus === 'Settled'
                          ? claim.approvedAmount || Math.round(claim.billedAmount * 0.85)
                          : claim.approvedAmount,
                    });
                  }}
                >
                  {PIPELINE.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="panel-body grid-2">
                <div className="stack-sm">
                  <div className="text-xs muted">
                    Policy: <span className="mono">{claim.policyNo}</span> · Updated{' '}
                    <span className="mono">{claim.updatedAt}</span>
                  </div>
                  <div className="row text-sm">
                    <span>
                      Billed: <strong className="mono">₹{claim.billedAmount.toLocaleString('en-IN')}</strong>
                    </span>
                    <span>
                      Approved: <strong className="mono">₹{claim.approvedAmount.toLocaleString('en-IN')}</strong>
                    </span>
                    <span>
                      Diff: <strong className="mono">₹{balance.toLocaleString('en-IN')}</strong>
                    </span>
                  </div>
                </div>
                <div className="stack-sm">
                  <div className="text-xs fw-600 muted">REQUIRED DOCUMENTS CHECKLIST</div>
                  <div className="row">
                    {(
                      [
                        ['policyCard', 'Policy Card'],
                        ['govId', 'Govt ID'],
                        ['clinicalNotes', 'Clinical Notes'],
                        ['itemizedBill', 'Itemized Bill'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="row text-xs" style={{ cursor: 'pointer', gap: 4 }}>
                        <input
                          type="checkbox"
                          checked={claim.docs[key]}
                          onChange={() =>
                            updateTpaClaim(claim.id, {
                              docs: { ...claim.docs, [key]: !claim.docs[key] },
                            })
                          }
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
