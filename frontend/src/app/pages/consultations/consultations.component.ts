import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Appointment,
  Consultation,
  ConsultationRequest,
  Patient,
} from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';

@Component({
  selector: 'app-consultations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './consultations.component.html',
  styleUrl: './consultations.component.css',
})
export class ConsultationsComponent implements OnInit {
  patients = signal<Patient[]>([]);
  appointments = signal<Appointment[]>([]);
  bookedAppointments = computed(() =>
    this.appointments().filter((a) => a.status === 'BOOKED')
  );
  history = signal<Consultation[]>([]);
  loadingHistory = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  selectedPatientId: number | null = null;
  consultation: ConsultationRequest = {
    appointmentId: null,
    bloodPressure: '',
    temperature: '',
    notes: '',
  };

  constructor(private api: OpdApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const apptId = this.route.snapshot.queryParamMap.get('appointmentId');
    const patientId = this.route.snapshot.queryParamMap.get('patientId');

    if (apptId) {
      this.consultation.appointmentId = Number(apptId);
    }
    if (patientId) {
      this.selectedPatientId = Number(patientId);
      this.loadHistory(this.selectedPatientId);
    }

    this.api.getPatients().subscribe({
      next: (list) => this.patients.set(list),
    });
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.api.getAllAppointments().subscribe({
      next: (list) => this.appointments.set(list),
    });
  }

  onSelectAppointment(appointmentId: number | null): void {
    if (!appointmentId) return;
    const found = this.appointments().find((a) => a.id === appointmentId);
    if (found) {
      this.selectedPatientId = found.patient.id;
      this.loadHistory(found.patient.id);
    }
  }

  loadHistory(patientId: number | null): void {
    if (!patientId) {
      this.history.set([]);
      return;
    }
    this.loadingHistory.set(true);
    this.api.getPatientConsultations(patientId).subscribe({
      next: (list) => {
        this.history.set(list);
        this.loadingHistory.set(false);
      },
      error: () => {
        this.errorMsg.set('Could not load consultation history.');
        this.loadingHistory.set(false);
      },
    });
  }

  saveConsultation(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid || !this.consultation.appointmentId) {
      this.errorMsg.set('Please select an appointment and enter vitals and notes.');
      return;
    }

    this.saving.set(true);
    this.api.completeConsultation(this.consultation).subscribe({
      next: (saved) => {
        const patientId = saved.appointment.patient.id;
        this.successMsg.set(`Consultation completed for ${saved.appointment.patient.name}.`);
        this.consultation = {
          appointmentId: null,
          bloodPressure: '',
          temperature: '',
          notes: '',
        };
        form.resetForm();
        this.saving.set(false);
        this.selectedPatientId = patientId;
        this.loadAppointments();
        this.loadHistory(patientId);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to complete consultation.');
        this.saving.set(false);
      },
    });
  }
}
