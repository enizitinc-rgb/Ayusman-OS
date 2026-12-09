import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const FacilitySetupView: React.FC = () => {
  const { branches, doctors, beds, activeBranchId, addDoctor } = useClinic();
  const [tab, setTab] = useState<'branches' | 'doctors' | 'rooms' | 'fees'>('branches');

  const [docName, setDocName] = useState('');
  const [docDept, setDocDept] = useState('Paediatrics');
  const [docRoom, setDocRoom] = useState('OPD-108');
  const [docFee, setDocFee] = useState('750');

  const handleAddDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;
    addDoctor({
      name: docName.trim(),
      specialty: docDept,
      department: docDept,
      room: docRoom,
      fee: Number(docFee) || 700,
      revenueSharePct: 70,
      available: true,
      branchId: activeBranchId,
      hprId: `HPR-29-${Math.floor(10000 + Math.random() * 89999)}`,
    });
    setDocName('');
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Facility Setup &amp; Configuration</h1>
          <p className="page-subtitle">Branches, operating hours, departments, rooms/beds, clinicians, and fee schedules</p>
        </div>
      </div>

      <div className="tab-bar">
        <button type="button" className={`tab-btn ${tab === 'branches' ? 'active' : ''}`} onClick={() => setTab('branches')}>
          Branches &amp; Hours
        </button>
        <button type="button" className={`tab-btn ${tab === 'doctors' ? 'active' : ''}`} onClick={() => setTab('doctors')}>
          Doctors &amp; Specialties
        </button>
        <button type="button" className={`tab-btn ${tab === 'rooms' ? 'active' : ''}`} onClick={() => setTab('rooms')}>
          Rooms &amp; Beds
        </button>
        <button type="button" className={`tab-btn ${tab === 'fees' ? 'active' : ''}`} onClick={() => setTab('fees')}>
          Fee Schedules
        </button>
      </div>

      {tab === 'branches' && (
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Branches">
          <table className="data-table">
            <thead>
              <tr>
                <th>Branch</th>
                <th>City</th>
                <th>HFR ID</th>
                <th>Operating Hours</th>
                <th>ABDM Scan &amp; Share</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b) => (
                <tr key={b.id}>
                  <th className="fw-600">{b.name}</th>
                  <td>{b.city}</td>
                  <td className="mono">{b.hfrId}</td>
                  <td className="mono text-xs">{b.hours}</td>
                  <td>
                    <span className={`badge ${b.abdmScanShareEnabled ? 'badge-stable' : ''}`}>
                      {b.abdmScanShareEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="stack">
          <form className="panel" onSubmit={handleAddDoctor}>
            <div className="panel-body row">
              <input className="input" style={{ flex: 1 }} placeholder="Dr. Full Name" value={docName} onChange={(e) => setDocName(e.target.value)} />
              <input className="input" style={{ width: 160 }} placeholder="Department" value={docDept} onChange={(e) => setDocDept(e.target.value)} />
              <input className="input mono" style={{ width: 110 }} placeholder="Room" value={docRoom} onChange={(e) => setDocRoom(e.target.value)} />
              <input className="input mono" style={{ width: 90 }} type="number" placeholder="Fee ₹" value={docFee} onChange={(e) => setDocFee(e.target.value)} />
              <button type="submit" className="btn btn-primary">
                <Plus size={14} /> Add Doctor
              </button>
            </div>
          </form>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Doctors">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Clinician</th>
                  <th>Department</th>
                  <th>Room</th>
                  <th>HPR ID</th>
                  <th>OPD Fee (₹)</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d.id}>
                    <th className="fw-600">{d.name}</th>
                    <td>{d.department}</td>
                    <td className="mono">{d.room}</td>
                    <td className="mono text-xs">{d.hprId}</td>
                    <td className="mono">₹{d.fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'rooms' && (
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Beds and Tariffs">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bed Code</th>
                <th>Ward</th>
                <th>Daily Tariff (₹)</th>
                <th>Current State</th>
              </tr>
            </thead>
            <tbody>
              {beds.map((b) => (
                <tr key={b.id}>
                  <th className="mono fw-600">{b.code}</th>
                  <td>{b.ward}</td>
                  <td className="mono">₹{b.dailyTariff.toLocaleString('en-IN')}</td>
                  <td><span className="badge">{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'fees' && (
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Fee Schedule">
          <table className="data-table">
            <thead>
              <tr>
                <th>Service / Procedure</th>
                <th>Category</th>
                <th>GST (%)</th>
                <th>Standard Tariff (₹)</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'General Medicine OPD Consultation', cat: 'Consultation', gst: 0, amt: 650 },
                { name: 'Specialist Cardiology Consultation', cat: 'Consultation', gst: 0, amt: 1100 },
                { name: '12-Lead ECG', cat: 'Procedure', gst: 0, amt: 450 },
                { name: 'CBC + CRP Diagnostic Panel', cat: 'Lab', gst: 0, amt: 750 },
                { name: 'ICU Daily Bed & Nursing Charge', cat: 'Bed Tariff', gst: 0, amt: 8500 },
              ].map((row) => (
                <tr key={row.name}>
                  <th className="fw-600">{row.name}</th>
                  <td>{row.cat}</td>
                  <td className="mono">{row.gst}%</td>
                  <td className="mono fw-600">₹{row.amt.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
