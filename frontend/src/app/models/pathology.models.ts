export interface LabTest {
  id: number;
  name: string;
  code: string;
  sampleType: string;
  normalRange: string;
  price: number;
  createdAt: string;
}

export interface LabTestRequest {
  name: string;
  code: string;
  sampleType: string;
  normalRange: string;
  price: number | null;
}

export type OrderStatus = 'PENDING' | 'COMPLETED';

export interface TestOrder {
  id: number;
  orderNumber: string;
  patientName: string;
  phone: string;
  test: LabTest;
  orderDate: string;
  status: OrderStatus;
  createdAt: string;
}

export interface TestOrderRequest {
  patientName: string;
  phone: string;
  testId: number | null;
  orderDate: string;
}

export interface TestResult {
  id: number;
  order: TestOrder;
  resultValue: string;
  technicianNotes: string;
  completedAt: string;
}

export interface TestResultRequest {
  orderId: number | null;
  resultValue: string;
  technicianNotes: string;
}
