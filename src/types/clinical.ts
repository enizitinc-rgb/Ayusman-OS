export type AppMode = 'clinic' | 'polyclinic' | 'hospital';

export type StaffRole =
  | 'Reception'
  | 'Doctor'
  | 'Nurse'
  | 'Lab / Pharmacy'
  | 'Billing / TPA'
  | 'Facility Admin'
  | 'SaaS Super Admin';

export type NavRoute =
  // Clinic Mode
  | 'queue'
  | 'appointments'
  | 'billing'
  // Polyclinic Mode
  | 'shared-reception'
  | 'dept-schedules'
  | 'lab-results'
  | 'doctor-payouts'
  | 'pharmacy'
  | 'urgent-handover'
  // Hospital Mode
  | 'er-board'
  | 'admissions-beds'
  | 'nursing-worklist'
  | 'ipd-billing'
  | 'tpa-claims'
  | 'discharge'
  | 'operating-theatre'
  | 'lis-pacs'
  // Shared Admin
  | 'facility-setup'
  | 'staff-rbac'
  | 'reports-exports'
  | 'data-import'
  | 'audit-history'
  | 'backups-downtime'
  | 'abdm-settings'
  | 'saas-admin';

export interface Vitals {
  bp: string;
  pulse: string;
  temp: string;
  spo2: string;
  weight: string;
  recordedAt: string;
}

export interface MedicationItem {
  id: string;
  drug: string;
  dosage: string;
  frequency: string;
  duration: string;
  instruction: 'After Food' | 'Before Food' | 'SOS' | 'At Bedtime';
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  medications: MedicationItem[];
  signed: boolean;
  signedAt?: string;
  dispensed?: boolean;
}

export interface ConsultationNote {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  templateUsed?: string;
  vitals: Vitals;
  chiefComplaint: string;
  diagnosis: string;
  notes: string;
  followUpDate?: string;
}

export interface PatientReport {
  id: string;
  title: string;
  type: 'PDF' | 'Image' | 'Lab';
  date: string;
  summary: string;
}

export interface Patient {
  id: string;
  uhid: string;
  abhaNumber?: string;
  abhaVerified?: boolean;
  name: string;
  age: number;
  sex: 'M' | 'F' | 'O';
  phone: string;
  bloodGroup: string;
  allergies: string[];
  address: string;
  isTemporaryEr?: boolean;
  activeMedications: string[];
  reports: PatientReport[];
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  department: string;
  room: string;
  fee: number;
  revenueSharePct: number;
  available: boolean;
  branchId: string;
  hprId: string;
}

export interface QueueItem {
  id: string;
  token: string;
  patientId: string;
  doctorId: string;
  department: string;
  type: 'Appointment' | 'Walk-in' | 'Emergency';
  status: 'Waiting' | 'In Progress' | 'Completed';
  checkInTime: string;
  waitMinutes: number;
  branchId: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  department: string;
  slot: string;
  date: string;
  status: 'Booked' | 'Checked In' | 'Completed' | 'Cancelled';
  reason: string;
  branchId: string;
}

export interface BillLineItem {
  id: string;
  category: 'Consultation' | 'Procedure' | 'Lab' | 'Pharmacy' | 'Bed Tariff';
  description: string;
  amount: number;
  gstPct: number;
}

export interface Bill {
  id: string;
  invoiceNo: string;
  patientId: string;
  doctorId?: string;
  date: string;
  items: BillLineItem[];
  totalAmount: number;
  paidAmount: number;
  paymentMode: 'UPI' | 'Cash' | 'Split' | 'Unpaid';
  upiRef?: string;
  status: 'Paid' | 'Partial' | 'Unpaid' | 'Refunded';
  branchId: string;
}

export interface InternalReferral {
  id: string;
  patientId: string;
  fromDoctor: string;
  toDoctorId: string;
  toDoctorName: string;
  department: string;
  notes: string;
  status: 'Sent' | 'Accepted' | 'Completed';
  createdAt: string;
}

