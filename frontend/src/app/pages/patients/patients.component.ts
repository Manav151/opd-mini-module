import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Patient, PatientRequest } from '../../models/opd.models';
import { OpdApiService } from '../../services/opd-api.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="grid-layout">
      <section class="card" aria-labelledby="patient-form-heading">
        <h2 id="patient-form-heading" class="card-title">Register Patient</h2>
        <p class="card-subtitle">Add a new OPD patient record.</p>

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

        <form #patientForm="ngForm" (ngSubmit)="onSubmit(patientForm)" aria-labelledby="patient-form-heading">
          <div class="field">
            <label for="patient-name">Full Name <span class="req" aria-hidden="true">*</span></label>
            <input
              id="patient-name"
              name="name"
              type="text"
              [(ngModel)]="formModel.name"
              required
              maxlength="120"
              autocomplete="name"
              placeholder="e.g. Aarav Sharma"
            />
          </div>

          <fieldset class="gender-group">
            <legend class="field-legend">Gender <span class="req" aria-hidden="true">*</span></legend>
            <div class="radio-row">
              @for (option of genderOptions; track option) {
                <div class="radio-item">
                  <input
                    [id]="'gender-' + option.toLowerCase()"
                    type="radio"
                    name="gender"
                    [value]="option"
                    [(ngModel)]="formModel.gender"
                    required
                  />
                  <label [for]="'gender-' + option.toLowerCase()">{{ option }}</label>
                </div>
              }
            </div>
          </fieldset>

          <div class="two-col">
            <div class="field">
              <label for="patient-age">Age (years) <span class="req" aria-hidden="true">*</span></label>
              <input
                id="patient-age"
                name="age"
                type="number"
                [(ngModel)]="formModel.age"
                required
                min="0"
                max="150"
                inputmode="numeric"
                placeholder="e.g. 34"
              />
            </div>

            <div class="field">
              <label for="patient-phone">Phone Number <span class="req" aria-hidden="true">*</span></label>
              <input
                id="patient-phone"
                name="phone"
                type="tel"
                [(ngModel)]="formModel.phone"
                required
                maxlength="20"
                autocomplete="tel"
                inputmode="tel"
                placeholder="e.g. 9876543210"
              />
            </div>
          </div>

          <button type="submit" class="btn btn-primary full-width" [disabled]="submitting()">
            {{ submitting() ? 'Registering...' : 'Add Patient' }}
          </button>
        </form>
      </section>

      <section class="card" aria-labelledby="patient-list-heading">
        <div class="list-header">
          <div>
            <h2 id="patient-list-heading" class="card-title">Patient Directory</h2>
            <p class="card-subtitle">
              {{ patients().length }} patient{{ patients().length === 1 ? '' : 's' }} found
            </p>
          </div>
        </div>

        <search>
          <form class="search-bar" (ngSubmit)="onSearch()">
            <label for="patient-search" class="visually-hidden">Search by name or phone</label>
            <input
              id="patient-search"
              name="q"
              type="search"
              [(ngModel)]="searchQuery"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              placeholder="Search by patient name or phone..."
            />
            <button type="submit" class="btn btn-primary">Search</button>
            @if (searchQuery) {
              <button type="button" class="btn btn-secondary" (click)="clearSearch()">Clear</button>
            }
          </form>
        </search>

        @if (loading()) {
          <p class="empty-state">Loading patients...</p>
        } @else if (patients().length === 0) {
          <p class="empty-state">No matching patients found. Register a patient on the left to begin.</p>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of patients(); track p.id) {
                  <tr>
                    <td>#{{ p.id }}</td>
                    <td><strong>{{ p.name }}</strong></td>
                    <td>{{ p.gender }}</td>
                    <td>{{ p.age }}</td>
                    <td>{{ p.phone }}</td>
                    <td class="actions-cell">
                      <a
                        class="btn btn-secondary btn-sm"
                        [routerLink]="['/appointments']"
                        [queryParams]="{ patientId: p.id }"
                      >
                        Book
                      </a>
                      <a
                        class="btn btn-secondary btn-sm"
                        [routerLink]="['/consultations']"
                        [queryParams]="{ patientId: p.id }"
                      >
                        History
                      </a>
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
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .gender-group {
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.65rem 0.85rem;
      margin: 0 0 1rem;
    }
    .radio-row {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 0.35rem;
    }
    .radio-item {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      min-height: 36px;
    }
    .radio-item input[type='radio'] {
      accent-color: var(--primary);
      width: 18px;
      height: 18px;
      margin: 0;
    }
    .radio-item label {
      font-weight: 500;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .full-width {
      width: 100%;
    }
    .search-bar {
      display: flex;
      gap: 0.5rem;
      margin-block-end: 1rem;
      flex-wrap: wrap;
    }
    .search-bar input[type='search'] {
      flex: 1;
      min-width: 180px;
    }
    .actions-cell {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }
  `,
})
export class PatientsComponent implements OnInit {
  private readonly api = inject(OpdApiService);

  readonly genderOptions = ['Male', 'Female', 'Other'];
  readonly patients = signal<Patient[]>([]);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly successMsg = signal('');
  readonly errorMsg = signal('');

  searchQuery = '';
  formModel: PatientRequest = {
    name: '',
    gender: 'Male',
    age: null,
    phone: '',
  };

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(query?: string): void {
    this.loading.set(true);
    this.api.getPatients(query).subscribe({
      next: (data) => {
        this.patients.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load patients. Check that the backend server is running.');
        this.loading.set(false);
      },
    });
  }

  onSearch(): void {
    this.loadPatients(this.searchQuery);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.loadPatients();
  }

  onSubmit(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid) {
      this.errorMsg.set('Please fill in all required patient details.');
      return;
    }

    this.submitting.set(true);
    this.api.createPatient(this.formModel).subscribe({
      next: (created) => {
        this.successMsg.set(`Patient "${created.name}" registered (ID #${created.id}).`);
        this.formModel = { name: '', gender: 'Male', age: null, phone: '' };
        form.resetForm({ gender: 'Male' });
        this.submitting.set(false);
        this.loadPatients(this.searchQuery);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to register patient.');
        this.submitting.set(false);
      },
    });
  }
}
