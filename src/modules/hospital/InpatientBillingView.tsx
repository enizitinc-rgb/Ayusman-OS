import React, { useState } from 'react';
import { Lock, Plus, Wallet } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

export const InpatientBillingView: React.FC = () => {
  const { admissions, patients, beds, addIpdCharge, addIpdDeposit } = useClinic();
  const [selectedId, setSelectedId] = useState(admissions[0]?.id ?? '');
  const [chargeDesc, setChargeDesc] = useState('Specialist Bedside Round');
  const [chargeAmt, setChargeAmt] = useState('1200');
  const [depositAmt, setDepositAmt] = useState('10000');

  const adm = admissions.find((a) => a.id === selectedId) ?? admissions[0];
  const pat = adm ? patients.find((p) => p.id === adm.patientId) : undefined;
  const bed = adm ? beds.find((b) => b.id === adm.bedId) : undefined;

  const gross = adm ? adm.folioCharges.reduce((s, c) => s + Math.round(c.amount * (1 + c.gstPct / 100)), 0) : 0;
  const netPayable = adm ? Math.max(0, gross - adm.advanceDeposit) : 0;

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Inpatient Billing (IPD Folio)</h1>
          <p className="page-subtitle">Running bed tariffs, procedures, medicines, and lab charges against advance deposits</p>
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

      {adm && (
        <>
          <div className="metric-strip">
            <div className="metric-cell">
              <span className="metric-label">Running Gross</span>
              <span className="metric-value">₹{gross.toLocaleString('en-IN')}</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Advance Collected</span>
              <span className="metric-value stable">₹{adm.advanceDeposit.toLocaleString('en-IN')}</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Net Payable</span>
              <span className="metric-value urgent">₹{netPayable.toLocaleString('en-IN')}</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Folio State</span>
              <span className="metric-value">{adm.folioLocked ? 'Locked' : 'Open'}</span>
            </div>
          </div>

          <div className="split-layout">
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="IPD Running Folio">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description ({pat?.name} · {bed?.code ?? adm.ward})</th>
                    <th>GST</th>
                    <th>Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {adm.folioCharges.map((c) => (
                    <tr key={c.id}>
                      <th><span className="badge">{c.category}</span></th>
                      <td>{c.description}</td>
                      <td className="mono">{c.gstPct}%</td>
                      <td className="mono fw-600">₹{c.amount.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="stack">
              <div className="panel">
                <div className="panel-header">
                  <span className="panel-title">Post Charge to Folio</span>
                  {adm.folioLocked && (
                    <span className="badge badge-critical">
                      <Lock size={11} /> Locked on Discharge
                    </span>
                  )}
                </div>
                <div className="panel-body stack">
                  <input
                    className="input"
                    disabled={adm.folioLocked}
                    value={chargeDesc}
                    onChange={(e) => setChargeDesc(e.target.value)}
                  />
                  <input
                    className="input mono"
                    type="number"
                    disabled={adm.folioLocked}
                    value={chargeAmt}
                    onChange={(e) => setChargeAmt(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={adm.folioLocked}
                    onClick={() =>
                      addIpdCharge(adm.id, {
                        category: 'Procedure',
                        description: chargeDesc,
                        amount: Number(chargeAmt) || 0,
                        gstPct: 0,
                      })
                    }
                  >
                    <Plus size={14} /> Add Folio Charge
                  </button>
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <span className="panel-title">Collect Advance / Settlement</span>
                </div>
                <div className="panel-body stack">
                  <input
                    className="input mono"
                    type="number"
                    value={depositAmt}
                    onChange={(e) => setDepositAmt(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => addIpdDeposit(adm.id, Number(depositAmt) || 0)}
                  >
                    <Wallet size={14} /> Record Deposit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
