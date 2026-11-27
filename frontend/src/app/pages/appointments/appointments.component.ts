import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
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
  patients = signal<Patient[]>([]);
  appointments = signal<Appointment[]>([]);
  loading = signal(false);
  saving = signal(false);
  showAll = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  booking: AppointmentRequest = {
    patientId: null,
    doctorName: '',
    appointmentTime: this.currentDateTime(),
  };

  constructor(private api: OpdApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const patientId = this.route.snapshot.queryParamMap.get('patientId');
    if (patientId) {
      this.booking.patientId = Number(patientId);
    }

    this.api.getPatients().subscribe({
      next: (list) => this.patients.set(list),
    });

    this.loadAppointments();
  }

  switchView(all: boolean): void {
    this.showAll.set(all);
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.loading.set(true);
    const request = this.showAll()
      ? this.api.getAllAppointments()
      : this.api.getTodaysAppointments();

    request.subscribe({
      next: (list) => {
        this.appointments.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Could not load appointments.');
        this.loading.set(false);
      },
    });
  }

  bookAppointment(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid || !this.booking.patientId) {
      this.errorMsg.set('Please select patient, doctor, and date/time.');
      return;
    }

    this.saving.set(true);
    this.api.bookAppointment(this.booking).subscribe({
      next: (saved) => {
        this.successMsg.set(`Booked appointment for ${saved.patient.name}.`);
        const now = this.currentDateTime();
        this.booking = { patientId: null, doctorName: '', appointmentTime: now };
        form.resetForm({ patientId: null, appointmentTime: now });
        this.saving.set(false);
        this.loadAppointments();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to book appointment.');
        this.saving.set(false);
      },
    });
  }

  private currentDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }
}
