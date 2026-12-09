import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  FlaskConical,
  Plus,
  Printer,
  Send,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { SlideOverDrawer } from '../ui/SlideOverDrawer';
import { useClinic } from '../../store/ClinicContext';
import { InpatientOrder, MedicationItem } from '../../types/clinical';

const CLINICAL_TEMPLATES: Record<
  string,
  { chiefComplaint: string; diagnosis: string; notes: string }
> = {
  'Viral Fever': {
    chiefComplaint: 'Fever with myalgia and throat irritation × 2 days',
    diagnosis: 'Acute Viral Febrile Illness',
    notes: 'Oral hydration, tepid sponging if >101°F. Watch for warning signs (bleeding, persistent vomiting).',
  },
  'Hypertension Follow-up': {
    chiefComplaint: 'Routine blood pressure review and medication refill',
    diagnosis: 'Essential Hypertension (ICD I10)',
    notes: 'BP trend stable. Salt restriction <5g/day, brisk walk 30 min/day. Repeat renal profile in 4 weeks.',
  },
  'Routine ANC': {
    chiefComplaint: 'Antenatal checkup — fetal movements perceived well',
    diagnosis: 'Routine Antenatal Care (2nd/3rd Trimester)',
    notes: 'Uterus corresponds to gestational age. FHR regular. Continue iron, calcium, and folate supplementation.',
  },
};

