import React from 'react';
import { QrCode } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const AbdmSettingsView: React.FC = () => {
  const { branches, activeBranchId, toggleBranchAbdm } = useClinic();
  const activeBranch = branches.find((b) => b.id === activeBranchId) ?? branches[0];

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">ABDM Registration &amp; Scan-Share Settings</h1>
          <p className="page-subtitle">Health Facility Registry (HFR), HPR clinician linkage, and reception desk ABHA QR</p>
        </div>
      </div>

      <div className="split-layout">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Branch ABDM Gateways</span>
          </div>
          <div className="table-wrapper" style={{ border: 0, borderRadius: 0 }} tabIndex={0} role="region" aria-label="ABDM Branches">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>HFR Facility ID</th>
                  <th>Scan &amp; Share</th>
                  <th>Toggle</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((b) => (
                  <tr key={b.id}>
                    <th className="fw-600">{b.name}</th>
                    <td className="mono">{b.hfrId}</td>
                    <td>
                      <span className={`badge ${b.abdmScanShareEnabled ? 'badge-stable' : ''}`}>
                        {b.abdmScanShareEnabled ? 'Active' : 'Off'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn btn-sm" onClick={() => toggleBranchAbdm(b.id)}>
                        {b.abdmScanShareEnabled ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Reception Desk QR Preview</span>
            <span className="badge badge-accent mono">{activeBranch.hfrId}</span>
          </div>
          <div className="panel-body stack" style={{ alignItems: 'center', textAlign: 'center' }}>
            <div
              style={{
                width: 156,
                height: 156,
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-md)',
                display: 'grid',
                placeItems: 'center',
                background: 'var(--color-surface-subtle)',
              }}
            >
              <QrCode size={112} strokeWidth={1.4} />
            </div>
            <div>
              <div className="fw-600">{activeBranch.name} · OPD Counter 1</div>
              <div className="text-xs muted">
                Patients scan with ABHA / Aarogya Setu app to share demographics directly into Registration.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
