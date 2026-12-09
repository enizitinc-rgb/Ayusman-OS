import React from 'react';
import { RefreshCw, Server } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const LabImagingConnectionsView: React.FC = () => {
  const { lisFeeds, retryLisFeed } = useClinic();

  return (
    <div className="stack">
      <PageHeader
        title="Lab & Imaging Connections (LIS / PACS)"
        subtitle="HL7 v2.5, ASTM E1394, and DICOM gateway status with retry queue for failed messages"
      />

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="LIS and PACS Interfaces">
        <table className="data-table">
          <thead>
            <tr>
              <th>Connected System</th>
              <th>Protocol</th>
              <th>Link Status</th>
              <th>Last Synced</th>
              <th>Failed Queue</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {lisFeeds.map((f) => (
              <tr key={f.id}>
                <th>
                  <span className="row" style={{ flexWrap: 'nowrap' }}>
                    <Server size={14} style={{ color: 'var(--color-accent)' }} />
                    <span className="fw-600">{f.system}</span>
                  </span>
                </th>
                <td className="mono text-xs">{f.protocol}</td>
                <td>
                  <StatusBadge
                    tone={f.status === 'Connected' ? 'stable' : 'critical'}
                    live={f.status === 'Connected'}
                  >
                    {f.status}
                  </StatusBadge>
                </td>
                <td className="mono">{f.lastSync}</td>
                <td className="mono fw-600">{f.failedMessages}</td>
                <td>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => retryLisFeed(f.id)}>
                    <RefreshCw size={12} />
                    {f.failedMessages > 0 ? 'Retry Failed' : 'Test Sync'}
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
