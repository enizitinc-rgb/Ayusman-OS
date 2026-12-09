import React, { useState } from 'react';
import { QrCode, CheckCircle2, UserPlus } from 'lucide-react';
import { SlideOverDrawer } from '../ui/SlideOverDrawer';
import { useClinic } from '../../store/ClinicContext';

export const PatientRegistrationDrawer: React.FC = () => {
  const { registrationOpen, setRegistrationOpen, doctors, registerPatient, openPatientChart } = useClinic();

  const [name, setName] = useState('');
  const [age, setAge] = useState('32');
  const [sex, setSex] = useState<'M' | 'F' | 'O'>('F');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [abhaNumber, setAbhaNumber] = useState('');
  const [abhaVerified, setAbhaVerified] = useState(false);
  const [allergiesText, setAllergiesText] = useState('');
  const [address, setAddress] = useState('');
  const [checkInNow, setCheckInNow] = useState(true);
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? '');

  const simulateAbhaScan = () => {
    setName('Meera Venkataraman');
    setAge('46');
    setSex('F');
    setPhone('98451 67230');
    setBloodGroup('A+');
    setAbhaNumber('91-5504-8129-3762');
    setAbhaVerified(true);
    setAllergiesText('Ibuprofen');
    setAddress('100 Feet Road, Indiranagar, Bengaluru');
  };

  const resetForm = () => {
    setName('');
    setAge('32');
    setSex('F');
    setPhone('');
    setBloodGroup('O+');
    setAbhaNumber('');
    setAbhaVerified(false);
    setAllergiesText('');
    setAddress('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = registerPatient(
      {
        name: name.trim(),
        age: Number(age) || 30,
        sex,
        phone: phone.trim() || '98000 00000',
        bloodGroup,
        abhaNumber: abhaNumber.trim() || undefined,
        abhaVerified,
        allergies: allergiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        address: address.trim() || 'Bengaluru',
      },
      checkInNow ? doctorId : undefined
    );
    resetForm();
    setRegistrationOpen(false);
    openPatientChart(created.id, 'overview');
  };

  return (
    <SlideOverDrawer
      open={registrationOpen}
      onClose={() => setRegistrationOpen(false)}
      title="New Patient Registration"
      subtitle="Standard intake or ABDM Scan & Share demographic auto-fill"
      footer={
        <>
          <button type="button" className="btn" onClick={() => setRegistrationOpen(false)}>
            Cancel
          </button>
          <button type="submit" form="reg-patient-form" className="btn btn-primary">
            <UserPlus size={14} />
            Register Patient
          </button>
        </>
      }
    >
      <div className="sub-surface row-between">
        <div className="stack-sm" style={{ gap: 2 }}>
          <span className="fw-600 text-sm">ABDM Scan &amp; Share (ABHA)</span>
          <span className="text-xs muted">Simulate patient scanning reception desk QR code</span>
        </div>
        <button type="button" className="btn btn-sm btn-primary" onClick={simulateAbhaScan}>
          <QrCode size={14} />
          Simulate Scan
        </button>
      </div>

      {abhaVerified && (
        <div className="info-banner">
          <CheckCircle2 size={15} style={{ color: 'var(--color-stable)' }} />
          <span>
            ABHA Verified · <strong className="mono">{abhaNumber}</strong> auto-populated via ABDM gateway.
          </span>
        </div>
      )}

      <form id="reg-patient-form" className="stack" onSubmit={handleSubmit}>
        <div className="field">
          <label className="field-label">Full Name *</label>
          <input
            className="input"
            required
            placeholder="Patient full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid-3">
          <div className="field">
            <label className="field-label">Age (Yrs)</label>
            <input className="input mono" type="number" min={0} max={120} value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Sex</label>
            <select className="select" value={sex} onChange={(e) => setSex(e.target.value as 'M' | 'F' | 'O')}>
              <option value="F">Female</option>
              <option value="M">Male</option>
              <option value="O">Other</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">Blood Group</label>
            <select className="select" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Unknown'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label">Mobile Number *</label>
            <input
              className="input mono"
              required
              placeholder="98450 XXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label">ABHA Number (14-digit)</label>
            <input
              className="input mono"
              placeholder="91-XXXX-XXXX-XXXX"
              value={abhaNumber}
              onChange={(e) => setAbhaNumber(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label">Known Allergies (comma-separated)</label>
          <input
            className="input"
            placeholder="e.g. Penicillin, Sulfa drugs"
            value={allergiesText}
            onChange={(e) => setAllergiesText(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label">Address</label>
          <input className="input" placeholder="Locality, City" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>

        <div className="sub-surface stack-sm">
          <label className="row" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={checkInNow} onChange={(e) => setCheckInNow(e.target.checked)} />
            <span className="fw-600 text-sm">Check in immediately as Walk-in</span>
          </label>
          {checkInNow && (
            <div className="field">
              <label className="field-label">Assign Clinician</label>
              <select className="select" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} · {d.department} ({d.room})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </form>
    </SlideOverDrawer>
  );
};
