import React, { useState } from 'react';
import { useClinic } from '../../store/ClinicContext';

export const AuditHistoryView: React.FC = () => {
  const { auditLog } = useClinic();
  const [query, setQuery] = useState('');

  const filtered = query.trim()
    ? auditLog.filter(
        (a) =>
          a.entity.toLowerCase().includes(query.toLowerCase()) ||
          a.action.toLowerCase().includes(query.toLowerCase()) ||
          a.user.toLowerCase().includes(query.toLowerCase()) ||
          a.diff.toLowerCase().includes(query.toLowerCase())
      )
    : auditLog;

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Immutable Audit History</h1>
          <p className="page-subtitle">Chronological ledger of clinical, billing, and RBAC mutations during this session</p>
        </div>
        <input
          type="search"
          className="input"
          style={{ maxWidth: 260 }}
          placeholder="Filter by user, entity, action..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Audit History Log">
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User &amp; Role</th>
              <th>Entity</th>
              <th>Action</th>
              <th>Before → After Diff</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry) => (
              <tr key={entry.id}>
                <th className="mono text-xs">{entry.timestamp}</th>
                <td>
                  <div className="fw-600 text-sm">{entry.user}</div>
                  <div className="text-xs muted">{entry.role}</div>
                </td>
                <td className="mono text-xs fw-600">{entry.entity}</td>
                <td><span className="badge">{entry.action}</span></td>
                <td className="text-sm">{entry.diff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
