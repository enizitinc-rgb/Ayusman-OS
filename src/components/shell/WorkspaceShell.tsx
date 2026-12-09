import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  FlaskConical,
  HeartPulse,
  History,
  Layers,
  Menu,
  Pill,
  QrCode,
  Receipt,
  Scissors,
  Search,
  Server,
  ShieldCheck,
  Siren,
  Stethoscope,
  Upload,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useClinic } from '../../store/ClinicContext';
import { AppMode, NavRoute, StaffRole } from '../../types/clinical';

interface NavEntry {
  id: NavRoute;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
  critical?: boolean;
}

const ROLES: StaffRole[] = [
  'Reception',
  'Doctor',
  'Nurse',
  'Lab / Pharmacy',
  'Billing / TPA',
  'Facility Admin',
  'SaaS Super Admin',
];

export const WorkspaceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    mode,
    setMode,
    route,
    setRoute,
    activeBranchId,
    setActiveBranchId,
    activeRole,
    setActiveRole,
    branches,
    patients,
    queue,
    erCases,
    labs,
    prescriptions,
    handovers,
    admissions,
    currentTenant,
    openPatientChart,
    setRegistrationOpen,
    setEmergencyOpen,
    toasts,
  } = useClinic();

  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showProtoStrip, setShowProtoStrip] = useState(true);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return patients
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.uhid.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          (p.abhaNumber && p.abhaNumber.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [patients, searchQuery]);

  const waitingCount = queue.filter((q) => q.status !== 'Completed').length;
  const activeErCount = erCases.filter((e) => e.disposition === 'Active').length;
  const pendingRxCount = prescriptions.filter((r) => r.signed && !r.dispensed).length;
  const abnormalLabs = labs.filter((l) => l.abnormal && !l.reviewedByDoctor).length;
  const unackHandovers = handovers.filter((h) => !h.acknowledgedBy).length;
  const activeAdmissionsCount = admissions.filter((a) => a.status === 'Active').length;

  const clinicNav: NavEntry[] = [
    { id: 'queue', label: 'Waiting Queue', icon: <Users size={15} />, badge: waitingCount },
    { id: 'appointments', label: 'Appointments', icon: <CalendarDays size={15} /> },
    { id: 'billing', label: mode === 'clinic' ? 'Billing & Receipts' : 'Consolidated Billing', icon: <Receipt size={15} /> },
  ];

  const polyclinicNav: NavEntry[] = [
    { id: 'shared-reception', label: 'Shared Reception', icon: <Stethoscope size={15} /> },
    { id: 'dept-schedules', label: 'Dept Schedules', icon: <CalendarDays size={15} /> },
    { id: 'lab-results', label: 'Tests & Results', icon: <FlaskConical size={15} />, badge: abnormalLabs || undefined, critical: abnormalLabs > 0 },
    { id: 'doctor-payouts', label: 'Doctor Payouts', icon: <Wallet size={15} /> },
    ...(currentTenant.modules.pharmacy
      ? [{ id: 'pharmacy' as NavRoute, label: 'Pharmacy', icon: <Pill size={15} />, badge: pendingRxCount || undefined }]
      : []),
    { id: 'urgent-handover', label: 'Urgent Handover', icon: <AlertOctagon size={15} />, badge: unackHandovers || undefined, critical: unackHandovers > 0 },
  ];

  const hospitalNav: NavEntry[] = [
    { id: 'er-board', label: 'Emergency (ER)', icon: <Siren size={15} />, badge: activeErCount || undefined, critical: activeErCount > 0 },
    { id: 'admissions-beds', label: 'Admissions & Beds', icon: <BedDouble size={15} />, badge: activeAdmissionsCount },
    { id: 'nursing-worklist', label: 'Ward & Nursing', icon: <HeartPulse size={15} /> },
    { id: 'ipd-billing', label: 'Inpatient Billing', icon: <Receipt size={15} /> },
    { id: 'tpa-claims', label: 'Insurance & TPA', icon: <ShieldCheck size={15} /> },
    { id: 'discharge', label: 'Discharge', icon: <ClipboardCheck size={15} /> },
    ...(currentTenant.modules.operatingTheatre
      ? [{ id: 'operating-theatre' as NavRoute, label: 'Operating Theatre', icon: <Scissors size={15} /> }]
      : []),
    { id: 'lis-pacs', label: 'LIS & PACS', icon: <Server size={15} /> },
  ];

  const adminNav: NavEntry[] = [
    { id: 'facility-setup', label: 'Facility Setup', icon: <Building2 size={15} /> },
    { id: 'staff-rbac', label: 'Staff & RBAC', icon: <Users size={15} /> },
    { id: 'reports-exports', label: 'Reports & CSV', icon: <FileSpreadsheet size={15} /> },
    { id: 'data-import', label: 'Data Import', icon: <Upload size={15} /> },
    { id: 'audit-history', label: 'Audit History', icon: <History size={15} /> },
    { id: 'backups-downtime', label: 'Backups & Downtime', icon: <Database size={15} /> },
    { id: 'abdm-settings', label: 'ABDM Settings', icon: <QrCode size={15} /> },
    { id: 'saas-admin', label: 'SaaS Admin', icon: <Layers size={15} /> },
  ];

  const go = (id: NavRoute) => {
    setRoute(id);
    setMobileRailOpen(false);
  };

  const renderGroup = (title: string, items: NavEntry[]) => (
    <div>
      <div className="rail-group-label">{title}</div>
      <div className="rail-list">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rail-item ${route === item.id ? 'active' : ''}`}
            onClick={() => go(item.id)}
          >
            <span className="rail-item-left">
              {item.icon}
              <span>{item.label}</span>
            </span>
            {item.badge !== undefined && (
              <span className={`rail-count ${item.critical ? 'critical' : ''}`}>{item.badge}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      {mobileRailOpen && (
        <div className="rail-mobile-backdrop" onClick={() => setMobileRailOpen(false)} />
      )}

      <nav className={`nav-rail no-print ${mobileRailOpen ? 'mobile-open' : ''}`} aria-label="Primary navigation">
        <div className="rail-brand">
          <div className="brand-mark">
            <div className="brand-icon">
              <Activity size={15} />
            </div>
            <span className="brand-title">Ayusman OS</span>
          </div>
          <span className="brand-mode-pill">{mode.toUpperCase()}</span>
        </div>

        <div className="rail-sections">
          {renderGroup('Clinic Desk', clinicNav)}
          {(mode === 'polyclinic' || mode === 'hospital') && renderGroup('Polyclinic', polyclinicNav)}
          {mode === 'hospital' && renderGroup('Hospital IPD & ER', hospitalNav)}
          {renderGroup('Organization & SaaS', adminNav)}
        </div>

        <div className="rail-footer">
          <span className="mono">{currentTenant.tier}</span>
          <span className="mono">33 Modules</span>
        </div>
      </nav>

      <div className="workspace-column">
        <header className="command-topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-icon mobile-menu-btn"
              aria-label="Open navigation"
              onClick={() => setMobileRailOpen(true)}
            >
              <Menu size={16} />
            </button>

            <div className="global-search-wrap">
              <Search size={14} className="global-search-icon" />
              <input
                type="search"
                className="global-search-input"
                placeholder="Search Name / Phone / UHID / ABHA..."
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="search-results-popover">
                  {searchResults.length === 0 ? (
                    <div style={{ padding: 12 }} className="row-between text-sm muted">
                      <span>No matching patient</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onMouseDown={() => setRegistrationOpen(true)}
                      >
                        + Register
                      </button>
                    </div>
                  ) : (
                    searchResults.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="search-result-row"
                        onMouseDown={() => {
                          openPatientChart(p.id, 'overview');
                          setSearchQuery('');
                        }}
                      >
                        <div>
                          <div className="fw-600 text-sm">{p.name}</div>
                          <div className="text-xs mono muted">
                            {p.uhid} · {p.phone}
                          </div>
                        </div>
                        <span className="badge">Chart</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button type="button" className="btn btn-sm" onClick={() => setRegistrationOpen(true)}>
              <UserPlus size={14} />
              New Patient
            </button>
          </div>

          <div className="topbar-right">
            <div className="mode-switcher" role="group" aria-label="Workspace mode">
              {(['clinic', 'polyclinic', 'hospital'] as AppMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`mode-btn ${mode === m ? 'active' : ''}`}
                  onClick={() => setMode(m)}
                >
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>

            <button type="button" className="btn btn-sm btn-critical" onClick={() => setEmergencyOpen(true)}>
              <Siren size={14} />
              Emergency
            </button>

            <select
              className="topbar-select"
              aria-label="Active branch"
              value={activeBranchId}
              onChange={(e) => setActiveBranchId(e.target.value)}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              className="topbar-select"
              aria-label="Active staff role"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as StaffRole)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </header>

        {showProtoStrip && (
          <div className="prototype-strip no-print">
            <span>Prototype Dataset · Sample Indian Clinical Records</span>
            <button
              type="button"
              className="btn btn-sm"
              style={{ height: 22, padding: '0 6px', fontSize: 11 }}
              onClick={() => setShowProtoStrip(false)}
              aria-label="Dismiss notice"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <main className="work-canvas">{children}</main>
      </div>

      {toasts.length > 0 && (
        <div className="toast-container no-print" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className="toast">
              <CheckCircle2 size={15} className="toast-icon" aria-hidden="true" />
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
