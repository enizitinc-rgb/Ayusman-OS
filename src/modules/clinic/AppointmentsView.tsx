import React, { useState } from 'react';
import { CalendarPlus, Check, X } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00'];

export const AppointmentsView: React.FC = () => {
  const {
    appointments,
    patients,
    doctors,
    activeBranchId,
    bookAppointment,
    updateAppointmentStatus,
    addWalkIn,
    openPatientChart,
  } = useClinic();

  const [selectedSlot, setSelectedSlot] = useState('11:30');
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? '');
  const [reason, setReason] = useState('');

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === doctorId) ?? doctors[0];
    bookAppointment({
      patientId,
      doctorId: doc.id,
      department: doc.department,
      slot: selectedSlot,
      date: '2026-12-09',
      reason: reason.trim() || 'Scheduled Consultation',
      branchId: activeBranchId,
    });
    setReason('');
  };

  return (
    <div className="stack">
      <PageHeader
        title="Appointments & Walk-ins"
        subtitle="Today · 09 Dec 2026 · Select an open slot to book or check in arriving patients"
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => addWalkIn(patientId, doctorId, 'Walk-in')}
          >
            + Quick Walk-in
          </button>
        }
      />

      <div className="split-layout">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Day Schedule Slots</span>
            <span className="text-xs mono muted">{appointments.length} booked</span>
          </div>
          <div className="panel-body stack-sm">
            {TIME_SLOTS.map((slot) => {
              const slotApts = appointments.filter((a) => a.slot === slot);
              return (
                <div
                  key={slot}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px minmax(0, 1fr)',
                    gap: 10,
                    padding: '8px 0',
                    borderBottom: '1px solid var(--color-border)',
                    alignItems: 'start',
                  }}
                >
                  <button
                    type="button"
                    className={`btn btn-sm mono ${selectedSlot === slot ? 'btn-primary' : ''}`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                  </button>
                  <div className="stack-sm">
                    {slotApts.length === 0 ? (
                      <div className="row-between">
                        <span className="text-sm muted">Open slot</span>
                        <button type="button" className="btn btn-sm" onClick={() => setSelectedSlot(slot)}>
                          Select Slot
                        </button>
                      </div>
                    ) : (
                      slotApts.map((a) => {
                        const pat = patients.find((p) => p.id === a.patientId);
                        const doc = doctors.find((d) => d.id === a.doctorId);
                        return (
                          <div
                            key={a.id}
                            className="sub-surface"
                          >
                            <div className="row-between">
                              <div>
                                <button
                                  type="button"
                                  onClick={() => pat && openPatientChart(pat.id)}
                                  style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer' }}
                                  className="fw-600 text-sm"
                                >
                                  {pat?.name}
                                </button>
                                <div className="text-xs muted">
                                  {doc?.name} · {a.reason}
                                </div>
                              </div>
                              <div className="row">
                                <StatusBadge
                                  tone={
                                    a.status === 'Booked'
                                      ? 'info'
                                      : a.status === 'Cancelled'
                                      ? 'critical'
                                      : 'stable'
                                  }
                                >
                                  {a.status}
                                </StatusBadge>
                                {a.status === 'Booked' && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-primary"
                                      onClick={() => updateAppointmentStatus(a.id, 'Checked In')}
                                    >
                                      <Check size={12} />
                                      Check In
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm"
                                      onClick={() => updateAppointmentStatus(a.id, 'Cancelled')}
                                      aria-label="Cancel appointment"
                                    >
                                      <X size={12} />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <form className="panel" onSubmit={handleBook}>
          <div className="panel-header">
            <span className="panel-title">Book Slot · {selectedSlot}</span>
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
            <div className="field">
              <label className="field-label">Doctor</label>
              <select className="select" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} · {d.department}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Slot</label>
              <select className="select mono" value={selectedSlot} onChange={(e) => setSelectedSlot(e.target.value)}>
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Visit Reason</label>
              <input
                className="input"
                placeholder="e.g. Follow-up, Vaccination, ECG Review"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <CalendarPlus size={14} />
              Confirm Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
