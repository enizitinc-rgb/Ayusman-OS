import React, { useState } from 'react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const DepartmentSchedulesView: React.FC = () => {
  const { doctors, queue, appointments, patients, openPatientChart } = useClinic();
  const departments = Array.from(new Set(doctors.map((d) => d.department)));
  const [selectedDept, setSelectedDept] = useState<string>('All');

  const visibleDoctors = selectedDept === 'All' ? doctors : doctors.filter((d) => d.department === selectedDept);

  return (
    <div className="stack">
      <PageHeader
        title="Department Schedules"
        subtitle="Multi-department clinician calendars, room assignments, and live queues"
      />

      <div className="tab-bar">
        <button type="button" className={`tab-btn ${selectedDept === 'All' ? 'active' : ''}`} onClick={() => setSelectedDept('All')}>
          All Departments
        </button>
        {departments.map((dept) => (
          <button
            key={dept}
            type="button"
            className={`tab-btn ${selectedDept === dept ? 'active' : ''}`}
            onClick={() => setSelectedDept(dept)}
          >
            {dept}
          </button>
        ))}
      </div>

      <div className="grid-2">
        {visibleDoctors.map((doc) => {
          const docQueue = queue.filter((q) => q.doctorId === doc.id);
          const docApts = appointments.filter((a) => a.doctorId === doc.id);
          return (
            <div key={doc.id} className="panel">
              <div className="panel-header">
                <div>
                  <div className="panel-title">{doc.name}</div>
                  <div className="text-xs muted">
                    {doc.department} · Room <span className="mono">{doc.room}</span>
                  </div>
                </div>
                <StatusBadge tone={doc.available ? 'stable' : 'urgent'} live={doc.available}>
                  {doc.available ? 'Active' : 'Away'}
                </StatusBadge>
              </div>
              <div className="panel-body stack-sm">
                <div className="text-xs fw-600 muted">LIVE QUEUE ({docQueue.length})</div>
                {docQueue.length === 0 ? (
                  <span className="text-sm muted">No active patients in queue.</span>
                ) : (
                  docQueue.map((q) => {
                    const pat = patients.find((p) => p.id === q.patientId);
                    return (
                      <div key={q.id} className="row-between text-sm" style={{ padding: '4px 0', borderBottom: '1px solid var(--color-border)' }}>
                        <button
                          type="button"
                          onClick={() => pat && openPatientChart(pat.id)}
                          style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer' }}
                        >
                          <span className="badge mono" style={{ marginRight: 6 }}>{q.token}</span>
                          <span className="fw-600">{pat?.name}</span>
                        </button>
                        <span className="badge">{q.status}</span>
                      </div>
                    );
                  })
                )}

                <div className="text-xs fw-600 muted" style={{ marginTop: 6 }}>
                  SCHEDULED SLOTS ({docApts.length})
                </div>
                {docApts.map((a) => {
                  const pat = patients.find((p) => p.id === a.patientId);
                  return (
                    <div key={a.id} className="row-between text-xs">
                      <span>
                        <span className="mono fw-600">{a.slot}</span> · {pat?.name}
                      </span>
                      <span className="muted">{a.status}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
