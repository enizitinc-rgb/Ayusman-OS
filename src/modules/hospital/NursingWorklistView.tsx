import React, { useState } from 'react';
import { CheckCircle2, HeartPulse } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';

export const NursingWorklistView: React.FC = () => {
  const {
    admissions,
    patients,
    beds,
    toggleMarDose,
    recordInpatientVitals,
    toggleShiftHandover,
    openPatientChart,
  } = useClinic();

  const activeAdmissions = admissions.filter((a) => a.status === 'Active');
  const [vitalsDraft, setVitalsDraft] = useState<Record<string, { bp: string; spo2: string; temp: string }>>({});

  return (
    <div className="stack">
      <PageHeader
        title="Ward & Nursing Worklist"
        subtitle="Due medication administration (MAR), scheduled vitals logging, and shift handover checklist"
      />

      <div className="stack">
        {activeAdmissions.length === 0 && (
          <div className="panel">
            <EmptyState
              icon={<HeartPulse size={24} />}
              title="No active inpatients"
              description="Inpatients admitted via Admissions & Beds or ER will appear on this nursing worklist."
            />
          </div>
        )}

        {activeAdmissions.map((adm) => {
          const pat = patients.find((p) => p.id === adm.patientId);
          const bed = beds.find((b) => b.id === adm.bedId);
          const draft = vitalsDraft[adm.id] ?? {
            bp: adm.lastVitals.bp,
            spo2: adm.lastVitals.spo2,
            temp: adm.lastVitals.temp,
          };

          return (
            <div key={adm.id} className="panel">
              <div className="panel-header">
                <div className="row">
                  <span className="badge badge-accent mono">{bed?.code}</span>
                  <button
                    type="button"
                    onClick={() => pat && openPatientChart(pat.id, 'ipd-orders')}
                    style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer' }}
                    className="fw-600"
                  >
                    {pat?.name} ({pat?.age}/{pat?.sex})
                  </button>
                  <span className="text-xs mono muted">{adm.ipdNo}</span>
                </div>
                <label className="row text-xs fw-600" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={adm.shiftHandoverDone}
                    onChange={() => toggleShiftHandover(adm.id)}
                  />
                  <span>Shift Handover Signed</span>
                </label>
              </div>

              <div className="panel-body grid-2">
                <div className="stack-sm">
                  <div className="text-xs fw-600 muted">MEDICATION ADMINISTRATION (MAR)</div>
                  {adm.marDoses.map((m) => (
                    <label
                      key={m.id}
                      className="row-between"
                      style={{
                        padding: '7px 10px',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        background: m.given ? 'var(--color-stable-tint)' : 'var(--color-surface)',
                      }}
                    >
                      <span className="row" style={{ gap: 8 }}>
                        <input type="checkbox" checked={m.given} onChange={() => toggleMarDose(adm.id, m.id)} />
                        <span className="text-sm fw-600">{m.drug}</span>
                      </span>
                      <span className="text-xs mono muted">
                        {m.given ? `Given ${m.givenAt}` : `Due ${m.scheduleTime}`}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="stack-sm">
                  <div className="row-between">
                    <span className="text-xs fw-600 muted">SCHEDULED VITALS</span>
                    <span className="text-xs mono muted">Last: {adm.lastVitals.recordedAt}</span>
                  </div>
                  <div className="grid-3">
                    <div className="field">
                      <label className="field-label">BP</label>
                      <input
                        className="input mono"
                        value={draft.bp}
                        onChange={(e) =>
                          setVitalsDraft((p) => ({ ...p, [adm.id]: { ...draft, bp: e.target.value } }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">SpO2</label>
                      <input
                        className="input mono"
                        value={draft.spo2}
                        onChange={(e) =>
                          setVitalsDraft((p) => ({ ...p, [adm.id]: { ...draft, spo2: e.target.value } }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Temp</label>
                      <input
                        className="input mono"
                        value={draft.temp}
                        onChange={(e) =>
                          setVitalsDraft((p) => ({ ...p, [adm.id]: { ...draft, temp: e.target.value } }))
                        }
                      />
                    </div>
                  </div>
                  <div className="row-between" style={{ marginTop: 4 }}>
                    <span className="text-xs muted">{adm.diagnosis}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() =>
                        recordInpatientVitals(adm.id, {
                          ...adm.lastVitals,
                          bp: draft.bp,
                          spo2: draft.spo2,
                          temp: draft.temp,
                        })
                      }
                    >
                      <HeartPulse size={13} />
                      Log Vitals
                    </button>
                  </div>
                  {adm.shiftHandoverDone && (
                    <div className="row text-xs" style={{ color: 'var(--color-stable)' }}>
                      <CheckCircle2 size={13} /> Handover verified for next nursing shift
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
