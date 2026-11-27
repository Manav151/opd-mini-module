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
  template: `
    <div class="grid-layout">
      <section class="card" aria-labelledby="consult-form-heading">
        <h2 id="consult-form-heading" class="card-title">Consultation Summary</h2>
        <p class="card-subtitle">Record vitals, clinical notes, and mark consultation complete.</p>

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

        <form #consultForm="ngForm" (ngSubmit)="onSubmit(consultForm)" aria-labelledby="consult-form-heading">
          <div class="field">
            <label for="consult-appt">Pending Appointment <span class="req" aria-hidden="true">*</span></label>
            <select
              id="consult-appt"
              name="appointmentId"
              [(ngModel)]="formModel.appointmentId"
              (ngModelChange)="onAppointmentSelected($event)"
              required
            >
              <option [ngValue]="null" disabled>-- Select booked appointment --</option>
              @for (a of bookedAppointments(); track a.id) {
                <option [ngValue]="a.id">
                  #{{ a.id }} — {{ a.patient.name }} with {{ a.doctorName }} ({{ a.appointmentTime | date: 'dd MMM, hh:mm a' }})
                </option>
              }
            </select>
            @if (bookedAppointments().length === 0) {
              <span class="hint">
                No pending appointments. <a routerLink="/appointments">Book an appointment</a> first.
              </span>
            }
          </div>

          <div class="two-col">
            <div class="field">
              <label for="vital-bp">Blood Pressure <span class="req" aria-hidden="true">*</span></label>
              <input
                id="vital-bp"
                name="bloodPressure"
                type="text"
                [(ngModel)]="formModel.bloodPressure"
                required
                maxlength="40"
                placeholder="e.g. 120/80 mmHg"
              />
            </div>

            <div class="field">
              <label for="vital-temp">Temperature <span class="req" aria-hidden="true">*</span></label>
              <input
                id="vital-temp"
                name="temperature"
                type="text"
                [(ngModel)]="formModel.temperature"
                required
                maxlength="40"
                placeholder="e.g. 98.6 °F"
              />
            </div>
          </div>

          <div class="field">
            <label for="consult-notes">Short Clinical Notes <span class="req" aria-hidden="true">*</span></label>
            <textarea
              id="consult-notes"
              name="notes"
              [(ngModel)]="formModel.notes"
              required
              maxlength="1000"
              placeholder="Symptoms, observation, prescription summary..."
            ></textarea>
          </div>

          <button type="submit" class="btn btn-primary full-width" [disabled]="submitting()">
            {{ submitting() ? 'Completing...' : 'Mark Consultation Complete' }}
          </button>
        </form>
      </section>

      <section class="card" aria-labelledby="consult-history-heading">
        <h2 id="consult-history-heading" class="card-title">Completed Consultations</h2>
        <p class="card-subtitle">View completed consultation history for a patient.</p>

        <div class="field">
          <label for="history-patient">Select Patient</label>
          <select
            id="history-patient"
            name="selectedPatientId"
            [(ngModel)]="selectedPatientId"
            (ngModelChange)="loadPatientHistory($event)"
          >
            <option [ngValue]="null">-- Choose a patient --</option>
            @for (p of patients(); track p.id) {
              <option [ngValue]="p.id">{{ p.name }} ({{ p.phone }})</option>
            }
          </select>
        </div>

        @if (!selectedPatientId) {
          <p class="empty-state">Select a patient above to view their completed consultations.</p>
        } @else if (loadingHistory()) {
          <p class="empty-state">Loading consultation history...</p>
        } @else if (history().length === 0) {
          <p class="empty-state">No completed consultations found for this patient yet.</p>
        } @else {
          <div class="history-list">
            @for (c of history(); track c.id) {
              <article class="history-card">
                <div class="history-head">
                  <div>
                    <strong>{{ c.appointment.doctorName }}</strong>
                    <div class="hint">
                      Completed {{ c.completedAt | date: 'dd MMM yyyy, hh:mm a' }}
                    </div>
                  </div>
                  <span class="badge badge-completed">COMPLETED</span>
                </div>
                <div class="vitals-row">
                  <span class="vital-chip"><strong>BP:</strong> {{ c.bloodPressure }}</span>
                  <span class="vital-chip"><strong>Temp:</strong> {{ c.temperature }}</span>
                </div>
                <p class="notes-text">{{ c.notes }}</p>
              </article>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: `
    .grid-layout {
      display: grid;
      grid-template-columns: minmax(300px, 420px) 1fr;
      gap: 1.5rem;
      align-items: start;
    }
    @media (max-width: 900px) {
      .grid-layout {
        grid-template-columns: 1fr;
      }
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .full-width {
      width: 100%;
    }
    .history-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .history-card {
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.9rem 1rem;
      background: var(--surface-subtle);
    }
    .history-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5rem;
      margin-bottom: 0.6rem;
    }
    .vitals-row {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
      margin-bottom: 0.55rem;
    }
    .vital-chip {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 0.25rem 0.6rem;
      font-size: 0.85rem;
    }
    .notes-text {
      margin: 0;
      font-size: 0.92rem;
      color: var(--text);
      white-space: pre-wrap;
    }
  `,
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
