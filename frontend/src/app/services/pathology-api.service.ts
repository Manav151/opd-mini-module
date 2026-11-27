import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  LabTest,
  LabTestRequest,
  TestOrder,
  TestOrderRequest,
  TestResult,
  TestResultRequest,
} from '../models/pathology.models';

@Injectable({ providedIn: 'root' })
export class PathologyApiService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getTests(query?: string): Observable<LabTest[]> {
    let params = new HttpParams();
    if (query && query.trim().length > 0) {
      params = params.set('q', query.trim());
    }
    return this.http.get<LabTest[]>(`${this.baseUrl}/tests`, { params });
  }

  createTest(payload: LabTestRequest): Observable<LabTest> {
    return this.http.post<LabTest>(`${this.baseUrl}/tests`, payload);
  }

  getTodaysOrders(): Observable<TestOrder[]> {
    return this.http.get<TestOrder[]>(`${this.baseUrl}/orders/today`);
  }

  getAllOrders(): Observable<TestOrder[]> {
    return this.http.get<TestOrder[]>(`${this.baseUrl}/orders`);
  }

  createOrder(payload: TestOrderRequest): Observable<TestOrder> {
    return this.http.post<TestOrder>(`${this.baseUrl}/orders`, payload);
  }

  enterResult(payload: TestResultRequest): Observable<TestResult> {
    return this.http.post<TestResult>(`${this.baseUrl}/results`, payload);
  }

  getResultByOrder(orderId: number): Observable<TestResult> {
    return this.http.get<TestResult>(`${this.baseUrl}/results/order/${orderId}`);
  }

  getAllResults(): Observable<TestResult[]> {
    return this.http.get<TestResult[]>(`${this.baseUrl}/results`);
  }
}
