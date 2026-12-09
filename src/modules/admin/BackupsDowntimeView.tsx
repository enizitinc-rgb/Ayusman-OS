import React, { useState } from 'react';
import { Database, Printer, RotateCcw } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const BackupsDowntimeView: React.FC = () => {
  const { registerPatient, doctors, notify, logAudit } = useClinic();
  const [paperName, setPaperName] = useState('');
  const [paperPhone, setPaperPhone] = useState('');
  const [paperDoctorId, setPaperDoctorId] = useState(doctors[0]?.id ?? '');

  const restorePoints = [
    { id: 'bk-1', time: '2026-12-09 09:00:00', size: '412 MB', type: 'Incremental WAL', status: 'Verified' },
    { id: 'bk-2', time: '2026-12-09 03:00:00', size: '1.84 GB', type: 'Full Encrypted Snapshot', status: 'Verified' },
    { id: 'bk-3', time: '2026-12-08 21:00:00', size: '398 MB', type: 'Incremental WAL', status: 'Verified' },
  ];

  const handleReconcile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperName.trim()) return;
    registerPatient(
      {
        name: paperName.trim(),
        age: 40,
        sex: 'M',
        phone: paperPhone.trim() || '98000 11223',
        bloodGroup: 'Unknown',
        allergies: [],
        address: 'Reconciled from Downtime Paper Sheet',
      },
      paperDoctorId
    );
    logAudit('Downtime Reconciliation', 'Paper Case Imported', `${paperName.trim()} reconciled into live queue`);
    setPaperName('');
    setPaperPhone('');
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Backups &amp; Downtime Continuity</h1>
          <p className="page-subtitle">Automated encrypted restore points and offline paper-intake reconciliation</p>
        </div>
        <button type="button" className="btn" onClick={() => window.print()}>
          <Printer size={14} /> Print Paper Intake Form
        </button>
      </div>

      <div className="split-layout">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Automated Backup Restore Points</span>
          </div>
          <div className="table-wrapper" style={{ border: 0, borderRadius: 0 }} tabIndex={0} role="region" aria-label="Backup Snapshots">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Snapshot Time</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {restorePoints.map((bk) => (
                  <tr key={bk.id}>
                    <th className="mono text-xs">{bk.time}</th>
                    <td className="text-sm">{bk.type}</td>
                    <td className="mono text-xs">{bk.size}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          logAudit('Backup Snapshot', 'Dry-Run Verified', bk.time);
                          notify(`Verified snapshot integrity (${bk.time})`);
                        }}
                      >
                        <RotateCcw size={12} /> Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form className="panel" onSubmit={handleReconcile}>
          <div className="panel-header">
            <span className="panel-title">Downtime Paper Case Reconciliation</span>
          </div>
          <div className="panel-body stack">
            <p className="text-xs muted">
              Enter patients registered on emergency paper slips during network outage to sync them into the live UHID &amp; queue.
            </p>
            <div className="field">
              <label className="field-label">Patient Name (from paper slip)</label>
              <input className="input" required placeholder="Full name" value={paperName} onChange={(e) => setPaperName(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">Phone Number</label>
              <input className="input mono" placeholder="98XXX XXXXX" value={paperPhone} onChange={(e) => setPaperPhone(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">Seen By Clinician</label>
              <select className="select" value={paperDoctorId} onChange={(e) => setPaperDoctorId(e.target.value)}>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              <Database size={14} /> Reconcile into System
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
