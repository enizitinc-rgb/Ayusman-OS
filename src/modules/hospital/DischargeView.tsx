import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Printer } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const DischargeView: React.FC = () => {
  const { admissions, patients, beds, completeDischarge } = useClinic();
  const [selectedId, setSelectedId] = useState(
    admissions.find((a) => a.status === 'Active')?.id ?? admissions[0]?.id ?? ''
  );

  const adm = admissions.find((a) => a.id === selectedId) ?? admissions[0];
  const pat = adm ? patients.find((p) => p.id === adm.patientId) : undefined;
  const bed = adm ? beds.find((b) => b.id === adm.bedId) : undefined;

  const [summaryNotes, setSummaryNotes] = useState(
    'Patient responded well to inpatient management, afebrile for 48 hours, hemodynamically stable at discharge.'
  );
  const [medsText, setMedsText] = useState(
    'Tab. Cefuroxime 500mg BD × 5 days\nTab. Pantoprazole 40mg OD × 7 days\nTab. Paracetamol 650mg SOS'
  );
  const [followUp, setFollowUp] = useState(
    'Review in OPD after 7 days with repeat CBC. Return to ER immediately for fever >101°F or breathlessness.'
  );

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adm || adm.status === 'Discharged') return;
    completeDischarge(
      adm.id,
      summaryNotes,
      medsText.split('\n').map((s) => s.trim()).filter(Boolean),
      followUp
    );
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Guided Discharge &amp; Summary</h1>
          <p className="page-subtitle">
            Auto-pulls diagnosis &amp; IPD meds · Completing discharge flips bed to Cleaning and locks IPD folio
          </p>
        </div>
        <select
          className="select"
          style={{ maxWidth: 280 }}
          value={adm?.id ?? ''}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {admissions.map((a) => {
            const p = patients.find((x) => x.id === a.patientId);
            return (
              <option key={a.id} value={a.id}>
                {a.ipdNo} · {p?.name} ({a.status})
              </option>
            );
          })}
        </select>
      </div>

      {adm && pat && (
        <div className="split-layout">
          <form className="panel" onSubmit={handleComplete}>
            <div className="panel-header">
              <span className="panel-title">
                Discharge Summary · {pat.name} ({adm.ipdNo})
              </span>
              <span className={`badge ${adm.status === 'Discharged' ? 'badge-stable' : 'badge-accent'}`}>
                {adm.status}
              </span>
            </div>
            <div className="panel-body stack">
              <div className="info-banner">
                <span>
                  Auto-pulled Diagnosis: <strong>{adm.diagnosis}</strong> · Bed{' '}
                  <strong className="mono">{bed?.code ?? adm.ward}</strong>
                </span>
              </div>

              <div className="field">
                <label className="field-label">Hospital Course &amp; Clinical Summary</label>
                <textarea
                  className="textarea"
                  value={adm.dischargeSummary?.summaryNotes ?? summaryNotes}
                  disabled={adm.status === 'Discharged'}
                  onChange={(e) => setSummaryNotes(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label">Post-Discharge Medication List (one per line)</label>
                <textarea
                  className="textarea mono"
                  value={adm.dischargeSummary ? adm.dischargeSummary.postDischargeMeds.join('\n') : medsText}
                  disabled={adm.status === 'Discharged'}
                  onChange={(e) => setMedsText(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label">Follow-up &amp; Red-Flag Instructions</label>
                <textarea
                  className="textarea"
                  value={adm.dischargeSummary?.followUpInstructions ?? followUp}
                  disabled={adm.status === 'Discharged'}
                  onChange={(e) => setFollowUp(e.target.value)}
                />
              </div>

              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => window.print()}>
                  <Printer size={14} /> Print Summary
                </button>
                {adm.status === 'Active' ? (
                  <button type="submit" className="btn btn-primary">
                    <ClipboardCheck size={14} /> Complete Discharge
                  </button>
                ) : (
                  <span className="badge badge-stable">
                    <CheckCircle2 size={12} /> Discharged {adm.dischargeSummary?.dischargedAt}
                  </span>
                )}
              </div>
            </div>
          </form>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Inpatient Medications Auto-Pulled</span>
            </div>
            <div className="panel-body stack-sm">
              {adm.marDoses.map((m) => (
                <div key={m.id} className="row-between text-sm" style={{ padding: '6px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <span>{m.drug}</span>
                  <span className="mono text-xs muted">{m.scheduleTime}</span>
                </div>
              ))}
              <div className="text-xs muted" style={{ marginTop: 8 }}>
                Bed Turnover Action: Completing discharge automatically sets {bed?.code ?? 'assigned bed'} to{' '}
                <strong>Cleaning</strong> and locks {adm.ipdNo} folio.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
