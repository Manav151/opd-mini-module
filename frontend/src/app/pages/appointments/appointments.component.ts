import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Appointment, AppointmentRequest, Patient } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './appointments.component.html',
  styleUrl: './appointments.component.css',
})
export class AppointmentsComponent implements OnInit {
  private readonly api = inject(OpdApiService);
  private readonly route = inject(ActivatedRoute);

  readonly patients = signal<Patient[]>([]);
  readonly appointments = signal<Appointment[]>([]);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly showAll = signal(false);
  readonly successMsg = signal('');
  readonly errorMsg = signal('');

  formModel: AppointmentRequest = {
    patientId: null,
    doctorName: '',
    appointmentTime: this.defaultDateTimeLocal(),
  };

  ngOnInit(): void {
    const qPatientId = this.route.snapshot.queryParamMap.get('patientId');
    if (qPatientId && !Number.isNaN(Number(qPatientId))) {
      this.formModel.patientId = Number(qPatientId);
    }

    this.api.getPatients().subscribe({
      next: (data) => this.patients.set(data),
    });

    this.loadAppointments();
  }

  toggleScope(all: boolean): void {
    this.showAll.set(all);
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.loading.set(true);
    const req$ = this.showAll()
      ? this.api.getAllAppointments()
      : this.api.getTodaysAppointments();

    req$.subscribe({
      next: (data) => {
        this.appointments.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load appointments.');
        this.loading.set(false);
      },
    });
  }

  onSubmit(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid || !this.formModel.patientId) {
      this.errorMsg.set('Please select a patient, doctor, and appointment date/time.');
      return;
    }

    this.submitting.set(true);
    this.api.bookAppointment(this.formModel).subscribe({
      next: (created) => {
        this.successMsg.set(
          `Appointment booked for ${created.patient.name} with ${created.doctorName}.`
        );
        const resetTime = this.defaultDateTimeLocal();
        this.formModel = {
          patientId: null,
          doctorName: '',
          appointmentTime: resetTime,
        };
        form.resetForm({ patientId: null, appointmentTime: resetTime });
        this.submitting.set(false);
        this.loadAppointments();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to book appointment.');
        this.submitting.set(false);
      },
    });
  }

  private defaultDateTimeLocal(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }
}
