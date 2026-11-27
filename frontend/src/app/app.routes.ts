import { Routes } from '@angular/router';
import { AppointmentsComponent } from './pages/appointments/appointments.component';
import { ConsultationsComponent } from './pages/consultations/consultations.component';
import { PatientsComponent } from './pages/patients/patients.component';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'patients', component: PatientsComponent, title: 'Patients — OPD Care' },
  { path: 'appointments', component: AppointmentsComponent, title: 'Appointments — OPD Care' },
  { path: 'consultations', component: ConsultationsComponent, title: 'Consultation — OPD Care' },
  { path: '**', redirectTo: 'patients' },
];
