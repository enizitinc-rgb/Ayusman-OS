import React, { useState } from 'react';
import { AlertTriangle, Siren } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import { useClinic } from '../../store/ClinicContext';
import { ErCase } from '../../types/clinical';

export const EmergencyModal: React.FC = () => {
  const { emergencyOpen, setEmergencyOpen, patients, triggerEmergency, setRoute, mode } = useClinic();
  const [useTempId, setUseTempId] = useState(true);
  const [existingPatientId, setExistingPatientId] = useState(patients[0]?.id ?? '');
  const [tempName, setTempName] = useState('');
  const [triage, setTriage] = useState<ErCase['triage']>('P1');
  const [bay, setBay] = useState('Bay 1 (Resus)');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [careTeam, setCareTeam] = useState('Dr. Farhan Siddiqui · Nurse Arjun');
  const [isExternalReferral, setIsExternalReferral] = useState(false);
  const [externalFacility, setExternalFacility] = useState('Manipal Hospital Tertiary Trauma Center');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerEmergency({
      existingPatientId: useTempId ? undefined : existingPatientId,
      tempName: useTempId ? tempName || 'Unidentified Emergency Arrival' : undefined,
      triage,
      bay,
      chiefComplaint: chiefComplaint.trim() || 'Acute emergency presentation — immediate stabilization',
      careTeam,
      externalTransferTo: isExternalReferral ? externalFacility : undefined,
    });
    setChiefComplaint('');
    setTempName('');
    setEmergencyOpen(false);
    if (mode === 'hospital') {
      setRoute('er-board');
    }
  };

  return (
    <ModalDialog
      open={emergencyOpen}
      onClose={() => setEmergencyOpen(false)}
      title="Emergency Fast-Track & Referral"
      subtitle="Bypasses routine OPD queue · Alerts on-duty emergency clinician"
      footer={
        <>
          <button type="button" className="btn" onClick={() => setEmergencyOpen(false)}>
            Cancel
          </button>
          <button type="submit" form="emergency-form" className="btn btn-critical">
            <Siren size={14} />
            {isExternalReferral ? 'Log External Transfer' : 'Activate Emergency'}
          </button>
        </>
      }
    >
      <div className="allergy-banner">
        <AlertTriangle size={15} />
        <span>Immediate priority intake — Temporary ID auto-generated if patient is unidentified.</span>
      </div>

      <form id="emergency-form" className="stack" onSubmit={handleSubmit}>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${useTempId ? 'btn-primary' : ''}`}
            onClick={() => setUseTempId(true)}
          >
            Temporary ID (TEMP-ER)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${!useTempId ? 'btn-primary' : ''}`}
            onClick={() => setUseTempId(false)}
          >
            Existing Patient
          </button>
        </div>

        {useTempId ? (
          <div className="field">
            <label className="field-label">Provisional Identifier / Description</label>
            <input
              className="input"
              placeholder="e.g. Unidentified Male ~40y (RTA)"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              autoFocus
            />
          </div>
        ) : (
          <div className="field">
            <label className="field-label">Select Registered Patient</label>
            <select
              className="select"
              value={existingPatientId}
              onChange={(e) => setExistingPatientId(e.target.value)}
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.uhid})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid-2">
          <div className="field">
            <label className="field-label">Triage Priority</label>
            <select className="select" value={triage} onChange={(e) => setTriage(e.target.value as ErCase['triage'])}>
              <option value="P1">P1 — Resuscitation</option>
              <option value="P2">P2 — Emergent</option>
              <option value="P3">P3 — Urgent</option>
              <option value="P4">P4 — Non-Urgent</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">Assigned Bay / Desk</label>
            <select className="select" value={bay} onChange={(e) => setBay(e.target.value)}>
              <option>Bay 1 (Resus)</option>
              <option>Bay 2</option>
              <option>Bay 3</option>
              <option>Bay 4</option>
              <option>Bay 5</option>
              <option>Bay 6</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label">Presenting Emergency / Chief Complaint</label>
          <textarea
            className="textarea"
            placeholder="Describe airway/breathing/circulation, trauma, chest pain, seizure..."
            value={chiefComplaint}
            onChange={(e) => setChiefComplaint(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label">Alert Care Team</label>
          <input className="input" value={careTeam} onChange={(e) => setCareTeam(e.target.value)} />
        </div>

        <label className="row" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={isExternalReferral}
            onChange={(e) => setIsExternalReferral(e.target.checked)}
          />
          <span className="text-sm fw-600">Log as External Referral / Ambulance Transfer</span>
        </label>

        {isExternalReferral && (
          <div className="field">
            <label className="field-label">Receiving External Facility</label>
            <input
              className="input"
              value={externalFacility}
              onChange={(e) => setExternalFacility(e.target.value)}
            />
          </div>
        )}
      </form>
    </ModalDialog>
  );
};
