import React from 'react';
import { ClinicProvider, useClinic } from './store/ClinicContext';
import { WorkspaceShell } from './components/shell/WorkspaceShell';
import { PatientRegistrationDrawer } from './components/shell/PatientRegistrationDrawer';
import { PatientChartDrawer } from './components/shell/PatientChartDrawer';
import { EmergencyModal } from './components/shell/EmergencyModal';
import { PrescriptionPrintModal } from './components/shell/PrescriptionPrintModal';

// Clinic Mode
import { QueueView } from './modules/clinic/QueueView';
import { AppointmentsView } from './modules/clinic/AppointmentsView';
import { BillingView } from './modules/clinic/BillingView';

// Polyclinic Mode
import { SharedReceptionView } from './modules/polyclinic/SharedReceptionView';
import { DepartmentSchedulesView } from './modules/polyclinic/DepartmentSchedulesView';
import { LabResultsView } from './modules/polyclinic/LabResultsView';
import { DoctorPayoutsView } from './modules/polyclinic/DoctorPayoutsView';
import { PharmacyView } from './modules/polyclinic/PharmacyView';
import { UrgentHandoverView } from './modules/polyclinic/UrgentHandoverView';

// Hospital Mode
import { ErBoardView } from './modules/hospital/ErBoardView';
import { AdmissionsBedsView } from './modules/hospital/AdmissionsBedsView';
import { NursingWorklistView } from './modules/hospital/NursingWorklistView';
import { InpatientBillingView } from './modules/hospital/InpatientBillingView';
import { TpaClaimsView } from './modules/hospital/TpaClaimsView';
import { DischargeView } from './modules/hospital/DischargeView';
import { OperatingTheatreView } from './modules/hospital/OperatingTheatreView';
import { LabImagingConnectionsView } from './modules/hospital/LabImagingConnectionsView';

// Organization & SaaS Admin
import { FacilitySetupView } from './modules/admin/FacilitySetupView';
import { StaffRbacView } from './modules/admin/StaffRbacView';
import { ReportsExportsView } from './modules/admin/ReportsExportsView';
import { DataImportView } from './modules/admin/DataImportView';
import { AuditHistoryView } from './modules/admin/AuditHistoryView';
import { BackupsDowntimeView } from './modules/admin/BackupsDowntimeView';
import { AbdmSettingsView } from './modules/admin/AbdmSettingsView';
import { SaasAdminView } from './modules/admin/SaasAdminView';

const ActiveScreen: React.FC = () => {
  const { route } = useClinic();

  switch (route) {
    case 'queue':
      return <QueueView />;
    case 'appointments':
      return <AppointmentsView />;
    case 'billing':
      return <BillingView />;
    case 'shared-reception':
      return <SharedReceptionView />;
    case 'dept-schedules':
      return <DepartmentSchedulesView />;
    case 'lab-results':
      return <LabResultsView />;
    case 'doctor-payouts':
      return <DoctorPayoutsView />;
    case 'pharmacy':
      return <PharmacyView />;
    case 'urgent-handover':
      return <UrgentHandoverView />;
    case 'er-board':
      return <ErBoardView />;
    case 'admissions-beds':
      return <AdmissionsBedsView />;
    case 'nursing-worklist':
      return <NursingWorklistView />;
    case 'ipd-billing':
      return <InpatientBillingView />;
    case 'tpa-claims':
      return <TpaClaimsView />;
    case 'discharge':
      return <DischargeView />;
    case 'operating-theatre':
      return <OperatingTheatreView />;
    case 'lis-pacs':
      return <LabImagingConnectionsView />;
    case 'facility-setup':
      return <FacilitySetupView />;
    case 'staff-rbac':
      return <StaffRbacView />;
    case 'reports-exports':
      return <ReportsExportsView />;
    case 'data-import':
      return <DataImportView />;
    case 'audit-history':
      return <AuditHistoryView />;
    case 'backups-downtime':
      return <BackupsDowntimeView />;
    case 'abdm-settings':
      return <AbdmSettingsView />;
    case 'saas-admin':
      return <SaasAdminView />;
    default:
      return <QueueView />;
  }
};

export const App: React.FC = () => {
  return (
    <ClinicProvider>
      <WorkspaceShell>
        <ActiveScreen />
      </WorkspaceShell>
      <PatientRegistrationDrawer />
      <PatientChartDrawer />
      <EmergencyModal />
      <PrescriptionPrintModal />
    </ClinicProvider>
  );
};

export default App;
