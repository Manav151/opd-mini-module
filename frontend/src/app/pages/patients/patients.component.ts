import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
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
  patients = signal<Patient[]>([]);
  loading = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  searchText = '';
  patient: PatientRequest = {
    name: '',
    gender: 'Male',
    age: null,
    phone: '',
  };

  constructor(private api: OpdApiService) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(query?: string): void {
    this.loading.set(true);
    this.api.getPatients(query).subscribe({
      next: (list) => {
        this.patients.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Could not load patients. Make sure backend is running.');
        this.loading.set(false);
      },
    });
  }

  searchPatients(): void {
    this.loadPatients(this.searchText);
  }

  clearSearch(): void {
    this.searchText = '';
    this.loadPatients();
  }

  addPatient(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid) {
      this.errorMsg.set('Please fill all required fields.');
      return;
    }

    this.saving.set(true);
    this.api.createPatient(this.patient).subscribe({
      next: (created) => {
        this.successMsg.set(`Patient "${created.name}" added.`);
        this.patient = { name: '', gender: 'Male', age: null, phone: '' };
        form.resetForm({ gender: 'Male' });
        this.saving.set(false);
        this.loadPatients(this.searchText);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to add patient.');
        this.saving.set(false);
      },
    });
  }
}
