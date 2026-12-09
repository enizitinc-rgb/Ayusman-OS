import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Play,
  Receipt,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { QueueItem } from '../../types/clinical';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const QueueView: React.FC = () => {
  const {
    mode,
    queue,
    patients,
    doctors,
    erCases,
    beds,
    updateQueueStatus,
    addWalkIn,
    openPatientChart,
    setRegistrationOpen,
    setRoute,
  } = useClinic();

  const [filter, setFilter] = useState<'All' | QueueItem['status']>('All');
  const [walkInPatientId, setWalkInPatientId] = useState(patients[0]?.id ?? '');
  const [walkInDoctorId, setWalkInDoctorId] = useState(doctors[0]?.id ?? '');
  const [showWalkInBar, setShowWalkInBar] = useState(false);

  const filtered = filter === 'All' ? queue : queue.filter((q) => q.status === filter);
  const waiting = queue.filter((q) => q.status === 'Waiting');
  const inProgress = queue.filter((q) => q.status === 'In Progress');
  const completed = queue.filter((q) => q.status === 'Completed');
  const activeEr = erCases.filter((e) => e.disposition === 'Active').length;
  const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;

  const callNext = () => {
    const next = waiting[0];
    if (next) {
      updateQueueStatus(next.id, 'In Progress');
    }
  };

  return (
    <div className="stack">
      <PageHeader
        title="Waiting Queue"
        subtitle="Live OPD flow · Select any patient to open their chart, vitals, or prescription"
        liveIndicator="Live Queue"
        actions={
          <>
            <button type="button" className="btn" onClick={() => setShowWalkInBar((v) => !v)}>
              + Walk-in
            </button>
            <button type="button" className="btn" onClick={() => setRegistrationOpen(true)}>
              <UserPlus size={15} />
              Register
            </button>
            <button type="button" className="btn btn-primary" onClick={callNext} disabled={waiting.length === 0}>
              <Play size={14} />
              Call Next
            </button>
          </>
        }
      />

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Waiting</span>
          <span className="metric-value urgent">{waiting.length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">In Progress</span>
          <span className="metric-value">{inProgress.length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Completed</span>
          <span className="metric-value stable">{completed.length}</span>
        </div>
        {mode === 'hospital' && (
          <>
            <div className="metric-cell">
              <span className="metric-label">Active ER</span>
              <span className="metric-value critical">{activeEr}</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Beds Occupied</span>
              <span className="metric-value">
                {occupiedBeds}/{beds.length}
              </span>
            </div>
          </>
        )}
      </div>

      {showWalkInBar && (
        <div className="panel-glass">
          <div className="panel-body row-between">
            <div className="row" style={{ flex: 1 }}>
              <select
                className="select"
                style={{ maxWidth: 240 }}
                value={walkInPatientId}
                onChange={(e) => setWalkInPatientId(e.target.value)}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.uhid})
                  </option>
                ))}
              </select>
              <select
                className="select"
                style={{ maxWidth: 240 }}
                value={walkInDoctorId}
                onChange={(e) => setWalkInDoctorId(e.target.value)}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} · {d.department}
                  </option>
                ))}
              </select>
            </div>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => setShowWalkInBar(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  addWalkIn(walkInPatientId, walkInDoctorId, 'Walk-in');
                  setShowWalkInBar(false);
                }}
              >
                Add to Queue
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="row-between">
        <div className="tab-bar" style={{ borderBottom: 0 }}>
          {(['All', 'Waiting', 'In Progress', 'Completed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              className={`tab-btn ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
        {mode === 'hospital' && (
          <div className="row">
            <button type="button" className="btn btn-sm" onClick={() => setRoute('er-board')}>
              Open ER Board
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setRoute('admissions-beds')}>
              Bed Map
            </button>
          </div>
        )}
      </div>

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Live Waiting Queue">
        <table className="data-table">
          <thead>
            <tr>
              <th>Token / Patient</th>
              <th>UHID / ABHA</th>
              <th>Doctor &amp; Dept</th>
              <th>Type</th>
              <th>Wait Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((q) => {
              const pat = patients.find((p) => p.id === q.patientId);
              const doc = doctors.find((d) => d.id === q.doctorId);
              return (
                <tr key={q.id}>
                  <th>
                    <button
                      type="button"
                      onClick={() => pat && openPatientChart(pat.id, 'overview')}
                      style={{
                        border: 0,
                        background: 'transparent',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                        <span className="badge mono">{q.token}</span>
                        <span className="fw-600">{pat?.name ?? q.patientId}</span>
                      </div>
                      {pat && pat.allergies.length > 0 && (
                        <div className="row text-xs" style={{ color: 'var(--color-critical)', marginTop: 3, gap: 4 }}>
                          <AlertTriangle size={11} aria-hidden="true" />
                          <span>Allergy: {pat.allergies.join(', ')}</span>
                        </div>
                      )}
                    </button>
                  </th>
                  <td>
                    <div className="mono text-sm">{pat?.uhid}</div>
                    <div className="mono text-xs muted">{pat?.abhaNumber ?? 'No ABHA'}</div>
                  </td>
                  <td>
                    <div className="fw-600 text-sm">{doc?.name}</div>
                    <div className="text-xs muted">
                      {q.department} · {doc?.room}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${q.type === 'Emergency' ? 'badge-critical' : ''}`}>{q.type}</span>
                  </td>
                  <td>
                    <span className="row mono text-sm" style={{ gap: 4, flexWrap: 'nowrap' }}>
                      <Clock size={12} className="muted" />
                      {q.waitMinutes}m ({q.checkInTime})
                    </span>
                  </td>
                  <td>
                    <StatusBadge
                      tone={
                        q.status === 'Waiting'
                          ? 'urgent'
                          : q.status === 'In Progress'
                          ? 'accent'
                          : 'stable'
                      }
                      live={q.status === 'In Progress'}
                    >
                      {q.status}
                    </StatusBadge>
                  </td>
                  <td>
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      {q.status === 'Waiting' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => updateQueueStatus(q.id, 'In Progress')}
                        >
                          Call In
                        </button>
                      )}
                      {q.status === 'In Progress' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => updateQueueStatus(q.id, 'Completed')}
                        >
                          <CheckCircle2 size={13} />
                          Complete
                        </button>
                      )}
                      {pat && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => openPatientChart(pat.id, 'consult')}
                        >
                          <Stethoscope size={13} />
                          Consult
                        </button>
                      )}
                      <button type="button" className="btn btn-sm" onClick={() => setRoute('billing')}>
                        <Receipt size={13} />
                        Bill
                      </button>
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
