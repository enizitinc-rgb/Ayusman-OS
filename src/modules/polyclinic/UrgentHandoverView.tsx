import React, { useState } from 'react';
import { AlertOctagon, CheckCircle2 } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const UrgentHandoverView: React.FC = () => {
  const { handovers, patients, activeRole, triggerUrgentHandover, acknowledgeHandover } = useClinic();
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [toTeam, setToTeam] = useState('On-Duty Intensivist — Dr. Farhan Siddiqui');
  const [priority, setPriority] = useState<'Critical' | 'Urgent'>('Urgent');
  const [summary, setSummary] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    triggerUrgentHandover({
      patientId,
      fromStaff: activeRole,
      toTeam,
      priority,
      summary: summary.trim(),
    });
    setSummary('');
  };

  return (
    <div className="stack">
      <PageHeader
        title="Urgent Team Handover"
        subtitle="Closed-loop urgent escalation alerts with live acknowledgement timestamps"
      />

      <div className="split-layout">
        <div className="stack">
          {handovers.map((h) => {
            const pat = patients.find((p) => p.id === h.patientId);
            return (
              <div key={h.id} className="panel">
                <div className="panel-header">
                  <div className="row">
                    <StatusBadge
                      tone={h.priority === 'Critical' ? 'critical' : 'warning'}
                      live={!h.acknowledgedBy}
                    >
                      {h.priority}
                    </StatusBadge>
                    <span className="fw-600 text-sm">{pat?.name} ({pat?.uhid})</span>
                  </div>
                  <span className="mono text-xs muted">{h.createdAt}</span>
                </div>
                <div className="panel-body stack-sm">
                  <p className="text-sm">{h.summary}</p>
                  <div className="row-between text-xs muted">
                    <span>
                      From: <strong>{h.fromStaff}</strong> → To: <strong>{h.toTeam}</strong>
                    </span>
                    {h.acknowledgedBy ? (
                      <span className="badge badge-stable">
                        <CheckCircle2 size={11} /> Acknowledged by {h.acknowledgedBy} at {h.acknowledgedAt}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => acknowledgeHandover(h.id)}
                      >
                        Acknowledge Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <form className="panel" onSubmit={handleSubmit}>
          <div className="panel-header">
            <span className="panel-title">Trigger Urgent Escalation</span>
          </div>
          <div className="panel-body stack">
            <div className="field">
              <label className="field-label">Patient</label>
              <select className="select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.uhid})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              <div className="field">
                <label className="field-label">Priority</label>
                <select
                  className="select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'Critical' | 'Urgent')}
                >
                  <option value="Critical">Critical</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Target Team</label>
                <input className="input" value={toTeam} onChange={(e) => setToTeam(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">SBAR / Clinical Handover Note *</label>
              <textarea
                className="textarea"
                required
                placeholder="Situation, Background, Assessment, Recommendation..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-critical">
              <AlertOctagon size={14} />
              Send Escalation Alert
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
