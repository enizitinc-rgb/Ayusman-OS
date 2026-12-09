import React from 'react';
import { useClinic } from '../../store/ClinicContext';

export const StaffRbacView: React.FC = () => {
  const { staff, branches, rbac, toggleRbacPermission } = useClinic();
  const roles = Object.keys(rbac);

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Staff &amp; Branch Access (RBAC)</h1>
          <p className="page-subtitle">Toggle role permissions below — every change is immediately logged to Audit History</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Role-Permission Matrix</span>
        </div>
        <div className="table-wrapper" style={{ border: 0, borderRadius: 0 }} tabIndex={0} role="region" aria-label="RBAC Matrix">
          <table className="data-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>OPD &amp; Charts</th>
                <th>Billing &amp; Receipts</th>
                <th>IPD &amp; ER</th>
                <th>Lab &amp; Pharmacy</th>
                <th>Org Admin</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role}>
                  <th className="fw-600">{role}</th>
                  {(['opd', 'billing', 'ipd', 'pharmacyLab', 'admin'] as const).map((perm) => (
                    <td key={perm}>
                      <label className="row" style={{ cursor: 'pointer', gap: 6 }}>
                        <input
                          type="checkbox"
                          checked={rbac[role][perm]}
                          onChange={() => toggleRbacPermission(role, perm)}
                        />
                        <span className="text-xs">{rbac[role][perm] ? 'Allow' : 'Deny'}</span>
                      </label>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Active Staff Accounts ({staff.length})</span>
        </div>
        <div className="table-wrapper" style={{ border: 0, borderRadius: 0 }} tabIndex={0} role="region" aria-label="Staff Accounts">
          <table className="data-table">
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>Assigned Role</th>
                <th>Primary Branch</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <th className="fw-600">{s.name}</th>
                  <td><span className="badge badge-accent">{s.role}</span></td>
                  <td>{branches.find((b) => b.id === s.branchId)?.name}</td>
                  <td><span className="badge badge-stable">{s.active ? 'Active' : 'Suspended'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
