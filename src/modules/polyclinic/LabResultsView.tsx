import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FlaskConical } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { LabOrder } from '../../types/clinical';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const LabResultsView: React.FC = () => {
  const { labs, patients, orderLabTest, updateLabOrder, openPatientChart } = useClinic();
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [testName, setTestName] = useState('HbA1c + Fasting Blood Sugar');
  const [category, setCategory] = useState<LabOrder['category']>('Biochemistry');
  const [resultDraft, setResultDraft] = useState<Record<string, string>>({});

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim()) return;
    orderLabTest({ patientId, testName: testName.trim(), category, source: 'OPD' });
    setTestName('');
  };

  return (
    <div className="stack">
      <PageHeader
        title="Tests & Results"
        subtitle="Sample collection, result entry, and abnormal value review alerts"
      />

      <form className="panel" onSubmit={handleOrder}>
        <div className="panel-body row">
          <select className="select" style={{ maxWidth: 220 }} value={patientId} onChange={(e) => setPatientId(e.target.value)}>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.uhid})
              </option>
            ))}
          </select>
          <input
            className="input"
            style={{ flex: 1, minWidth: 180 }}
            placeholder="Test name (e.g. Lipid Profile, Dengue NS1)"
            value={testName}
            onChange={(e) => setTestName(e.target.value)}
          />
          <select
            className="select"
            style={{ maxWidth: 160 }}
            value={category}
            onChange={(e) => setCategory(e.target.value as LabOrder['category'])}
          >
            <option value="Biochemistry">Biochemistry</option>
            <option value="Pathology">Pathology</option>
            <option value="Radiology">Radiology</option>
            <option value="Microbiology">Microbiology</option>
          </select>
          <button type="submit" className="btn btn-primary">
            <FlaskConical size={14} />
            Order Test
          </button>
        </div>
      </form>

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Lab Orders Queue">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient / Test</th>
              <th>Source / Ordered</th>
              <th>Status</th>
              <th>Result Value</th>
              <th>Review Flag</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {labs.map((lab) => {
              const pat = patients.find((p) => p.id === lab.patientId);
              return (
                <tr key={lab.id}>
                  <th>
                    <button
                      type="button"
                      onClick={() => pat && openPatientChart(pat.id, 'reports')}
                      style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', textAlign: 'left' }}
                    >
                      <div className="fw-600">{lab.testName}</div>
                      <div className="text-xs muted">{pat?.name} · {lab.category}</div>
                    </button>
                  </th>
                  <td>
                    <span className="badge">{lab.source}</span>
                    <div className="text-xs mono muted" style={{ marginTop: 2 }}>{lab.orderedAt} · {lab.orderedBy}</div>
                  </td>
                  <td>
                    <StatusBadge
                      tone={
                        lab.status === 'Completed'
                          ? 'stable'
                          : lab.status === 'Sample Collected'
                          ? 'info'
                          : 'neutral'
                      }
                    >
                      {lab.status}
                    </StatusBadge>
                  </td>
                  <td>
                    {lab.status === 'Completed' ? (
                      <div>
                        <div className="mono fw-600 text-sm">{lab.resultValue}</div>
                        {lab.referenceRange && <div className="text-xs muted">Ref: {lab.referenceRange}</div>}
                      </div>
                    ) : lab.status === 'Sample Collected' ? (
                      <div className="row" style={{ flexWrap: 'nowrap' }}>
                        <input
                          className="input mono"
                          style={{ width: 150, height: 28 }}
                          placeholder="Enter value"
                          value={resultDraft[lab.id] ?? ''}
                          onChange={(e) => setResultDraft((prev) => ({ ...prev, [lab.id]: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            updateLabOrder(lab.id, {
                              status: 'Completed',
                              resultValue: resultDraft[lab.id] || 'Within Normal Limits',
                              abnormal: (resultDraft[lab.id] || '').toLowerCase().includes('high') || (resultDraft[lab.id] || '').includes('5.'),
                            })
                          }
                        >
                          Publish
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs muted">Awaiting sample</span>
                    )}
                  </td>
                  <td>
                    {lab.abnormal && !lab.reviewedByDoctor ? (
                      <span className="badge badge-urgent">
                        <AlertTriangle size={11} /> Needs Doctor Review
                      </span>
                    ) : lab.reviewedByDoctor ? (
                      <span className="badge badge-stable">
                        <CheckCircle2 size={11} /> Reviewed
                      </span>
                    ) : (
                      <span className="text-xs muted">—</span>
                    )}
                  </td>
                  <td>
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      {lab.status === 'Ordered' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => updateLabOrder(lab.id, { status: 'Sample Collected' })}
                        >
                          Sample Collected
                        </button>
                      )}
                      {lab.status === 'Completed' && !lab.abnormal && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => updateLabOrder(lab.id, { abnormal: true, reviewedByDoctor: false })}
                        >
                          Flag Abnormal
                        </button>
                      )}
                      {lab.abnormal && !lab.reviewedByDoctor && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => updateLabOrder(lab.id, { reviewedByDoctor: true })}
                        >
                          Mark Reviewed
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
    </div>
  );
};
