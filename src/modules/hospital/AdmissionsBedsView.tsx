import React, { useState } from 'react';
import { ArrowRightLeft, BedDouble, Sparkles } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { Bed } from '../../types/clinical';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const AdmissionsBedsView: React.FC = () => {
  const {
    beds,
    patients,
    doctors,
    admissions,
    admitPatientToBed,
    transferBed,
    setBedStatus,
    openPatientChart,
  } = useClinic();

  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? '');
  const [diagnosis, setDiagnosis] = useState('Acute Febrile Illness for IV Antibiotics');
  const [advanceDeposit, setAdvanceDeposit] = useState('15000');
  const [transferTargetBedId, setTransferTargetBedId] = useState('');

  const wards: Bed['ward'][] = ['ICU', 'General Ward', 'Private Rooms'];
  const availableBeds = beds.filter((b) => b.status === 'Available');

  const handleAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBed || selectedBed.status !== 'Available') return;
    admitPatientToBed({
      patientId,
      bedId: selectedBed.id,
      doctorId,
      diagnosis,
      advanceDeposit: Number(advanceDeposit) || 0,
    });
    setSelectedBed(null);
  };

  return (
    <div className="stack">
      <PageHeader
        title="Admissions & Ward Bed Map"
        subtitle="Select an Available bed to admit, an Occupied bed to transfer or open chart, or a Cleaning bed to mark ready"
      />

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Available</span>
          <span className="metric-value stable">{beds.filter((b) => b.status === 'Available').length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Occupied</span>
          <span className="metric-value">{beds.filter((b) => b.status === 'Occupied').length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Cleaning</span>
          <span className="metric-value urgent">{beds.filter((b) => b.status === 'Cleaning').length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Reserved</span>
          <span className="metric-value">{beds.filter((b) => b.status === 'Reserved').length}</span>
        </div>
      </div>

      <div className="split-layout">
        <div className="stack">
          {wards.map((ward) => (
            <div key={ward} className="panel">
              <div className="panel-header">
                <span className="panel-title">{ward}</span>
                <span className="text-xs mono muted">
                  {beds.filter((b) => b.ward === ward && b.status === 'Occupied').length}/
                  {beds.filter((b) => b.ward === ward).length} occupied
                </span>
              </div>
              <div className="panel-body grid-3">
                {beds
                  .filter((b) => b.ward === ward)
                  .map((bed) => {
                    const pat = bed.patientId ? patients.find((p) => p.id === bed.patientId) : undefined;
                    return (
                      <button
                        key={bed.id}
                        type="button"
                        className={`bed-card ${bed.status.toLowerCase()}`}
                        onClick={() => setSelectedBed(bed)}
                      >
                        <div className="row-between" style={{ width: '100%' }}>
                          <span className="mono fw-600">{bed.code}</span>
                          <StatusBadge
                            tone={
                              bed.status === 'Available'
                                ? 'stable'
                                : bed.status === 'Occupied'
                                ? 'accent'
                                : bed.status === 'Cleaning'
                                ? 'urgent'
                                : 'neutral'
                            }
                          >
                            {bed.status}
                          </StatusBadge>
                        </div>
                        <div className="text-sm fw-600">{pat ? pat.name : 'Unoccupied'}</div>
                        <div className="text-xs mono muted">₹{bed.dailyTariff.toLocaleString('en-IN')}/day</div>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              {selectedBed ? `Bed Action · ${selectedBed.code} (${selectedBed.ward})` : 'Select a Bed'}
            </span>
          </div>
          <div className="panel-body">
            {!selectedBed ? (
              <p className="text-sm muted">Click any bed card on the left to admit, transfer, or update housekeeping status.</p>
            ) : selectedBed.status === 'Available' ? (
              <form className="stack" onSubmit={handleAdmit}>
                <div className="field">
                  <label className="field-label">Patient to Admit</label>
                  <select className="select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.uhid})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Admitting Consultant</label>
                  <select className="select" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Admission Diagnosis</label>
                  <input className="input" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
                </div>
                <div className="field">
                  <label className="field-label">Initial Advance Deposit (₹)</label>
                  <input className="input mono" type="number" value={advanceDeposit} onChange={(e) => setAdvanceDeposit(e.target.value)} />
                </div>
                <div className="row">
                  <button type="submit" className="btn btn-primary">
                    <BedDouble size={14} /> Confirm Admission
                  </button>
                  <button type="button" className="btn" onClick={() => setBedStatus(selectedBed.id, 'Reserved')}>
                    Reserve Bed
                  </button>
                </div>
              </form>
            ) : selectedBed.status === 'Occupied' ? (
              <div className="stack">
                {(() => {
                  const adm = admissions.find((a) => a.id === selectedBed.admissionId);
                  const pat = patients.find((p) => p.id === selectedBed.patientId);
                  return (
                    <>
                      <div className="fw-600">{pat?.name}</div>
                      <div className="text-xs mono muted">{adm?.ipdNo} · {adm?.diagnosis}</div>
                      {pat && (
                        <button type="button" className="btn btn-primary" onClick={() => openPatientChart(pat.id, 'ipd-orders')}>
                          Open Chart &amp; IPD Orders
                        </button>
                      )}
                      {adm && availableBeds.length > 0 && (
                        <div className="stack-sm" style={{ paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
                          <label className="field-label">Transfer to Available Bed</label>
                          <select
                            className="select"
                            value={transferTargetBedId || availableBeds[0].id}
                            onChange={(e) => setTransferTargetBedId(e.target.value)}
                          >
                            {availableBeds.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.code} ({b.ward})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn"
                            onClick={() => {
                              transferBed(adm.id, transferTargetBedId || availableBeds[0].id);
                              setSelectedBed(null);
                            }}
                          >
                            <ArrowRightLeft size={14} /> Transfer Patient
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="stack">
                <p className="text-sm">
                  Current status: <strong>{selectedBed.status}</strong>. Mark available once housekeeping turnover is verified.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setBedStatus(selectedBed.id, 'Available');
                    setSelectedBed(null);
                  }}
                >
                  <Sparkles size={14} /> Mark Bed Available
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
