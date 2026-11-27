export interface Patient {
  id: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  createdAt: string;
}

export interface PatientRequest {
  name: string;
  gender: string;
  age: number | null;
  phone: string;
}

export type AppointmentStatus = 'BOOKED' | 'COMPLETED';

export interface Appointment {
  id: number;
  patient: Patient;
  doctorName: string;
  appointmentTime: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface AppointmentRequest {
  patientId: number | null;
  doctorName: string;
  appointmentTime: string;
}

export interface Consultation {
  id: number;
  appointment: Appointment;
  bloodPressure: string;
  temperature: string;
  notes: string;
  completedAt: string;
}

export interface ConsultationRequest {
  appointmentId: number | null;
  bloodPressure: string;
  temperature: string;
  notes: string;
}
