import React, { useState } from 'react';
import { ArrowRight, Send, UserPlus } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const SharedReceptionView: React.FC = () => {
  const {
    patients,
    doctors,
    queue,
    referrals,
    addWalkIn,
    updateReferralStatus,
    setRegistrationOpen,
    openPatientChart,
  } = useClinic();

  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');

  return (
    <div className="stack">
      <PageHeader
        title="Shared Reception"
        subtitle="Central intake desk · Route any patient across specialties with live clinician availability"
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setRegistrationOpen(true)}>
            <UserPlus size={15} />
            New Intake
          </button>
        }
      />

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Select Patient to Route</span>
          <select
            className="select"
            style={{ maxWidth: 280 }}
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.uhid})
              </option>
            ))}
          </select>
        </div>
        <div className="panel-body auto-grid">
          {doctors.map((doc) => {
            const docQueue = queue.filter((q) => q.doctorId === doc.id && q.status !== 'Completed').length;
            return (
              <div key={doc.id} className="sub-surface">
                <div className="row-between">
                  <span className="fw-600 text-sm">{doc.department}</span>
                  <StatusBadge tone={doc.available ? 'stable' : 'urgent'} live={doc.available}>
                    {doc.available ? 'Available' : 'In Procedure'}
                  </StatusBadge>
                </div>
                <div className="text-sm" style={{ marginTop: 4 }}>
                  {doc.name}
                </div>
                <div className="text-xs mono muted" style={{ marginTop: 2 }}>
                  {doc.room} · Fee ₹{doc.fee} · Queue: {docQueue}
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => addWalkIn(selectedPatientId, doc.id, 'Walk-in')}
                  >
                    Route to {doc.room}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Internal Specialist Referrals ({referrals.length})</span>
          <span className="text-xs muted">Triggered from Consultation Notes</span>
        </div>
        <div className="table-wrapper" style={{ border: 0, borderRadius: 0 }} tabIndex={0} role="region" aria-label="Internal Referrals">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>From → To Specialist</th>
                <th>Clinical Summary</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {referrals.map((r) => {
                const pat = patients.find((p) => p.id === r.patientId);
                return (
                  <tr key={r.id}>
                    <th>
                      <button
                        type="button"
                        onClick={() => pat && openPatientChart(pat.id, 'consult')}
                        style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer' }}
                        className="fw-600"
                      >
                        {pat?.name}
                      </button>
                    </th>
                    <td>
                      <div className="text-sm">
                        {r.fromDoctor} → <strong>{r.toDoctorName}</strong>
                      </div>
                      <div className="text-xs muted">{r.department} · {r.createdAt}</div>
                    </td>
                    <td className="text-sm">{r.notes}</td>
                    <td>
                      <span className={`badge ${r.status === 'Completed' ? 'badge-stable' : r.status === 'Accepted' ? 'badge-accent' : 'badge-urgent'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="row" style={{ flexWrap: 'nowrap' }}>
                        {r.status === 'Sent' && (
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => updateReferralStatus(r.id, 'Accepted')}>
                            <Send size={12} /> Accept
                          </button>
                        )}
                        {r.status === 'Accepted' && (
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => updateReferralStatus(r.id, 'Completed')}>
                            Complete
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
    </div>
  );
};
