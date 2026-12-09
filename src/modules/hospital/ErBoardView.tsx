import React, { useState } from 'react';
import { BedDouble, Siren } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const ErBoardView: React.FC = () => {
  const { erCases, patients, beds, updateErDisposition, setEmergencyOpen, openPatientChart } = useClinic();
  const availableBeds = beds.filter((b) => b.status === 'Available');
  const [selectedBedId, setSelectedBedId] = useState(availableBeds[0]?.id ?? '');

  return (
    <div className="stack">
      <PageHeader
        title="Emergency Department (ER)"
        subtitle="4-level triage priority (P1–P4), Bay 1–6 tracking, and one-click ward admission"
        liveIndicator="24×7 Active"
        actions={
          <button type="button" className="btn btn-critical" onClick={() => setEmergencyOpen(true)}>
            <Siren size={14} />
            New ER Arrival
          </button>
        }
      />

      <div className="metric-strip">
        <div className="metric-cell">
          <span className="metric-label">Active ER Cases</span>
          <span className="metric-value critical">{erCases.filter((e) => e.disposition === 'Active').length}</span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">P1 Resuscitation</span>
          <span className="metric-value critical">
            {erCases.filter((e) => e.disposition === 'Active' && e.triage === 'P1').length}
          </span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Available Ward Beds</span>
          <span className="metric-value stable">{availableBeds.length}</span>
        </div>
      </div>

      {availableBeds.length > 0 && (
        <div className="panel-glass">
          <div className="panel-body row-between">
            <span className="text-sm fw-600">Target Bed for ER → Ward Admission</span>
            <select
              className="select"
              style={{ maxWidth: 260 }}
              value={selectedBedId}
              onChange={(e) => setSelectedBedId(e.target.value)}
            >
              {availableBeds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} · {b.ward} (₹{b.dailyTariff}/day)
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Emergency Board">
        <table className="data-table">
          <thead>
            <tr>
              <th>Triage / Patient</th>
              <th>Bay &amp; Arrival</th>
              <th>Complaint &amp; Vitals</th>
              <th>Care Team</th>
              <th>Disposition</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {erCases.map((er) => {
              const pat = patients.find((p) => p.id === er.patientId);
              return (
                <tr key={er.id}>
                  <th>
                    <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                      <StatusBadge
                        tone={
                          er.triage === 'P1'
                            ? 'critical'
                            : er.triage === 'P2'
                            ? 'warning'
                            : 'accent'
                        }
                        live={er.triage === 'P1' && er.disposition === 'Active'}
                      >
                        {er.triage}
                      </StatusBadge>
                      <button
                        type="button"
                        onClick={() => pat && openPatientChart(pat.id)}
                        style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', textAlign: 'left' }}
                      >
                        <div className="fw-600">{pat?.name}</div>
                        <div className="text-xs mono muted">{pat?.uhid}</div>
                      </button>
                    </div>
                  </th>
                  <td>
                    <div className="fw-600 text-sm">{er.bay}</div>
                    <div className="text-xs mono muted">Arrived {er.arrivalTime}</div>
                  </td>
                  <td>
                    <div className="text-sm">{er.chiefComplaint}</div>
                    <div className="text-xs mono muted">
                      BP {er.vitals.bp} · HR {er.vitals.pulse} · SpO2 {er.vitals.spo2}
                    </div>
                  </td>
                  <td className="text-sm">{er.careTeam}</td>
                  <td>
                    <span
                      className={`badge ${
                        er.disposition === 'Active'
                          ? 'badge-critical'
                          : er.disposition === 'Admitted'
                          ? 'badge-accent'
                          : 'badge-stable'
                      }`}
                    >
                      {er.disposition}
                    </span>
                  </td>
                  <td>
                    {er.disposition === 'Active' ? (
                      <div className="row" style={{ flexWrap: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          disabled={!availableBeds.length}
                          onClick={() => updateErDisposition(er.id, 'Admitted', selectedBedId || availableBeds[0]?.id)}
                        >
                          <BedDouble size={12} /> Admit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => updateErDisposition(er.id, 'Discharged')}
                        >
                          Discharge
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => updateErDisposition(er.id, 'Transferred')}
                        >
                          Transfer
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs muted">Closed</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
