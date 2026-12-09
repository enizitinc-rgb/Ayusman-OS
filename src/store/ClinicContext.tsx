import React, { createContext, useContext, useState } from 'react';
import {
  Admission,
  AppMode,
  Appointment,
  AuditEntry,
  Bed,
  BedStatus,
  Bill,
  BillLineItem,
  Branch,
  ConsultationNote,
  Doctor,
  DoctorPayoutSettlement,
  ErCase,
  ExternalReferral,
  InpatientOrder,
  InternalReferral,
  LabOrder,
  LisPacsFeed,
  MedicationItem,
  NavRoute,
  OtCase,
  Patient,
  PharmacyItem,
  Prescription,
  QueueItem,
  StaffMember,
  StaffRole,
  TenantOrg,
  TpaClaim,
  UrgentHandover,
  Vitals,
} from '../types/clinical';
import {
  SEED_ADMISSIONS,
  SEED_APPOINTMENTS,
  SEED_AUDIT,
  SEED_BEDS,
  SEED_BILLS,
  SEED_BRANCHES,
  SEED_DOCTORS,
  SEED_ER_CASES,
  SEED_HANDOVERS,
  SEED_IPD_ORDERS,
  SEED_LABS,
  SEED_LIS_PACS,
  SEED_NOTES,
  SEED_OT_CASES,
  SEED_PATIENTS,
  SEED_PHARMACY,
  SEED_PRESCRIPTIONS,
  SEED_QUEUE,
  SEED_REFERRALS,
  SEED_STAFF,
  SEED_TENANTS,
  SEED_TPA_CLAIMS,
} from '../data/seedData';

export interface RolePermissions {
  [role: string]: {
    opd: boolean;
    billing: boolean;
    ipd: boolean;
    pharmacyLab: boolean;
    admin: boolean;
  };
}

const DEFAULT_RBAC: RolePermissions = {
  Reception: { opd: true, billing: true, ipd: false, pharmacyLab: false, admin: false },
  Doctor: { opd: true, billing: false, ipd: true, pharmacyLab: true, admin: false },
  Nurse: { opd: true, billing: false, ipd: true, pharmacyLab: false, admin: false },
  'Lab / Pharmacy': { opd: false, billing: true, ipd: false, pharmacyLab: true, admin: false },
  'Billing / TPA': { opd: false, billing: true, ipd: true, pharmacyLab: false, admin: false },
  'Facility Admin': { opd: true, billing: true, ipd: true, pharmacyLab: true, admin: true },
  'SaaS Super Admin': { opd: true, billing: true, ipd: true, pharmacyLab: true, admin: true },
};

interface ToastMsg {
  id: string;
  text: string;
}

interface ClinicContextValue {
  mode: AppMode;
  setMode: (m: AppMode) => void;
  route: NavRoute;
  setRoute: (r: NavRoute) => void;
  activeBranchId: string;
  setActiveBranchId: (id: string) => void;
  activeRole: StaffRole;
  setActiveRole: (r: StaffRole) => void;
  activePatientId: string | null;
  openPatientChart: (patientId: string, initialTab?: string) => void;
  closePatientChart: () => void;
  chartInitialTab: string;
  registrationOpen: boolean;
  setRegistrationOpen: (v: boolean) => void;
  emergencyOpen: boolean;
  setEmergencyOpen: (v: boolean) => void;
  printRxId: string | null;
  setPrintRxId: (id: string | null) => void;

  // Data
  branches: Branch[];
  doctors: Doctor[];
  patients: Patient[];
  queue: QueueItem[];
  appointments: Appointment[];
  notes: ConsultationNote[];
  prescriptions: Prescription[];
  bills: Bill[];
  referrals: InternalReferral[];
  externalReferrals: ExternalReferral[];
  labs: LabOrder[];
  pharmacy: PharmacyItem[];
  handovers: UrgentHandover[];
  erCases: ErCase[];
  beds: Bed[];
  admissions: Admission[];
  ipdOrders: InpatientOrder[];
  tpaClaims: TpaClaim[];
  otCases: OtCase[];
  lisFeeds: LisPacsFeed[];
  staff: StaffMember[];
  rbac: RolePermissions;
  tenants: TenantOrg[];
  auditLog: AuditEntry[];
  payouts: Record<string, DoctorPayoutSettlement>;
  toasts: ToastMsg[];
  currentTenant: TenantOrg;