export const PatientChartDrawer: React.FC = () => {
  const {
    activePatientId,
    closePatientChart,
    chartInitialTab,
    mode,
    patients,
    doctors,
    notes,
    prescriptions,
    referrals,
    admissions,
    ipdOrders,
    saveConsultationNote,
    createAndSignPrescription,
    createInternalReferral,
    orderLabTest,
    placeInpatientOrder,
    setPrintRxId,
  } = useClinic();

  const patient = patients.find((p) => p.id === activePatientId);
  const activeAdmission = admissions.find((a) => a.patientId === activePatientId && a.status === 'Active');

  const [tab, setTab] = useState<string>(chartInitialTab || 'overview');

  useEffect(() => {
    setTab(chartInitialTab || 'overview');
  }, [chartInitialTab, activePatientId]);

  // Consultation form state
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? 'doc-1');
  const [bp, setBp] = useState('124/80');
  const [pulse, setPulse] = useState('82');
  const [temp, setTemp] = useState('98.6°F');
  const [spo2, setSpo2] = useState('98%');
  const [weight, setWeight] = useState('64 kg');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('2026-12-16');
  const [templateUsed, setTemplateUsed] = useState<string | undefined>(undefined);

  // Internal referral inline panel
  const [showReferralBox, setShowReferralBox] = useState(false);
  const [refDoctorId, setRefDoctorId] = useState(doctors[1]?.id ?? 'doc-2');
  const [refNotes, setRefNotes] = useState('');

  // Prescription rows state
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [medRows, setMedRows] = useState<MedicationItem[]>([
    { id: 'row-1', drug: 'Tab. Paracetamol 650mg', dosage: '650mg', frequency: '1-0-1', duration: '3 days', instruction: 'After Food' },
  ]);

  // Quick lab order
  const [labName, setLabName] = useState('Complete Blood Count (CBC)');

  // IPD order state
  const [ipdOrderType, setIpdOrderType] = useState<InpatientOrder['type']>('Medicine');
  const [ipdOrderDetail, setIpdOrderDetail] = useState('');

  if (!patient) return null;

  const patNotes = notes.filter((n) => n.patientId === patient.id);
  const patRxs = prescriptions.filter((r) => r.patientId === patient.id);
  const patRefs = referrals.filter((r) => r.patientId === patient.id);
  const patIpdOrders = ipdOrders.filter((o) => o.patientId === patient.id);

  const applyTemplate = (tplKey: string) => {
    const tpl = CLINICAL_TEMPLATES[tplKey];
    if (!tpl) return;
    setTemplateUsed(tplKey);
    setChiefComplaint(tpl.chiefComplaint);
    setDiagnosis(tpl.diagnosis);
    setClinicalNotes(tpl.notes);
  };

  const handleSaveConsult = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === doctorId) ?? doctors[0];
    saveConsultationNote({
      patientId: patient.id,
      doctorId: doc.id,
      doctorName: doc.name,
      templateUsed,
      vitals: { bp, pulse, temp, spo2, weight, recordedAt: 'Now' },
      chiefComplaint: chiefComplaint || 'OPD Follow-up',
      diagnosis: diagnosis || 'Clinical Evaluation',
      notes: clinicalNotes || 'Reviewed and advised.',
      followUpDate,
    });
    setRxDiagnosis(diagnosis || 'Clinical Evaluation');
    setChiefComplaint('');
    setClinicalNotes('');
  };

  const handleSignRx = () => {
    const validMeds = medRows.filter((m) => m.drug.trim());
    if (!validMeds.length) return;
    const created = createAndSignPrescription({
      patientId: patient.id,
      doctorId,
      diagnosis: rxDiagnosis || diagnosis || 'OPD Prescription',
      medications: validMeds,
    });
    setPrintRxId(created.id);
  };

  const handleInternalRef = () => {
    const fromDoc = doctors.find((d) => d.id === doctorId) ?? doctors[0];
    const toDoc = doctors.find((d) => d.id === refDoctorId) ?? doctors[1];
    if (!toDoc) return;
    createInternalReferral({
      patientId: patient.id,
      fromDoctor: fromDoc.name,
      toDoctorId: toDoc.id,
      toDoctorName: toDoc.name,
      department: toDoc.department,
      notes: refNotes.trim() || 'Specialist opinion requested.',
    });
    setRefNotes('');
    setShowReferralBox(false);
  };

  const handleIpdOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAdmission || !ipdOrderDetail.trim()) return;
    placeInpatientOrder({
      admissionId: activeAdmission.id,
      patientId: patient.id,
      type: ipdOrderType,
      detail: ipdOrderDetail.trim(),
    });
    setIpdOrderDetail('');
  };

  return (
    <SlideOverDrawer
      open={Boolean(activePatientId)}
      onClose={closePatientChart}
      title={patient.name}
      subtitle={`${patient.age}/${patient.sex} · Blood ${patient.bloodGroup} · ${patient.uhid}${patient.abhaNumber ? ` · ABHA ${patient.abhaNumber}` : ''}`}
      wide
      headerExtra={
        activeAdmission ? (
          <span className="badge badge-accent">IPD · {activeAdmission.ward}</span>
        ) : (
          <span className="badge">OPD Chart</span>
        )
      }
    >
      {patient.allergies.length > 0 && (
        <div className="allergy-banner">
          <AlertTriangle size={15} />
          <span>Known Allergies: {patient.allergies.join(', ')}</span>
        </div>
      )}

      <div className="tab-bar" role="tablist">
        <button type="button" className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          Overview
        </button>
        <button type="button" className={`tab-btn ${tab === 'consult' ? 'active' : ''}`} onClick={() => setTab('consult')}>
          Consultation
        </button>
        <button type="button" className={`tab-btn ${tab === 'rx' ? 'active' : ''}`} onClick={() => setTab('rx')}>
          Prescriptions ({patRxs.length})
        </button>
        {mode === 'hospital' && activeAdmission && (
          <button type="button" className={`tab-btn ${tab === 'ipd-orders' ? 'active' : ''}`} onClick={() => setTab('ipd-orders')}>
            IPD Orders ({patIpdOrders.length})
          </button>
        )}
        <button type="button" className={`tab-btn ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
          Reports ({patient.reports.length})
        </button>
      </div>

      {tab === 'overview' && (
        <div className="stack">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Active Medications</span>
              <button type="button" className="btn btn-sm" onClick={() => setTab('rx')}>
                + Prescribe
              </button>
            </div>
            <div className="panel-body">
              {patient.activeMedications.length ? (
                <div className="row">
                  {patient.activeMedications.map((m, idx) => (
                    <span key={idx} className="badge">
                      {m}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-sm muted">No active medications recorded.</span>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Visit History ({patNotes.length})</span>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setTab('consult')}>
                <Stethoscope size={13} />
                New Consult
              </button>
            </div>
            <div className="panel-body stack">
              {patNotes.length === 0 && <span className="text-sm muted">No consultation notes yet.</span>}
              {patNotes.map((n) => (
                <div
                  key={n.id}
                  style={{
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <div className="row-between">
                    <span className="fw-600 text-sm">{n.diagnosis}</span>
                    <span className="text-xs mono muted">{n.date}</span>
                  </div>
                  <div className="text-xs muted" style={{ marginTop: 2 }}>
                    {n.doctorName} · BP <span className="mono">{n.vitals.bp}</span> · SpO2{' '}
                    <span className="mono">{n.vitals.spo2}</span> · Temp <span className="mono">{n.vitals.temp}</span>
                  </div>
                  <p className="text-sm" style={{ marginTop: 6 }}>
                    {n.notes}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {patRefs.length > 0 && (
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Internal Referrals</span>
              </div>
              <div className="panel-body stack-sm">
                {patRefs.map((r) => (
                  <div key={r.id} className="row-between text-sm">
                    <span>
                      {r.fromDoctor} → <strong>{r.toDoctorName}</strong> ({r.department})
                    </span>
                    <span className="badge badge-accent">{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'consult' && (
        <form className="stack" onSubmit={handleSaveConsult}>
          <div className="row-between">
            <span className="text-xs fw-600 muted">QUICK TEMPLATES</span>
            <div className="row">
              {Object.keys(CLINICAL_TEMPLATES).map((k) => (
                <button key={k} type="button" className="btn btn-sm" onClick={() => applyTemplate(k)}>
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Vitals Entry</span>
              <select className="select" style={{ width: 'auto' }} value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="panel-body grid-3">
              <div className="field">
                <label className="field-label">BP (mmHg)</label>
                <input className="input mono" value={bp} onChange={(e) => setBp(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Pulse (bpm)</label>
                <input className="input mono" value={pulse} onChange={(e) => setPulse(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Temp</label>
                <input className="input mono" value={temp} onChange={(e) => setTemp(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">SpO2</label>
                <input className="input mono" value={spo2} onChange={(e) => setSpo2(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Weight</label>
                <input className="input mono" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label">Follow-up Date</label>
                <input className="input mono" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="field">
            <label className="field-label">Chief Complaint</label>
            <input
              className="input"
              placeholder="Symptoms & duration"
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label">Provisional / Final Diagnosis</label>
            <input
              className="input"
              placeholder="Primary diagnosis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label">Clinical &amp; Treatment Notes</label>
            <textarea
              className="textarea"
              placeholder="Examination findings, advice, red flags..."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
            />
          </div>

          <div className="row-between">
            <div className="row">
              {mode !== 'clinic' && (
                <button type="button" className="btn btn-sm" onClick={() => setShowReferralBox((v) => !v)}>
                  <Send size={13} />
                  Refer Internally
                </button>
              )}
              {mode !== 'clinic' && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    orderLabTest({
                      patientId: patient.id,
                      testName: labName,
                      category: 'Pathology',
                      source: activeAdmission ? 'IPD' : 'OPD',
                    })
                  }
                >
                  <FlaskConical size={13} />
                  Order CBC
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-primary">
              Save Note
            </button>
          </div>

          {showReferralBox && mode !== 'clinic' && (
            <div className="sub-surface stack-sm">
              <div className="fw-600 text-sm">Internal Specialist Referral</div>
              <select className="select" value={refDoctorId} onChange={(e) => setRefDoctorId(e.target.value)}>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} · {d.department}
                  </option>
                ))}
              </select>
              <input
                className="input"
                placeholder="Summary notes for receiving specialist"
                value={refNotes}
                onChange={(e) => setRefNotes(e.target.value)}
              />
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-sm" onClick={() => setShowReferralBox(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-sm btn-primary" onClick={handleInternalRef}>
                  Send Referral
                </button>
              </div>
            </div>
          )}
        </form>
      )}

      {tab === 'rx' && (
        <div className="stack">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">New Structured Prescription</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  setMedRows((prev) => [
                    ...prev,
                    {
                      id: `row-${Date.now()}`,
                      drug: '',
                      dosage: '500mg',
                      frequency: '1-0-1',
                      duration: '5 days',
                      instruction: 'After Food',
                    },
                  ])
                }
              >
                <Plus size={13} />
                Add Drug
              </button>
            </div>
            <div className="panel-body stack">
              <div className="field">
                <label className="field-label">Diagnosis on Rx</label>
                <input
                  className="input"
                  placeholder="e.g. Acute Viral URI"
                  value={rxDiagnosis}
                  onChange={(e) => setRxDiagnosis(e.target.value)}
                />
              </div>

              {medRows.map((row, idx) => (
                <div key={row.id} className="sub-surface">
                  <div className="grid-2" style={{ gap: 8 }}>
                    <input
                      className="input"
                      placeholder="Drug name"
                      value={row.drug}
                      onChange={(e) =>
                        setMedRows((prev) => prev.map((m, i) => (i === idx ? { ...m, drug: e.target.value } : m)))
                      }
                    />
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      <input
                        className="input mono"
                        placeholder="Dosage"
                        value={row.dosage}
                        onChange={(e) =>
                          setMedRows((prev) => prev.map((m, i) => (i === idx ? { ...m, dosage: e.target.value } : m)))
                        }
                      />
                      <input
                        className="input mono"
                        placeholder="1-0-1"
                        value={row.frequency}
                        onChange={(e) =>
                          setMedRows((prev) => prev.map((m, i) => (i === idx ? { ...m, frequency: e.target.value } : m)))
                        }
                      />
                    </div>
                    <input
                      className="input mono"
                      placeholder="Duration"
                      value={row.duration}
                      onChange={(e) =>
                        setMedRows((prev) => prev.map((m, i) => (i === idx ? { ...m, duration: e.target.value } : m)))
                      }
                    />
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      <select
                        className="select"
                        value={row.instruction}
                        onChange={(e) =>
                          setMedRows((prev) =>
                            prev.map((m, i) =>
                              i === idx ? { ...m, instruction: e.target.value as MedicationItem['instruction'] } : m
                            )
                          )
                        }
                      >
                        <option value="After Food">After Food</option>
                        <option value="Before Food">Before Food</option>
                        <option value="At Bedtime">At Bedtime</option>
                        <option value="SOS">SOS</option>
                      </select>
                      {medRows.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-icon btn-sm"
                          aria-label="Remove medication"
                          onClick={() => setMedRows((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-primary" onClick={handleSignRx}>
                  <CheckCircle2 size={14} />
                  Review &amp; Sign
                </button>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Past Signed Prescriptions</span>
            </div>
            <div className="panel-body stack-sm">
              {patRxs.length === 0 && <span className="text-sm muted">No prescriptions yet.</span>}
              {patRxs.map((r) => (
                <div key={r.id} className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <div>
                    <div className="fw-600 text-sm">
                      {r.diagnosis} ({r.medications.length} drugs)
                    </div>
                    <div className="text-xs muted">
                      {r.doctorName} · <span className="mono">{r.signedAt ?? r.date}</span>
                    </div>
                  </div>
                  <div className="row">
                    {r.dispensed && <span className="badge badge-stable">Dispensed</span>}
                    <button type="button" className="btn btn-sm" onClick={() => setPrintRxId(r.id)}>
                      <Printer size={13} />
                      Print
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'ipd-orders' && activeAdmission && (
        <div className="stack">
          <form className="panel" onSubmit={handleIpdOrder}>
            <div className="panel-header">
              <span className="panel-title">Place Active Inpatient Order ({activeAdmission.ipdNo})</span>
            </div>
            <div className="panel-body stack">
              <div className="grid-2">
                <div className="field">
                  <label className="field-label">Order Category</label>
                  <select
                    className="select"
                    value={ipdOrderType}
                    onChange={(e) => setIpdOrderType(e.target.value as InpatientOrder['type'])}
                  >
                    <option value="Medicine">IPD Medicine (→ Nursing MAR)</option>
                    <option value="Lab">Lab Panel (→ Lab Queue)</option>
                    <option value="Imaging">Imaging Scan (→ Radiology)</option>
                    <option value="Consult">Specialist Consult</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Order Detail</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. Inj. Ceftriaxone 1g IV BD or HRCT Thorax"
                    value={ipdOrderDetail}
                    onChange={(e) => setIpdOrderDetail(e.target.value)}
                  />
                </div>
              </div>
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  Place Order
                </button>
              </div>
            </div>
          </form>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Active Orders</span>
            </div>
            <div className="panel-body stack-sm">
              {patIpdOrders.length === 0 && <span className="text-sm muted">No active IPD orders yet.</span>}
              {patIpdOrders.map((o) => (
                <div key={o.id} className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <div>
                    <span className="badge badge-accent" style={{ marginRight: 6 }}>
                      {o.type}
                    </span>
                    <span className="text-sm fw-600">{o.detail}</span>
                    <div className="text-xs muted">
                      {o.orderedBy} · <span className="mono">{o.orderedAt}</span>
                    </div>
                  </div>
                  <span className="badge badge-stable">{o.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="stack">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Uploaded Reports &amp; Diagnostics</span>
              <div className="row">
                <input
                  className="input"
                  style={{ width: 180, height: 28 }}
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() =>
                    orderLabTest({
                      patientId: patient.id,
                      testName: labName,
                      category: 'Biochemistry',
                      source: activeAdmission ? 'IPD' : 'OPD',
                    })
                  }
                >
                  Order Test
                </button>
              </div>
            </div>
            <div className="panel-body stack-sm">
              {patient.reports.length === 0 && <span className="text-sm muted">No uploaded reports for this patient.</span>}
              {patient.reports.map((rep) => (
                <div key={rep.id} className="row-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <div className="row">
                    <FileText size={16} style={{ color: 'var(--color-accent)' }} />
                    <div>
                      <div className="fw-600 text-sm">{rep.title}</div>
                      <div className="text-xs muted">{rep.summary}</div>
                    </div>
                  </div>
                  <div className="row">
                    <span className="badge">{rep.type}</span>
                    <span className="text-xs mono muted">{rep.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </SlideOverDrawer>
  );
};
