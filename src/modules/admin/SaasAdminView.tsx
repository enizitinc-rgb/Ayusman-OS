import React from 'react';
import { Plus } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const SaasAdminView: React.FC = () => {
  const { tenants, toggleTenantModule, topUpTenantWallet } = useClinic();

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">SaaS Administration (Super-Admin)</h1>
          <p className="page-subtitle">
            Onboarded healthcare organizations · Toggling Pharmacy or Operating Theatre on the active tenant updates the sidebar immediately
          </p>
        </div>
      </div>

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="SaaS Tenant Directory">
        <table className="data-table">
          <thead>
            <tr>
              <th>Organization</th>
              <th>Mode &amp; Tier</th>
              <th>Monthly Plan (₹)</th>
              <th>Optional Modules</th>
              <th>SMS / WhatsApp Wallet</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((t) => (
              <tr key={t.id}>
                <th>
                  <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                    <span className="fw-600">{t.name}</span>
                    {t.isCurrent && <span className="badge badge-accent">Current</span>}
                  </div>
                  <div className="text-xs muted">{t.city}</div>
                </th>
                <td>
                  <div className="fw-600 text-sm">{t.tier}</div>
                  <div className="text-xs mono muted">Mode: {t.mode.toUpperCase()}</div>
                </td>
                <td className="mono fw-600">₹{t.monthlyPrice.toLocaleString('en-IN')}/mo</td>
                <td>
                  <div className="row" style={{ gap: 10 }}>
                    {(
                      [
                        ['pharmacy', 'Pharmacy'],
                        ['operatingTheatre', 'Operating Theatre'],
                        ['abdm', 'ABDM'],
                      ] as const
                    ).map(([modKey, label]) => (
                      <label key={modKey} className="row text-xs" style={{ cursor: 'pointer', gap: 4 }}>
                        <input
                          type="checkbox"
                          checked={t.modules[modKey]}
                          onChange={() => toggleTenantModule(t.id, modKey)}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </td>
                <td>
                  <div className="row" style={{ flexWrap: 'nowrap' }}>
                    <span className="mono fw-600">₹{t.smsWalletBalance.toLocaleString('en-IN')}</span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => topUpTenantWallet(t.id, 2500)}
                    >
                      <Plus size={12} /> ₹2,500
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
