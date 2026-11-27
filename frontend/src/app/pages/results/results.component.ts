import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TestOrder, TestResult, TestResultRequest } from '../../models/pathology.models';
import { PathologyApiService } from '../../services/pathology-api.service';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './results.component.html',
  styleUrl: './results.component.css',
})
export class ResultsComponent implements OnInit {
  orders = signal<TestOrder[]>([]);
  pendingOrders = computed(() =>
    this.orders().filter((o) => o.status === 'PENDING')
  );
  completedOrders = computed(() =>
    this.orders().filter((o) => o.status === 'COMPLETED')
  );

  selectedResult = signal<TestResult | null>(null);
  loadingResult = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  viewOrderId: number | null = null;
  entry: TestResultRequest = {
    orderId: null,
    resultValue: '',
    technicianNotes: '',
  };

  selectedOrder = computed(() =>
    this.orders().find((o) => o.id === this.entry.orderId) || null
  );

  constructor(private api: PathologyApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const orderId = this.route.snapshot.queryParamMap.get('orderId');
    const viewId = this.route.snapshot.queryParamMap.get('viewOrderId');

    if (orderId) {
      this.entry.orderId = Number(orderId);
    }
    if (viewId) {
      this.viewOrderId = Number(viewId);
      this.loadOrderResult(this.viewOrderId);
    }

    this.loadOrders();
  }

  loadOrders(): void {
    this.api.getAllOrders().subscribe({
      next: (list) => this.orders.set(list),
    });
  }

  loadOrderResult(orderId: number | null): void {
    if (!orderId) {
      this.selectedResult.set(null);
      return;
    }
    this.loadingResult.set(true);
    this.api.getResultByOrder(orderId).subscribe({
      next: (res) => {
        this.selectedResult.set(res);
        this.loadingResult.set(false);
      },
      error: () => {
        this.selectedResult.set(null);
        this.loadingResult.set(false);
      },
    });
  }

  saveResult(form: NgForm): void {
    this.successMsg.set('');
    this.errorMsg.set('');

    if (form.invalid || !this.entry.orderId) {
      this.errorMsg.set('Please select an order and enter result value and notes.');
      return;
    }

    this.saving.set(true);
    this.api.enterResult(this.entry).subscribe({
      next: (saved) => {
        this.successMsg.set(`Result completed for order ${saved.order.orderNumber}.`);
        this.entry = { orderId: null, resultValue: '', technicianNotes: '' };
        form.resetForm();
        this.saving.set(false);
        this.viewOrderId = saved.order.id;
        this.selectedResult.set(saved);
        this.loadOrders();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to save result.');
        this.saving.set(false);
      },
    });
  }

  printReport(): void {
    window.print();
  }
}