export interface LabOrder {
  id: string;
  patientId: string;
  orderedBy: string;
  testName: string;
  category: 'Pathology' | 'Biochemistry' | 'Radiology' | 'Microbiology';
  status: 'Ordered' | 'Sample Collected' | 'Completed';
  resultValue?: string;
  referenceRange?: string;
  abnormal?: boolean;
  reviewedByDoctor?: boolean;
  orderedAt: string;
  source: 'OPD' | 'IPD' | 'ER';
}

export interface PharmacyItem {
  id: string;
  name: string;
  batchNo: string;
  stock: number;
  unitPrice: number;
  expiryDate: string;
  daysToExpiry: number;
}

export interface UrgentHandover {
  id: string;
  patientId: string;
  fromStaff: string;
  toTeam: string;
  priority: 'Critical' | 'Urgent';
  summary: string;
  createdAt: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface ErCase {
  id: string;
  patientId: string;
  triage: 'P1' | 'P2' | 'P3' | 'P4';
  bay: string;
  chiefComplaint: string;
  vitals: Vitals;
  careTeam: string;
  arrivalTime: string;
  disposition: 'Active' | 'Admitted' | 'Discharged' | 'Transferred';
}

export type BedStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Reserved';

export interface Bed {
  id: string;
  code: string;
  ward: 'ICU' | 'General Ward' | 'Private Rooms';
  dailyTariff: number;
  status: BedStatus;
  patientId?: string;
  admissionId?: string;
}

export interface MarDose {
  id: string;
  drug: string;
  scheduleTime: string;
  given: boolean;
  givenAt?: string;
  givenBy?: string;
}

export interface InpatientOrder {
  id: string;
  admissionId: string;
  patientId: string;
  type: 'Medicine' | 'Lab' | 'Imaging' | 'Consult';
  detail: string;
  orderedBy: string;
  orderedAt: string;
  status: 'Active' | 'Completed';
}

export interface Admission {
  id: string;
  ipdNo: string;
  patientId: string;
  bedId: string;
  ward: string;
  doctorId: string;
  admittedAt: string;
  diagnosis: string;
  status: 'Active' | 'Discharged';
  advanceDeposit: number;
  folioCharges: BillLineItem[];
  folioLocked: boolean;
  marDoses: MarDose[];
  lastVitals: Vitals;
  shiftHandoverDone: boolean;
  dischargeSummary?: {
    summaryNotes: string;
    postDischargeMeds: string[];
    followUpInstructions: string;
    dischargedAt: string;
  };
}

export interface TpaClaim {
  id: string;
  claimNo: string;
  admissionId: string;
  patientId: string;
  tpaName: string;
  policyNo: string;
  billedAmount: number;
  approvedAmount: number;
  status: 'Pre-Auth Submitted' | 'Query Raised' | 'Approved' | 'Settled';
  docs: {
    policyCard: boolean;
    govId: boolean;
    clinicalNotes: boolean;
    itemizedBill: boolean;
  };
  updatedAt: string;
}

export interface OtCase {
  id: string;
  otRoom: 'OT-1' | 'OT-2';
  slot: string;
  patientId: string;
  procedure: string;
  surgeon: string;
  anesthetist: string;
  status: 'Scheduled' | 'In Surgery' | 'Post-Op Recovery';
  postOpHandover?: string;
}

export interface LisPacsFeed {
  id: string;
  system: string;
  protocol: 'HL7 v2.5' | 'ASTM E1394' | 'DICOM';
  status: 'Connected' | 'Degraded';
  lastSync: string;
  failedMessages: number;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  hfrId: string;
  abdmScanShareEnabled: boolean;
  hours: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  branchId: string;
  active: boolean;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  role: StaffRole;
  entity: string;
  action: string;
  diff: string;
}

export interface TenantOrg {
  id: string;
  name: string;
  city: string;
  mode: AppMode;
  tier: string;
  monthlyPrice: number;
  modules: {
    pharmacy: boolean;
    operatingTheatre: boolean;
    abdm: boolean;
  };
  smsWalletBalance: number;
  isCurrent?: boolean;
}

export interface DoctorPayoutSettlement {
  doctorId: string;
  settled: boolean;
  settledAt?: string;
}

export interface ExternalReferral {
  id: string;
  patientId: string;
  referredToFacility: string;
  reason: string;
  createdAt: string;
}