  // Actions
  notify: (text: string) => void;
  logAudit: (entity: string, action: string, diff: string) => void;
  registerPatient: (p: Omit<Patient, 'id' | 'uhid' | 'activeMedications' | 'reports'>, checkInDoctorId?: string) => Patient;
  addWalkIn: (patientId: string, doctorId: string, type?: 'Walk-in' | 'Appointment' | 'Emergency') => void;
  updateQueueStatus: (queueId: string, status: QueueItem['status']) => void;
  bookAppointment: (apt: Omit<Appointment, 'id' | 'status'>) => void;
  updateAppointmentStatus: (aptId: string, status: Appointment['status']) => void;
  saveConsultationNote: (note: Omit<ConsultationNote, 'id' | 'date'>) => void;
  createAndSignPrescription: (rx: {
    patientId: string;
    doctorId: string;
    diagnosis: string;
    medications: MedicationItem[];
  }) => Prescription;
  createInternalReferral: (ref: Omit<InternalReferral, 'id' | 'status' | 'createdAt'>) => void;
  updateReferralStatus: (refId: string, status: InternalReferral['status']) => void;
  createBill: (bill: {
    patientId: string;
    doctorId?: string;
    items: BillLineItem[];
    paidAmount: number;
    paymentMode: Bill['paymentMode'];
    upiRef?: string;
  }) => Bill;
  settleBill: (billId: string, addAmount: number, paymentMode: Bill['paymentMode'], upiRef?: string) => void;
  refundBill: (billId: string) => void;
  triggerEmergency: (payload: {
    existingPatientId?: string;
    tempName?: string;
    triage: ErCase['triage'];
    bay: string;
    chiefComplaint: string;
    careTeam: string;
    externalTransferTo?: string;
  }) => void;
  updateErDisposition: (erId: string, disposition: ErCase['disposition'], bedId?: string) => void;
  orderLabTest: (payload: { patientId: string; testName: string; category: LabOrder['category']; source: LabOrder['source'] }) => void;
  updateLabOrder: (labId: string, patch: Partial<LabOrder>) => void;
  dispensePrescription: (rxId: string) => void;
  triggerUrgentHandover: (payload: Omit<UrgentHandover, 'id' | 'createdAt'>) => void;
  acknowledgeHandover: (id: string) => void;
  admitPatientToBed: (payload: { patientId: string; bedId: string; doctorId: string; diagnosis: string; advanceDeposit: number }) => void;
  transferBed: (admissionId: string, newBedId: string) => void;
  setBedStatus: (bedId: string, status: BedStatus) => void;
  toggleMarDose: (admissionId: string, marId: string) => void;
  recordInpatientVitals: (admissionId: string, vitals: Vitals) => void;
  toggleShiftHandover: (admissionId: string) => void;
  placeInpatientOrder: (payload: { admissionId: string; patientId: string; type: InpatientOrder['type']; detail: string }) => void;
  addIpdCharge: (admissionId: string, item: Omit<BillLineItem, 'id'>) => void;
  addIpdDeposit: (admissionId: string, amount: number) => void;
  completeDischarge: (admissionId: string, summaryNotes: string, postDischargeMeds: string[], followUpInstructions: string) => void;
  updateTpaClaim: (claimId: string, patch: Partial<TpaClaim>) => void;
  updateOtCase: (otId: string, patch: Partial<OtCase>) => void;
  scheduleOtCase: (payload: Omit<OtCase, 'id' | 'status'>) => void;
  retryLisFeed: (feedId: string) => void;
  togglePayoutSettled: (doctorId: string) => void;
  updateDoctorShare: (doctorId: string, pct: number) => void;
  toggleRbacPermission: (role: string, key: keyof RolePermissions[string]) => void;
  toggleBranchAbdm: (branchId: string) => void;
  toggleTenantModule: (tenantId: string, mod: 'pharmacy' | 'operatingTheatre' | 'abdm') => void;
  topUpTenantWallet: (tenantId: string, amount: number) => void;
  importPatientsBatch: (rows: Array<{ name: string; age: number; sex: 'M' | 'F'; phone: string; bloodGroup: string }>) => void;
  addDoctor: (doc: Omit<Doctor, 'id'>) => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const nowTimeSec = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
};

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default landing state: Hospital Mode on Waiting Queue / Operational Overview
  const [mode, setModeState] = useState<AppMode>('hospital');
  const [route, setRoute] = useState<NavRoute>('queue');
  const [activeBranchId, setActiveBranchId] = useState<string>('br-1');
  const [activeRole, setActiveRole] = useState<StaffRole>('Facility Admin');
  const [activePatientId, setActivePatientId] = useState<string | null>(null);
  const [chartInitialTab, setChartInitialTab] = useState<string>('overview');
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [printRxId, setPrintRxId] = useState<string | null>(null);

  const [branches, setBranches] = useState<Branch[]>(SEED_BRANCHES);
  const [doctors, setDoctors] = useState<Doctor[]>(SEED_DOCTORS);
  const [patients, setPatients] = useState<Patient[]>(SEED_PATIENTS);
  const [queue, setQueue] = useState<QueueItem[]>(SEED_QUEUE);
  const [appointments, setAppointments] = useState<Appointment[]>(SEED_APPOINTMENTS);
  const [notes, setNotes] = useState<ConsultationNote[]>(SEED_NOTES);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(SEED_PRESCRIPTIONS);
  const [bills, setBills] = useState<Bill[]>(SEED_BILLS);
  const [referrals, setReferrals] = useState<InternalReferral[]>(SEED_REFERRALS);
  const [externalReferrals, setExternalReferrals] = useState<ExternalReferral[]>([]);
  const [labs, setLabs] = useState<LabOrder[]>(SEED_LABS);
  const [pharmacy, setPharmacy] = useState<PharmacyItem[]>(SEED_PHARMACY);
  const [handovers, setHandovers] = useState<UrgentHandover[]>(SEED_HANDOVERS);
  const [erCases, setErCases] = useState<ErCase[]>(SEED_ER_CASES);
  const [beds, setBeds] = useState<Bed[]>(SEED_BEDS);
  const [admissions, setAdmissions] = useState<Admission[]>(SEED_ADMISSIONS);
  const [ipdOrders, setIpdOrders] = useState<InpatientOrder[]>(SEED_IPD_ORDERS);
  const [tpaClaims, setTpaClaims] = useState<TpaClaim[]>(SEED_TPA_CLAIMS);
  const [otCases, setOtCases] = useState<OtCase[]>(SEED_OT_CASES);
  const [lisFeeds, setLisFeeds] = useState<LisPacsFeed[]>(SEED_LIS_PACS);
  const [staff] = useState<StaffMember[]>(SEED_STAFF);
  const [rbac, setRbac] = useState<RolePermissions>(DEFAULT_RBAC);
  const [tenants, setTenants] = useState<TenantOrg[]>(SEED_TENANTS);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(SEED_AUDIT);
  const [payouts, setPayouts] = useState<Record<string, DoctorPayoutSettlement>>({});
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const currentTenant = tenants.find((t) => t.isCurrent) ?? tenants[0];

  const notify = (text: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 3200);
  };

  const logAudit = (entity: string, action: string, diff: string) => {
    setAuditLog((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: nowTimeSec(),
        user: activeRole === 'Doctor' ? 'Dr. Kavitha Nair' : activeRole === 'Reception' ? 'Savitha Hegde' : activeRole === 'Nurse' ? 'Nurse Rekha M.' : 'Arvind Krishnan',
        role: activeRole,
        entity,
        action,
        diff,
      },
      ...prev,
    ]);
  };

  const setMode = (nextMode: AppMode) => {
    setModeState(nextMode);
    setTenants((prev) => prev.map((t) => (t.isCurrent ? { ...t, mode: nextMode } : t)));
    // Keep route valid when stepping down modes
    const polyclinicOnly: NavRoute[] = ['shared-reception', 'dept-schedules', 'lab-results', 'doctor-payouts', 'pharmacy', 'urgent-handover'];
    const hospitalOnly: NavRoute[] = ['er-board', 'admissions-beds', 'nursing-worklist', 'ipd-billing', 'tpa-claims', 'discharge', 'operating-theatre', 'lis-pacs'];
    if (nextMode === 'clinic' && (polyclinicOnly.includes(route) || hospitalOnly.includes(route))) {
      setRoute('queue');
    } else if (nextMode === 'polyclinic' && hospitalOnly.includes(route)) {
      setRoute('queue');
    }
    notify(`Switched workspace to ${nextMode.charAt(0).toUpperCase() + nextMode.slice(1)} Mode`);
  };

  const openPatientChart = (patientId: string, initialTab = 'overview') => {
    setChartInitialTab(initialTab);
    setActivePatientId(patientId);
  };

  const closePatientChart = () => setActivePatientId(null);

  const registerPatient: ClinicContextValue['registerPatient'] = (p, checkInDoctorId) => {
    const num = 4045 + patients.length;
    const newPat: Patient = {
      ...p,
      id: `pat-${Date.now()}`,
      uhid: p.isTemporaryEr ? `TEMP-ER-${9050 + patients.length}` : `UHID-26-${num}`,
      activeMedications: [],
      reports: [],
    };
    setPatients((prev) => [newPat, ...prev]);
    logAudit(`Patient ${newPat.uhid}`, 'Registered', `${newPat.name} (${newPat.age}/${newPat.sex})`);
    if (checkInDoctorId) {
      const doc = doctors.find((d) => d.id === checkInDoctorId) ?? doctors[0];
      const qItem: QueueItem = {
        id: `q-${Date.now()}`,
        token: `W-${110 + queue.length}`,
        patientId: newPat.id,
        doctorId: doc.id,
        department: doc.department,
        type: 'Walk-in',
        status: 'Waiting',
        checkInTime: nowTime(),
        waitMinutes: 0,
        branchId: activeBranchId,
      };
      setQueue((prev) => [...prev, qItem]);
      logAudit(`Queue ${qItem.token}`, 'Walk-in Added', `${newPat.name} → ${doc.name}`);
    }
    notify(`Registered ${newPat.name} (${newPat.uhid})`);
    return newPat;
  };

  const addWalkIn: ClinicContextValue['addWalkIn'] = (patientId, doctorId, type = 'Walk-in') => {
    const doc = doctors.find((d) => d.id === doctorId) ?? doctors[0];
    const pat = patients.find((p) => p.id === patientId);
    const tokenPrefix = type === 'Emergency' ? 'ER' : type === 'Walk-in' ? 'W' : 'A';
    const qItem: QueueItem = {
      id: `q-${Date.now()}`,
      token: `${tokenPrefix}-${110 + queue.length}`,
      patientId,
      doctorId: doc.id,
      department: doc.department,
      type,
      status: 'Waiting',
      checkInTime: nowTime(),
      waitMinutes: 0,
      branchId: activeBranchId,
    };
    setQueue((prev) => [...prev, qItem]);
    logAudit(`Queue ${qItem.token}`, `${type} Checked In`, `${pat?.name ?? patientId} → ${doc.name}`);
    notify(`Added ${pat?.name ?? 'Patient'} to ${doc.department} queue (${qItem.token})`);
  };

  const updateQueueStatus: ClinicContextValue['updateQueueStatus'] = (queueId, status) => {
    const item = queue.find((q) => q.id === queueId);
    setQueue((prev) => prev.map((q) => (q.id === queueId ? { ...q, status } : q)));
    if (item) {
      logAudit(`Queue ${item.token}`, 'Status Change', `${item.status} → ${status}`);
      notify(`Token ${item.token} marked ${status}`);
    }
  };

  const bookAppointment: ClinicContextValue['bookAppointment'] = (apt) => {
    const newApt: Appointment = { ...apt, id: `apt-${Date.now()}`, status: 'Booked' };
    setAppointments((prev) => [...prev, newApt]);
    const pat = patients.find((p) => p.id === apt.patientId);
    logAudit(`Appointment ${newApt.slot}`, 'Booked', `${pat?.name ?? apt.patientId} (${apt.department})`);
    notify(`Appointment booked for ${apt.slot}`);
  };

  const updateAppointmentStatus: ClinicContextValue['updateAppointmentStatus'] = (aptId, status) => {
    const apt = appointments.find((a) => a.id === aptId);
    setAppointments((prev) => prev.map((a) => (a.id === aptId ? { ...a, status } : a)));
    if (apt && status === 'Checked In') {
      addWalkIn(apt.patientId, apt.doctorId, 'Appointment');
    } else if (apt) {
      logAudit(`Appointment ${apt.slot}`, 'Status Change', `${apt.status} → ${status}`);
      notify(`Appointment marked ${status}`);
    }
  };

  const saveConsultationNote: ClinicContextValue['saveConsultationNote'] = (note) => {
    const full: ConsultationNote = { ...note, id: `note-${Date.now()}`, date: `2026-12-09 ${nowTime()}` };
    setNotes((prev) => [full, ...prev]);
    const pat = patients.find((p) => p.id === note.patientId);
    logAudit(`Chart ${pat?.uhid ?? note.patientId}`, 'Consultation Saved', `Dx: ${note.diagnosis}`);
    notify('Consultation note saved to patient chart');
  };

  const createAndSignPrescription: ClinicContextValue['createAndSignPrescription'] = ({ patientId, doctorId, diagnosis, medications }) => {
    const doc = doctors.find((d) => d.id === doctorId) ?? doctors[0];
    const pat = patients.find((p) => p.id === patientId);
    const rx: Prescription = {
      id: `rx-${Date.now()}`,
      patientId,
      doctorId: doc.id,
      doctorName: doc.name,
      date: '2026-12-09',
      diagnosis,
      medications,
      signed: true,
      signedAt: `2026-12-09 ${nowTime()}`,
      dispensed: false,
    };
    setPrescriptions((prev) => [rx, ...prev]);
    // Update active meds on patient
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, activeMedications: Array.from(new Set([...medications.map((m) => `${m.drug} ${m.frequency}`), ...p.activeMedications])) }
          : p
      )
    );
    logAudit(`Rx ${rx.id}`, 'Signed Prescription', `${pat?.name ?? patientId} (${medications.length} drugs) → Pharmacy Queue`);
    notify(`Prescription signed & routed to Pharmacy`);
    return rx;
  };

  const createInternalReferral: ClinicContextValue['createInternalReferral'] = (ref) => {
    const newRef: InternalReferral = { ...ref, id: `ref-${Date.now()}`, status: 'Sent', createdAt: nowTime() };
    setReferrals((prev) => [newRef, ...prev]);
    logAudit(`Referral ${newRef.id}`, 'Internal Referral', `${ref.fromDoctor} → ${ref.toDoctorName}`);
    notify(`Referred internally to ${ref.toDoctorName}`);
  };

  const updateReferralStatus: ClinicContextValue['updateReferralStatus'] = (refId, status) => {
    setReferrals((prev) => prev.map((r) => (r.id === refId ? { ...r, status } : r)));
    logAudit(`Referral ${refId}`, 'Status Update', `Status → ${status}`);
    notify(`Referral marked ${status}`);
  };

  const createBill: ClinicContextValue['createBill'] = ({ patientId, doctorId, items, paidAmount, paymentMode, upiRef }) => {
    const totalAmount = Math.round(items.reduce((sum, i) => sum + i.amount * (1 + i.gstPct / 100), 0));
    const status: Bill['status'] = paidAmount >= totalAmount ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Unpaid';
    const bill: Bill = {
      id: `bill-${Date.now()}`,
      invoiceNo: `INV-26-${8813 + bills.length}`,
      patientId,
      doctorId,
      date: '2026-12-09',
      items,
      totalAmount,
      paidAmount,
      paymentMode: paidAmount === 0 ? 'Unpaid' : paymentMode,
      upiRef,
      status,
      branchId: activeBranchId,
    };
    setBills((prev) => [bill, ...prev]);
    logAudit(`Invoice ${bill.invoiceNo}`, 'Bill Created', `₹${totalAmount} (${status} · ${paymentMode})`);
    notify(`Invoice ${bill.invoiceNo} generated (₹${totalAmount})`);
    return bill;
  };

  const settleBill: ClinicContextValue['settleBill'] = (billId, addAmount, paymentMode, upiRef) => {
    const target = bills.find((b) => b.id === billId);
    if (!target) return;
    const nextPaid = Math.min(target.totalAmount, target.paidAmount + addAmount);
    const nextStatus: Bill['status'] = nextPaid >= target.totalAmount ? 'Paid' : 'Partial';
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId ? { ...b, paidAmount: nextPaid, paymentMode, upiRef: upiRef || b.upiRef, status: nextStatus } : b
      )
    );
    logAudit(`Invoice ${target.invoiceNo}`, 'Payment Collected', `Paid ₹${target.paidAmount} → ₹${nextPaid} (${paymentMode})`);
    notify(`Collected ₹${addAmount} on ${target.invoiceNo}`);
  };

  const refundBill: ClinicContextValue['refundBill'] = (billId) => {
    const target = bills.find((b) => b.id === billId);
    if (!target) return;
    setBills((prev) => prev.map((b) => (b.id === billId ? { ...b, status: 'Refunded', paidAmount: 0 } : b)));
    logAudit(`Invoice ${target.invoiceNo}`, 'Bill Refunded', `₹${target.paidAmount} refunded → Status Refunded`);
    notify(`Refund issued for ${target.invoiceNo}`);
  };

  const triggerEmergency: ClinicContextValue['triggerEmergency'] = ({
    existingPatientId,
    tempName,
    triage,
    bay,
    chiefComplaint,
    careTeam,
    externalTransferTo,
  }) => {
    let patId = existingPatientId;
    if (!patId) {
      const created = registerPatient({
        name: tempName?.trim() || 'Unidentified Emergency Patient',
        age: 35,
        sex: 'M',
        phone: 'Not Recorded',
        bloodGroup: 'Unknown',
        allergies: [],
        address: 'Emergency Arrival',
        isTemporaryEr: true,
      });
      patId = created.id;
    }
    const er: ErCase = {
      id: `er-${Date.now()}`,
      patientId: patId,
      triage,
      bay,
      chiefComplaint,
      vitals: { bp: '110/70', pulse: '104', temp: '98.6°F', spo2: '96%', weight: '--', recordedAt: nowTime() },
      careTeam,
      arrivalTime: nowTime(),
      disposition: externalTransferTo ? 'Transferred' : 'Active',
    };
    setErCases((prev) => [er, ...prev]);
    if (externalTransferTo) {
      setExternalReferrals((prev) => [
        { id: `ext-${Date.now()}`, patientId: patId!, referredToFacility: externalTransferTo, reason: chiefComplaint, createdAt: nowTime() },
        ...prev,
      ]);
      logAudit(`ER ${er.id}`, 'External Transfer', `Transferred to ${externalTransferTo}`);
      notify(`Emergency transfer logged to ${externalTransferTo}`);
    } else {
      logAudit(`ER ${er.id}`, 'Fast-Track Arrival', `${triage} assigned to ${bay} (${careTeam})`);
      notify(`Emergency ${triage} case activated in ${bay}`);
    }
  };

  const admitPatientToBed: ClinicContextValue['admitPatientToBed'] = ({ patientId, bedId, doctorId, diagnosis, advanceDeposit }) => {
    const bed = beds.find((b) => b.id === bedId);
    const pat = patients.find((p) => p.id === patientId);
    if (!bed) return;
    const admId = `adm-${Date.now()}`;
    const newAdm: Admission = {
      id: admId,
      ipdNo: `IPD-26-${915 + admissions.length}`,
      patientId,
      bedId,
      ward: bed.ward,
      doctorId,
      admittedAt: `2026-12-09 ${nowTime()}`,
      diagnosis,
      status: 'Active',
      advanceDeposit,
      folioLocked: false,
      folioCharges: [
        { id: `fc-${Date.now()}`, category: 'Bed Tariff', description: `${bed.ward} (${bed.code}) Day 1 Tariff`, amount: bed.dailyTariff, gstPct: 0 },
      ],
      marDoses: [
        { id: `mar-${Date.now()}-1`, drug: 'IV Fluids / Maintenance Orders', scheduleTime: '10:00', given: false },
      ],
      lastVitals: { bp: '120/78', pulse: '84', temp: '98.6°F', spo2: '98%', weight: '68 kg', recordedAt: nowTime() },
      shiftHandoverDone: false,
    };
    setAdmissions((prev) => [newAdm, ...prev]);
    setBeds((prev) => prev.map((b) => (b.id === bedId ? { ...b, status: 'Occupied', patientId, admissionId: admId } : b)));
    logAudit(`IPD ${newAdm.ipdNo}`, 'Patient Admitted', `${pat?.name ?? patientId} → ${bed.code} (${bed.ward})`);
    notify(`Admitted ${pat?.name ?? 'Patient'} to ${bed.code}`);
  };

  const updateErDisposition: ClinicContextValue['updateErDisposition'] = (erId, disposition, bedId) => {
    const er = erCases.find((e) => e.id === erId);
    if (!er) return;
    setErCases((prev) => prev.map((e) => (e.id === erId ? { ...e, disposition } : e)));
    if (disposition === 'Admitted' && bedId) {
      admitPatientToBed({
        patientId: er.patientId,
        bedId,
        doctorId: 'doc-5',
        diagnosis: er.chiefComplaint,
        advanceDeposit: 15000,
      });
    } else {
      logAudit(`ER ${er.id}`, 'Disposition', `Active → ${disposition}`);
      notify(`ER case marked ${disposition}`);
    }
  };

  const orderLabTest: ClinicContextValue['orderLabTest'] = ({ patientId, testName, category, source }) => {
    const pat = patients.find((p) => p.id === patientId);
    const lab: LabOrder = {
      id: `lab-${Date.now()}`,
      patientId,
      orderedBy: activeRole === 'Doctor' ? 'Dr. Kavitha Nair' : 'Dr. Rajeshwar Rao',
      testName,
      category,
      status: 'Ordered',
      orderedAt: nowTime(),
      source,
    };
    setLabs((prev) => [lab, ...prev]);
    logAudit(`Lab ${lab.id}`, 'Test Ordered', `${testName} for ${pat?.name ?? patientId} (${source})`);
    notify(`Ordered ${testName}`);
  };

  const updateLabOrder: ClinicContextValue['updateLabOrder'] = (labId, patch) => {
    const target = labs.find((l) => l.id === labId);
    setLabs((prev) => prev.map((l) => (l.id === labId ? { ...l, ...patch } : l)));
    if (target) {
      logAudit(`Lab ${target.testName}`, 'Updated', `Status: ${patch.status ?? target.status}${patch.abnormal ? ' (Abnormal Flagged)' : ''}`);
      notify(`Updated lab order: ${target.testName}`);
    }
  };

  const dispensePrescription: ClinicContextValue['dispensePrescription'] = (rxId) => {
    const rx = prescriptions.find((r) => r.id === rxId);
    if (!rx || rx.dispensed) return;
    setPrescriptions((prev) => prev.map((r) => (r.id === rxId ? { ...r, dispensed: true } : r)));
    // Decrement stock slightly and create pharmacy bill
    setPharmacy((prev) => prev.map((item, idx) => (idx < rx.medications.length ? { ...item, stock: Math.max(0, item.stock - 1) } : item)));
    const amount = rx.medications.length * 145;
    createBill({
      patientId: rx.patientId,
      doctorId: rx.doctorId,
      items: [{ id: `phb-${Date.now()}`, category: 'Pharmacy', description: `Dispensed Rx (${rx.medications.length} items)`, amount, gstPct: 12 }],
      paidAmount: Math.round(amount * 1.12),
      paymentMode: 'UPI',
      upiRef: `PHARM${Date.now().toString().slice(-6)}`,
    });
    logAudit(`Pharmacy ${rx.id}`, 'Dispensed', `${rx.medications.length} drugs dispensed & billed`);
  };

  const triggerUrgentHandover: ClinicContextValue['triggerUrgentHandover'] = (payload) => {
    const ho: UrgentHandover = { ...payload, id: `ho-${Date.now()}`, createdAt: nowTime() };
    setHandovers((prev) => [ho, ...prev]);
    logAudit(`Handover ${ho.id}`, 'Escalation Triggered', `${ho.priority} → ${ho.toTeam}`);
    notify(`Urgent handover sent to ${ho.toTeam}`);
  };

  const acknowledgeHandover: ClinicContextValue['acknowledgeHandover'] = (id) => {
    const ackBy = activeRole === 'Doctor' ? 'Dr. Kavitha Nair' : activeRole === 'Nurse' ? 'Nurse Rekha M.' : activeRole;
    const t = nowTime();
    setHandovers((prev) => prev.map((h) => (h.id === id ? { ...h, acknowledgedBy: ackBy, acknowledgedAt: t } : h)));
    logAudit(`Handover ${id}`, 'Acknowledged', `Acknowledged by ${ackBy} at ${t}`);
    notify(`Handover acknowledged at ${t}`);
  };

  const transferBed: ClinicContextValue['transferBed'] = (admissionId, newBedId) => {
    const adm = admissions.find((a) => a.id === admissionId);
    const targetBed = beds.find((b) => b.id === newBedId);
    if (!adm || !targetBed || targetBed.status !== 'Available') return;
    const oldBedId = adm.bedId;
    setBeds((prev) =>
      prev.map((b) => {
        if (b.id === oldBedId) return { ...b, status: 'Cleaning', patientId: undefined, admissionId: undefined };
        if (b.id === newBedId) return { ...b, status: 'Occupied', patientId: adm.patientId, admissionId: adm.id };
        return b;
      })
    );
    setAdmissions((prev) => prev.map((a) => (a.id === admissionId ? { ...a, bedId: newBedId, ward: targetBed.ward } : a)));
    logAudit(`IPD ${adm.ipdNo}`, 'Bed Transfer', `${oldBedId} → ${targetBed.code} (${targetBed.ward})`);
    notify(`Transferred patient to ${targetBed.code}`);
  };

  const setBedStatus: ClinicContextValue['setBedStatus'] = (bedId, status) => {
    const bed = beds.find((b) => b.id === bedId);
    setBeds((prev) =>
      prev.map((b) => (b.id === bedId ? { ...b, status, ...(status === 'Available' ? { patientId: undefined, admissionId: undefined } : {}) } : b))
    );
    if (bed) {
      logAudit(`Bed ${bed.code}`, 'Status Updated', `${bed.status} → ${status}`);
      notify(`Bed ${bed.code} marked ${status}`);
    }
  };

  const toggleMarDose: ClinicContextValue['toggleMarDose'] = (admissionId, marId) => {
    const t = nowTime();
    setAdmissions((prev) =>
      prev.map((a) =>
        a.id === admissionId
          ? {
              ...a,
              marDoses: a.marDoses.map((m) =>
                m.id === marId ? { ...m, given: !m.given, givenAt: !m.given ? t : undefined, givenBy: !m.given ? 'Nurse Rekha M.' : undefined } : m
              ),
            }
          : a
      )
    );
    notify('Medication Administration Record updated');
  };

  const recordInpatientVitals: ClinicContextValue['recordInpatientVitals'] = (admissionId, vitals) => {
    setAdmissions((prev) => prev.map((a) => (a.id === admissionId ? { ...a, lastVitals: { ...vitals, recordedAt: nowTime() } } : a)));
    logAudit(`IPD ${admissionId}`, 'Vitals Logged', `BP ${vitals.bp}, SpO2 ${vitals.spo2}, Temp ${vitals.temp}`);
    notify('Scheduled vitals logged');
  };

  const toggleShiftHandover: ClinicContextValue['toggleShiftHandover'] = (admissionId) => {
    setAdmissions((prev) => prev.map((a) => (a.id === admissionId ? { ...a, shiftHandoverDone: !a.shiftHandoverDone } : a)));
  };

  const placeInpatientOrder: ClinicContextValue['placeInpatientOrder'] = ({ admissionId, patientId, type, detail }) => {
    const ord: InpatientOrder = {
      id: `ord-${Date.now()}`,
      admissionId,
      patientId,
      type,
      detail,
      orderedBy: 'Dr. Kavitha Nair',
      orderedAt: nowTime(),
      status: 'Active',
    };
    setIpdOrders((prev) => [ord, ...prev]);
    if (type === 'Medicine') {
      setAdmissions((prev) =>
        prev.map((a) =>
          a.id === admissionId
            ? { ...a, marDoses: [...a.marDoses, { id: `mar-${Date.now()}`, drug: detail, scheduleTime: nowTime(), given: false }] }
            : a
        )
      );
    }
    if (type === 'Lab' || type === 'Imaging') {
      orderLabTest({ patientId, testName: detail, category: type === 'Imaging' ? 'Radiology' : 'Biochemistry', source: 'IPD' });
    }
    logAudit(`IPD Order ${ord.id}`, `${type} Ordered`, detail);
    notify(`Inpatient ${type} order reflected on Nursing/Lab worklists`);
  };

  const addIpdCharge: ClinicContextValue['addIpdCharge'] = (admissionId, item) => {
    const adm = admissions.find((a) => a.id === admissionId);
    if (!adm || adm.folioLocked) return;
    setAdmissions((prev) =>
      prev.map((a) => (a.id === admissionId ? { ...a, folioCharges: [...a.folioCharges, { ...item, id: `fc-${Date.now()}` }] } : a))
    );
    logAudit(`Folio ${adm.ipdNo}`, 'Charge Added', `${item.description} (₹${item.amount})`);
    notify(`Added ₹${item.amount} to ${adm.ipdNo} folio`);
  };

  const addIpdDeposit: ClinicContextValue['addIpdDeposit'] = (admissionId, amount) => {
    const adm = admissions.find((a) => a.id === admissionId);
    if (!adm) return;
    setAdmissions((prev) => prev.map((a) => (a.id === admissionId ? { ...a, advanceDeposit: a.advanceDeposit + amount } : a)));
    logAudit(`Folio ${adm.ipdNo}`, 'Deposit Collected', `Advance +₹${amount}`);
    notify(`Advance deposit ₹${amount} recorded`);
  };

  const completeDischarge: ClinicContextValue['completeDischarge'] = (admissionId, summaryNotes, postDischargeMeds, followUpInstructions) => {
    const adm = admissions.find((a) => a.id === admissionId);
    if (!adm) return;
    setAdmissions((prev) =>
      prev.map((a) =>
        a.id === admissionId
          ? {
              ...a,
              status: 'Discharged',
              folioLocked: true,
              dischargeSummary: {
                summaryNotes,
                postDischargeMeds,
                followUpInstructions,
                dischargedAt: `2026-12-09 ${nowTime()}`,
              },
            }
          : a
      )
    );
    setBeds((prev) =>
      prev.map((b) => (b.id === adm.bedId ? { ...b, status: 'Cleaning', patientId: undefined, admissionId: undefined } : b))
    );
    logAudit(`IPD ${adm.ipdNo}`, 'Discharge Completed', `Bed ${adm.bedId} → Cleaning; Folio Locked`);
    notify(`Discharge completed for ${adm.ipdNo}. Bed flipped to Cleaning.`);
  };

  const updateTpaClaim: ClinicContextValue['updateTpaClaim'] = (claimId, patch) => {
    const target = tpaClaims.find((c) => c.id === claimId);
    setTpaClaims((prev) => prev.map((c) => (c.id === claimId ? { ...c, ...patch, updatedAt: `2026-12-09 ${nowTime()}` } : c)));
    if (target) {
      logAudit(`TPA ${target.claimNo}`, 'Claim Updated', `Status: ${patch.status ?? target.status}`);
      notify(`Updated TPA claim ${target.claimNo}`);
    }
  };

  const updateOtCase: ClinicContextValue['updateOtCase'] = (otId, patch) => {
    setOtCases((prev) => prev.map((o) => (o.id === otId ? { ...o, ...patch } : o)));
    logAudit(`OT Case ${otId}`, 'OT Updated', `Status → ${patch.status ?? 'Updated'}`);
    notify('Operating Theatre schedule updated');
  };

  const scheduleOtCase: ClinicContextValue['scheduleOtCase'] = (payload) => {
    const created: OtCase = { ...payload, id: `ot-${Date.now()}`, status: 'Scheduled' };
    setOtCases((prev) => [...prev, created]);
    logAudit(`OT ${created.otRoom}`, 'Surgery Scheduled', `${created.procedure} (${created.slot})`);
    notify(`Scheduled ${created.procedure} in ${created.otRoom}`);
  };

  const retryLisFeed: ClinicContextValue['retryLisFeed'] = (feedId) => {
    const feed = lisFeeds.find((f) => f.id === feedId);
    setLisFeeds((prev) => prev.map((f) => (f.id === feedId ? { ...f, status: 'Connected', failedMessages: 0, lastSync: nowTimeSec() } : f)));
    if (feed) {
      logAudit(`Interface ${feed.system}`, 'Retry Queue Flushed', 'Degraded (2 failed) → Connected (0 failed)');
      notify(`Re-synced ${feed.system}`);
    }
  };

  const togglePayoutSettled: ClinicContextValue['togglePayoutSettled'] = (doctorId) => {
    const doc = doctors.find((d) => d.id === doctorId);
    setPayouts((prev) => {
      const next = !prev[doctorId]?.settled;
      logAudit(`Payout ${doc?.name ?? doctorId}`, next ? 'Settled' : 'Reopened', next ? 'Pending → Settled' : 'Settled → Pending');
      return { ...prev, [doctorId]: { doctorId, settled: next, settledAt: next ? nowTime() : undefined } };
    });
    notify(`Updated payout status for ${doc?.name ?? 'Clinician'}`);
  };

  const updateDoctorShare: ClinicContextValue['updateDoctorShare'] = (doctorId, pct) => {
    const doc = doctors.find((d) => d.id === doctorId);
    setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, revenueSharePct: pct } : d)));
    if (doc) {
      logAudit(`Doctor ${doc.name}`, 'Revenue Share Changed', `${doc.revenueSharePct}% → ${pct}%`);
    }
  };

  const toggleRbacPermission: ClinicContextValue['toggleRbacPermission'] = (role, key) => {
    const current = rbac[role]?.[key];
    setRbac((prev) => ({
      ...prev,
      [role]: { ...prev[role], [key]: !current },
    }));
    logAudit(`RBAC ${role}`, 'Permission Toggled', `${key}: ${current ? 'Allow' : 'Deny'} → ${!current ? 'Allow' : 'Deny'}`);
    notify(`Updated ${role} permission for ${key}`);
  };

  const toggleBranchAbdm: ClinicContextValue['toggleBranchAbdm'] = (branchId) => {
    const br = branches.find((b) => b.id === branchId);
    setBranches((prev) => prev.map((b) => (b.id === branchId ? { ...b, abdmScanShareEnabled: !b.abdmScanShareEnabled } : b)));
    if (br) {
      logAudit(`ABDM ${br.name}`, 'Scan & Share Toggled', `${br.abdmScanShareEnabled ? 'ON' : 'OFF'} → ${!br.abdmScanShareEnabled ? 'ON' : 'OFF'}`);
    }
  };

  const toggleTenantModule: ClinicContextValue['toggleTenantModule'] = (tenantId, mod) => {
    const target = tenants.find((t) => t.id === tenantId);
    if (!target) return;
    const nextVal = !target.modules[mod];
    setTenants((prev) => prev.map((t) => (t.id === tenantId ? { ...t, modules: { ...t.modules, [mod]: nextVal } } : t)));
    if (target.isCurrent && !nextVal) {
      if (mod === 'pharmacy' && route === 'pharmacy') setRoute('queue');
      if (mod === 'operatingTheatre' && route === 'operating-theatre') setRoute('queue');
    }
    logAudit(`SaaS Tenant ${target.name}`, `Module ${mod}`, `${target.modules[mod] ? 'Enabled' : 'Disabled'} → ${nextVal ? 'Enabled' : 'Disabled'}`);
    notify(`${mod} module ${nextVal ? 'enabled' : 'disabled'} for ${target.name}`);
  };

  const topUpTenantWallet: ClinicContextValue['topUpTenantWallet'] = (tenantId, amount) => {
    const target = tenants.find((t) => t.id === tenantId);
    setTenants((prev) => prev.map((t) => (t.id === tenantId ? { ...t, smsWalletBalance: t.smsWalletBalance + amount } : t)));
    if (target) {
      logAudit(`Wallet ${target.name}`, 'Prepaid Top-up', `+₹${amount} SMS/WhatsApp credits`);
      notify(`Added ₹${amount} to ${target.name} messaging wallet`);
    }
  };

  const importPatientsBatch: ClinicContextValue['importPatientsBatch'] = (rows) => {
    const created: Patient[] = rows.map((r, idx) => ({
      id: `pat-imp-${Date.now()}-${idx}`,
      uhid: `UHID-26-${4100 + patients.length + idx}`,
      name: r.name,
      age: r.age,
      sex: r.sex,
      phone: r.phone,
      bloodGroup: r.bloodGroup,
      allergies: [],
      address: 'Imported via CSV',
      activeMedications: [],
      reports: [],
    }));
    setPatients((prev) => [...created, ...prev]);
    logAudit('Data Import', 'CSV Batch Imported', `${created.length} patient records added`);
    notify(`Imported ${created.length} patient records`);
  };

  const addDoctor: ClinicContextValue['addDoctor'] = (doc) => {
    const created: Doctor = { ...doc, id: `doc-${Date.now()}` };
    setDoctors((prev) => [...prev, created]);
    logAudit(`Facility Setup`, 'Doctor Added', `${created.name} (${created.department})`);
    notify(`Added ${created.name} to facility roster`);
  };

  return (
    <ClinicContext.Provider
      value={{
        mode,
        setMode,
        route,
        setRoute,
        activeBranchId,
        setActiveBranchId,
        activeRole,
        setActiveRole,
        activePatientId,
        openPatientChart,
        closePatientChart,
        chartInitialTab,
        registrationOpen,
        setRegistrationOpen,
        emergencyOpen,
        setEmergencyOpen,
        printRxId,
        setPrintRxId,
        branches,
        doctors,
        patients,
        queue,
        appointments,
        notes,
        prescriptions,
        bills,
        referrals,
        externalReferrals,
        labs,
        pharmacy,
        handovers,
        erCases,
        beds,
        admissions,
        ipdOrders,
        tpaClaims,
        otCases,
        lisFeeds,
        staff,
        rbac,
        tenants,
        auditLog,
        payouts,
        toasts,
        currentTenant,
        notify,
        logAudit,
        registerPatient,
        addWalkIn,
        updateQueueStatus,
        bookAppointment,
        updateAppointmentStatus,
        saveConsultationNote,
        createAndSignPrescription,
        createInternalReferral,
        updateReferralStatus,
        createBill,
        settleBill,
        refundBill,
        triggerEmergency,
        updateErDisposition,
        orderLabTest,
        updateLabOrder,
        dispensePrescription,
        triggerUrgentHandover,
        acknowledgeHandover,
        admitPatientToBed,
        transferBed,
        setBedStatus,
        toggleMarDose,
        recordInpatientVitals,
        toggleShiftHandover,
        placeInpatientOrder,
        addIpdCharge,
        addIpdDeposit,
        completeDischarge,
        updateTpaClaim,
        updateOtCase,
        scheduleOtCase,
        retryLisFeed,
        togglePayoutSettled,
        updateDoctorShare,
        toggleRbacPermission,
        toggleBranchAbdm,
        toggleTenantModule,
        topUpTenantWallet,
        importPatientsBatch,
        addDoctor,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
};
