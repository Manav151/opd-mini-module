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
  template: `
    <div class="grid-layout">
      <section class="card" aria-labelledby="book-appt-heading">
        <h2 id="book-appt-heading" class="card-title">Book Appointment</h2>
        <p class="card-subtitle">Schedule an OPD visit for a registered patient.</p>

        @if (successMsg()) {
          <div class="alert alert-success" role="status" aria-live="polite">
            {{ successMsg() }}
          </div>
        }
        @if (errorMsg()) {
          <div class="alert alert-error" role="alert" aria-live="assertive">
            {{ errorMsg() }}
          </div>
        }

        <form #apptForm="ngForm" (ngSubmit)="onSubmit(apptForm)" aria-labelledby="book-appt-heading">
          <div class="field">
            <label for="appt-patient">Patient <span class="req" aria-hidden="true">*</span></label>
            <select
              id="appt-patient"
              name="patientId"
              [(ngModel)]="formModel.patientId"
              required
            >
              <option [ngValue]="null" disabled>-- Select a patient --</option>
              @for (p of patients(); track p.id) {
                <option [ngValue]="p.id">{{ p.name }} ({{ p.phone }})</option>
              }
            </select>
            @if (patients().length === 0) {
              <span class="hint">
                No patients registered yet. <a routerLink="/patients">Register a patient first</a>.
              </span>
            }
          </div>

          <div class="field">
            <label for="appt-doctor">Doctor Name <span class="req" aria-hidden="true">*</span></label>
            <input
              id="appt-doctor"
              name="doctorName"
              type="text"
              list="doctor-suggestions"
              [(ngModel)]="formModel.doctorName"
              required
              maxlength="120"
              placeholder="e.g. Dr. Mehta"
            />
            <datalist id="doctor-suggestions">
              <option value="Dr. Mehta (General Medicine)"></option>
              <option value="Dr. Sharma (Pediatrics)"></option>
              <option value="Dr. Iyer (Cardiology)"></option>
              <option value="Dr. Khan (Orthopedics)"></option>
            </datalist>
          </div>

          <div class="field">
            <label for="appt-time">Date &amp; Time <span class="req" aria-hidden="true">*</span></label>
            <input
              id="appt-time"
              name="appointmentTime"
              type="datetime-local"
              [(ngModel)]="formModel.appointmentTime"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary full-width" [disabled]="submitting()">
            {{ submitting() ? 'Booking...' : 'Book Appointment' }}
          </button>
        </form>
      </section>

      <section class="card" aria-labelledby="today-appt-heading">
        <div class="list-header">
          <div>
            <h2 id="today-appt-heading" class="card-title">
              {{ showAll() ? 'All Appointments' : "Today's Appointments" }}
            </h2>
            <p class="card-subtitle">
              {{ appointments().length }} appointment{{ appointments().length === 1 ? '' : 's' }}
            </p>
          </div>
          <div class="tab-toggle" role="group" aria-label="Appointment filter">
            <button
              type="button"
              class="btn btn-sm"
              [class.btn-primary]="!showAll()"
              [class.btn-secondary]="showAll()"
              (click)="toggleScope(false)"
            >
              Today
            </button>
            <button
              type="button"
              class="btn btn-sm"
              [class.btn-primary]="showAll()"
              [class.btn-secondary]="!showAll()"
              (click)="toggleScope(true)"
            >
              All
            </button>
          </div>
        </div>

        @if (loading()) {
          <p class="empty-state">Loading appointments...</p>
        } @else if (appointments().length === 0) {
          <p class="empty-state">
            {{ showAll() ? 'No appointments booked yet.' : 'No appointments scheduled for today.' }}
          </p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                @for (a of appointments(); track a.id) {
                  <tr>
                    <td>{{ a.appointmentTime | date: 'dd MMM, hh:mm a' }}</td>
                    <td>
                      <strong>{{ a.patient.name }}</strong>
                      <div class="hint">{{ a.patient.phone }}</div>
                    </td>
                    <td>{{ a.doctorName }}</td>
                    <td>
                      <span
                        class="badge"
                        [class.badge-booked]="a.status === 'BOOKED'"
                        [class.badge-completed]="a.status === 'COMPLETED'"
                      >
                        {{ a.status }}
                      </span>
                    </td>
                    <td>
                      @if (a.status === 'BOOKED') {
                        <a
                          class="btn btn-primary btn-sm"
                          [routerLink]="['/consultations']"
                          [queryParams]="{ appointmentId: a.id, patientId: a.patient.id }"
                        >
                          Consult
                        </a>
                      } @else {
                        <a
                          class="btn btn-secondary btn-sm"
                          [routerLink]="['/consultations']"
                          [queryParams]="{ patientId: a.patient.id }"
                        >
                          View Summary
                        </a>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `,
  styles: `
    .grid-layout {
      display: grid;
      grid-template-columns: minmax(290px, 380px) 1fr;
      gap: 1.5rem;
      align-items: start;
    }
    @media (max-width: 900px) {
      .grid-layout {
        grid-template-columns: 1fr;
      }
    }
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 0.75rem;
    }
    .list-header .card-subtitle {
      margin-bottom: 0;
    }
    .tab-toggle {
      display: flex;
      gap: 0.4rem;
    }
    .full-width {
      width: 100%;
    }
  `,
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
