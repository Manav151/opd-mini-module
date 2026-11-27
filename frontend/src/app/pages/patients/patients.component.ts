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
  templateUrl: './patients.component.html',
  styleUrl: './patients.component.css',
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
