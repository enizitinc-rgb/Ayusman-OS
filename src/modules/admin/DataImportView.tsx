import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Upload } from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';

interface ParsedRow {
  id: string;
  name: string;
  age: number;
  sex: 'M' | 'F';
  phone: string;
  bloodGroup: string;
  isDuplicate: boolean;
  action: 'Import' | 'Merge' | 'Skip';
}

const SAMPLE_CSV_ROWS: ParsedRow[] = [
  { id: 'r1', name: 'Ananya Deshmukh', age: 34, sex: 'F', phone: '98450 21874', bloodGroup: 'B+', isDuplicate: true, action: 'Merge' },
  { id: 'r2', name: 'Karthikeya Sharma', age: 49, sex: 'M', phone: '98801 44219', bloodGroup: 'O+', isDuplicate: false, action: 'Import' },
  { id: 'r3', name: 'Nandita Bose', age: 27, sex: 'F', phone: '97390 11852', bloodGroup: 'A-', isDuplicate: false, action: 'Import' },
];

export const DataImportView: React.FC = () => {
  const { importPatientsBatch } = useClinic();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [rows, setRows] = useState<ParsedRow[]>(SAMPLE_CSV_ROWS);

  const handleConfirm = () => {
    const toImport = rows.filter((r) => r.action === 'Import');
    importPatientsBatch(toImport);
    setStep(3);
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div className="page-title-block">
          <h1 className="page-title">Patient Data Import (CSV)</h1>
          <p className="page-subtitle">3-step guided migration with automatic phone/name duplicate detection</p>
        </div>
      </div>

      <div className="row">
        {[1, 2, 3].map((n) => (
          <span key={n} className={`badge ${step === n ? 'badge-accent' : step > n ? 'badge-stable' : ''}`}>
            Step {n}: {n === 1 ? 'Upload CSV' : n === 2 ? 'Review Duplicates' : 'Completed'}
          </span>
        ))}
      </div>

      {step === 1 && (
        <div className="panel">
          <div className="panel-body stack" style={{ alignItems: 'flex-start' }}>
            <p className="text-sm">
              Load a sample clinic migration CSV (`patients_legacy_export.csv`) to preview schema mapping and duplicate detection.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
              <Upload size={14} /> Load Sample CSV (3 Rows)
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="stack">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Parsed CSV Preview">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Age / Sex</th>
                  <th>Phone</th>
                  <th>Duplicate Flag</th>
                  <th>Resolution</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <th className="fw-600">{r.name}</th>
                    <td className="mono">{r.age}/{r.sex}</td>
                    <td className="mono">{r.phone}</td>
                    <td>
                      {r.isDuplicate ? (
                        <span className="badge badge-urgent">
                          <AlertTriangle size={11} /> Existing Phone Match
                        </span>
                      ) : (
                        <span className="badge badge-stable">New Record</span>
                      )}
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 120, height: 28 }}
                        value={r.action}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((x) => (x.id === r.id ? { ...x, action: e.target.value as ParsedRow['action'] } : x))
                          )
                        }
                      >
                        <option value="Import">Import</option>
                        <option value="Merge">Merge</option>
                        <option value="Skip">Skip</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={() => setStep(1)}>
              Back
            </button>
            <button type="button" className="btn btn-primary" onClick={handleConfirm}>
              Execute Import
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="panel">
          <div className="panel-body row-between">
            <div className="row">
              <CheckCircle2 size={18} style={{ color: 'var(--color-stable)' }} />
              <span className="fw-600">CSV batch imported into live Patient Directory and logged to Audit History.</span>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => setStep(1)}>
              Import Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
