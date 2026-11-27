import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LabTest, TestOrder, TestOrderRequest } from '../../models/pathology.models';
import { PathologyApiService } from '../../services/pathology-api.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
})
export class OrdersComponent implements OnInit {
  tests = signal<LabTest[]>([]);
  orders = signal<TestOrder[]>([]);
  loading = signal(false);
  saving = signal(false);
  showAll = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  order: TestOrderRequest = {
    patientName: '',
    phone: '',
    testId: null,
    orderDate: this.todayString(),
  };

  constructor(private api: PathologyApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const testId = this.route.snapshot.queryParamMap.get('testId');
    if (testId) {
      this.order.testId = Number(testId);
    }

    this.api.getTests().subscribe({
      next: (list) => this.tests.set(list),
    });
    this.loadOrders();
  }

  switchView(all: boolean): void {
    this.showAll.set(all);
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    const request = this.showAll()
      ? this.api.getAllOrders()
      : this.api.getTodaysOrders();

    request.subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Could not load orders.');
        this.loading.set(false);
      },
    });
  }

  createOrder(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid || !this.order.testId) {
      this.errorMsg.set('Please fill patient name, phone, test, and order date.');
      return;
    }

    this.saving.set(true);
    this.api.createOrder(this.order).subscribe({
      next: (saved) => {
        this.successMsg.set(`Order ${saved.orderNumber} created for ${saved.patientName}.`);
        const today = this.todayString();
        this.order = { patientName: '', phone: '', testId: null, orderDate: today };
        form.resetForm({ testId: null, orderDate: today });
        this.saving.set(false);
        this.loadOrders();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to create order.');
        this.saving.set(false);
      },
    });
  }

  private todayString(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  }
}
