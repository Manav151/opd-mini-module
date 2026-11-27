import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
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
  private readonly api = inject(OpdApiService);
  private readonly route = inject(ActivatedRoute);

  readonly patients = signal<Patient[]>([]);
  readonly allAppointments = signal<Appointment[]>([]);
  readonly bookedAppointments = computed(() =>
    this.allAppointments().filter((a) => a.status === 'BOOKED')
  );
  readonly history = signal<Consultation[]>([]);
  readonly loadingHistory = signal(false);
  readonly submitting = signal(false);
  readonly successMsg = signal('');
  readonly errorMsg = signal('');

  selectedPatientId: number | null = null;
  formModel: ConsultationRequest = {
    appointmentId: null,
    bloodPressure: '',
    temperature: '',
    notes: '',
  };

  ngOnInit(): void {
    const qApptId = this.route.snapshot.queryParamMap.get('appointmentId');
    const qPatientId = this.route.snapshot.queryParamMap.get('patientId');

    if (qApptId && !Number.isNaN(Number(qApptId))) {
      this.formModel.appointmentId = Number(qApptId);
    }
    if (qPatientId && !Number.isNaN(Number(qPatientId))) {
      this.selectedPatientId = Number(qPatientId);
      this.loadPatientHistory(this.selectedPatientId);
    }

    this.api.getPatients().subscribe({
      next: (data) => this.patients.set(data),
    });
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.api.getAllAppointments().subscribe({
      next: (data) => this.allAppointments.set(data),
    });
  }

  onAppointmentSelected(appointmentId: number | null): void {
    if (!appointmentId) return;
    const match = this.allAppointments().find((a) => a.id === appointmentId);
    if (match) {
      this.selectedPatientId = match.patient.id;
      this.loadPatientHistory(match.patient.id);
    }
  }

  loadPatientHistory(patientId: number | null): void {
    if (!patientId) {
      this.history.set([]);
      return;
    }
    this.loadingHistory.set(true);
    this.api.getPatientConsultations(patientId).subscribe({
      next: (data) => {
        this.history.set(data);
        this.loadingHistory.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load consultation history.');
        this.loadingHistory.set(false);
      },
    });
  }

  onSubmit(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid || !this.formModel.appointmentId) {
      this.errorMsg.set('Please select an appointment and fill in vitals and clinical notes.');
      return;
    }

    this.submitting.set(true);
    this.api.completeConsultation(this.formModel).subscribe({
      next: (saved) => {
        const patientId = saved.appointment.patient.id;
        this.successMsg.set(
          `Consultation marked COMPLETE for ${saved.appointment.patient.name}.`
        );
        this.formModel = {
          appointmentId: null,
          bloodPressure: '',
          temperature: '',
          notes: '',
        };
        form.resetForm();
        this.submitting.set(false);
        this.selectedPatientId = patientId;
        this.loadAppointments();
        this.loadPatientHistory(patientId);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to complete consultation.');
        this.submitting.set(false);
      },
    });
  }
}
