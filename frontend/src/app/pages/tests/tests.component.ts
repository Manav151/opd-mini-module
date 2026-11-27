import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LabTest, LabTestRequest } from '../../models/pathology.models';
import { PathologyApiService } from '../../services/pathology-api.service';

@Component({
  selector: 'app-tests',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './tests.component.html',
  styleUrl: './tests.component.css',
})
export class TestsComponent implements OnInit {
  tests = signal<LabTest[]>([]);
  loading = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  searchText = '';
  test: LabTestRequest = {
    name: '',
    code: '',
    sampleType: 'Blood',
    normalRange: '',
    price: null,
  };

  constructor(private api: PathologyApiService) {}

  ngOnInit(): void {
    this.loadTests();
  }

  loadTests(query?: string): void {
    this.loading.set(true);
    this.api.getTests(query).subscribe({
      next: (list) => {
        this.tests.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Could not load tests. Make sure backend is running.');
        this.loading.set(false);
      },
    });
  }

  searchTests(): void {
    this.loadTests(this.searchText);
  }

  clearSearch(): void {
    this.searchText = '';
    this.loadTests();
  }

  addTest(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid) {
      this.errorMsg.set('Please fill all required test fields.');
      return;
    }

    this.saving.set(true);
    this.api.createTest(this.test).subscribe({
      next: (created) => {
        this.successMsg.set(`Test "${created.name}" (${created.code}) added.`);
        this.test = { name: '', code: '', sampleType: 'Blood', normalRange: '', price: null };
        form.resetForm({ sampleType: 'Blood' });
        this.saving.set(false);
        this.loadTests(this.searchText);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to add test.');
        this.saving.set(false);
      },
    });
  }
}
