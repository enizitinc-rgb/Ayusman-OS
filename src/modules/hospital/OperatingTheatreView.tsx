import React, { useState } from 'react';
import { Plus, Scissors } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const OperatingTheatreView: React.FC = () => {
  const { otCases, patients, updateOtCase, scheduleOtCase } = useClinic();
  const [otRoom, setOtRoom] = useState<'OT-1' | 'OT-2'>('OT-1');
  const [slot, setSlot] = useState('14:00–15:30');
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [procedure, setProcedure] = useState('');
  const [surgeon, setSurgeon] = useState('Dr. Vikramaditya Kulkarni');
  const [anesthetist, setAnesthetist] = useState('Dr. Nandini Bhat');
  const [handoverDraft, setHandoverDraft] = useState<Record<string, string>>({});

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!procedure.trim()) return;
    scheduleOtCase({ otRoom, slot, patientId, procedure: procedure.trim(), surgeon, anesthetist });
    setProcedure('');
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Operating Theatre (OT) Schedule</h1>
          <p className="page-subtitle">OT-1 &amp; OT-2 surgical timeline, surgical team assignment, and post-op recovery handover</p>
        </div>
      </div>

      <div className="split-layout">
        <div className="stack">
          {otCases.map((ot) => {
            const pat = patients.find((p) => p.id === ot.patientId);
            return (
              <div key={ot.id} className="panel">
                <div className="panel-header">
                  <div className="row">
                    <span className="badge badge-accent mono">{ot.otRoom}</span>
                    <span className="mono text-sm fw-600">{ot.slot}</span>
                    <span className="fw-600">{ot.procedure}</span>
                  </div>
                  <span
                    className={`badge ${
                      ot.status === 'In Surgery'
                        ? 'badge-critical'
                        : ot.status === 'Post-Op Recovery'
                        ? 'badge-stable'
                        : ''
                    }`}
                  >
                    {ot.status}
                  </span>
                </div>
                <div className="panel-body stack-sm">
                  <div className="text-sm">
                    Patient: <strong>{pat?.name}</strong> ({pat?.uhid}) · Surgeon: {ot.surgeon} · Anesthetist: {ot.anesthetist}
                  </div>
                  <div className="row">
                    {ot.status === 'Scheduled' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => updateOtCase(ot.id, { status: 'In Surgery' })}
                      >
                        <Scissors size={12} /> Start Surgery
                      </button>
                    )}
                    {ot.status === 'In Surgery' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => updateOtCase(ot.id, { status: 'Post-Op Recovery' })}
                      >
                        Move to Post-Op Recovery
                      </button>
                    )}
                  </div>
                  {ot.status === 'Post-Op Recovery' && (
                    <div className="row" style={{ marginTop: 6 }}>
                      <input
                        className="input"
                        style={{ flex: 1 }}
                        placeholder="Post-op recovery handover (airway, drains, analgesia, PACU vitals)"
                        value={handoverDraft[ot.id] ?? ot.postOpHandover ?? ''}
                        onChange={(e) => setHandoverDraft((p) => ({ ...p, [ot.id]: e.target.value }))}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => updateOtCase(ot.id, { postOpHandover: handoverDraft[ot.id] || 'Stable in PACU' })}
                      >
                        Save Handover
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <form className="panel" onSubmit={handleSchedule}>
          <div className="panel-header">
            <span className="panel-title">Schedule Surgery Slot</span>
          </div>
          <div className="panel-body stack">
            <div className="grid-2">
              <div className="field">
                <label className="field-label">OT Room</label>
                <select className="select" value={otRoom} onChange={(e) => setOtRoom(e.target.value as 'OT-1' | 'OT-2')}>
                  <option value="OT-1">OT-1</option>
                  <option value="OT-2">OT-2</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Time Slot</label>
                <input className="input mono" value={slot} onChange={(e) => setSlot(e.target.value)} />
              </div>
            </div>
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
            <div className="field">
              <label className="field-label">Procedure *</label>
              <input
                className="input"
                required
                placeholder="e.g. Laparoscopic Appendectomy"
                value={procedure}
                onChange={(e) => setProcedure(e.target.value)}
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label className="field-label">Surgeon</label>
                <input className="input" value={surgeon} onChange={(e) => setSurgeon(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Anesthetist</label>
                <input className="input" value={anesthetist} onChange={(e) => setAnesthetist(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={14} /> Book OT Slot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
