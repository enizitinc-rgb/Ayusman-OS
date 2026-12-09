import React from 'react';
import { Printer, CheckCircle2 } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import { useClinic } from '../../store/ClinicContext';

export const PrescriptionPrintModal: React.FC = () => {
  const { printRxId, setPrintRxId, prescriptions, patients, branches, activeBranchId } = useClinic();
  const rx = prescriptions.find((r) => r.id === printRxId);
  const patient = rx ? patients.find((p) => p.id === rx.patientId) : undefined;
  const branch = branches.find((b) => b.id === activeBranchId) ?? branches[0];

  return (
    <ModalDialog
      open={Boolean(rx)}
      onClose={() => setPrintRxId(null)}
      title="Prescription Print Preview (A5 / A4)"
      subtitle={rx ? `${rx.id} · Signed ${rx.signedAt ?? rx.date}` : undefined}
      footer={
        <>
          <button type="button" className="btn" onClick={() => setPrintRxId(null)}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={14} />
            Print Rx
          </button>
        </>
      }
    >
      {rx && patient && (
        <div
          className="panel"
          style={{
            padding: 18,
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <div className="row-between" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 10 }}>
            <div>
              <h3 style={{ fontSize: 16 }}>Ayusman OS Multi-Specialty Hospital</h3>
              <div className="text-xs muted">
                {branch.name}, {branch.city} · HFR: <span className="mono">{branch.hfrId}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="fw-600 text-sm">{rx.doctorName}</div>
              <div className="text-xs mono muted">{rx.date}</div>
            </div>
          </div>

          <div
            className="grid-2"
            style={{
              padding: '10px 0',
              borderBottom: '1px solid var(--color-border)',
              fontSize: 12,
            }}
          >
            <div>
              <strong>Patient:</strong> {patient.name} ({patient.age}/{patient.sex})
            </div>
            <div>
              <strong>UHID:</strong> <span className="mono">{patient.uhid}</span>
            </div>
            <div>
              <strong>ABHA:</strong> <span className="mono">{patient.abhaNumber ?? 'Not Linked'}</span>
            </div>
            <div>
              <strong>Diagnosis:</strong> {rx.diagnosis}
            </div>
          </div>

          {patient.allergies.length > 0 && (
            <div className="allergy-banner" style={{ marginTop: 10 }}>
              Allergies: {patient.allergies.join(', ')}
            </div>
          )}

          <div style={{ marginTop: 12 }}>
            <div className="fw-600 text-sm" style={{ marginBottom: 6 }}>
              Rx — Prescribed Medications
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Timing</th>
                  </tr>
                </thead>
                <tbody>
                  {rx.medications.map((m) => (
                    <tr key={m.id}>
                      <th className="fw-600">{m.drug}</th>
                      <td className="mono">{m.dosage}</td>
                      <td className="mono">{m.frequency}</td>
                      <td className="mono">{m.duration}</td>
                      <td>{m.instruction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div
            className="row-between"
            style={{ marginTop: 16, paddingTop: 10, borderTop: '1px solid var(--color-border)', fontSize: 12 }}
          >
            <div className="row" style={{ gap: 6 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--color-stable)' }} />
              <span>
                Digitally Signed by <strong>{rx.doctorName}</strong>
              </span>
            </div>
            <span className="mono muted">{rx.signedAt}</span>
          </div>
        </div>
      )}
    </ModalDialog>
  );
};
