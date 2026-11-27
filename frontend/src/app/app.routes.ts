import { Routes } from '@angular/router';
import { OrdersComponent } from './pages/orders/orders.component';
import { ResultsComponent } from './pages/results/results.component';
import { TestsComponent } from './pages/tests/tests.component';

export const routes: Routes = [
  { path: '', redirectTo: 'tests', pathMatch: 'full' },
  { path: 'tests', component: TestsComponent, title: 'Test Master — Pathology Lab' },
  { path: 'orders', component: OrdersComponent, title: 'Test Orders — Pathology Lab' },
  { path: 'results', component: ResultsComponent, title: 'Result Entry — Pathology Lab' },
  { path: '**', redirectTo: 'tests' },
];
