# OPD Mini-Module (Patient Registration, Appointment Booking & Consultation Summary)

A clean, demo-ready Outpatient Department (OPD) mini-module built with **Spring Boot 4 (Java 17)**, **Spring Data JPA**, **MySQL**, and **Angular**.

---

## Project Structure

```text
├── backend/                  # Spring Boot + JPA REST API (Port 8080)
│   └── src/main/java/com/opd/
│       ├── config/           # CORS configuration & global exception handler
│       ├── controller/       # REST controllers (/api/patients, /api/appointments, /api/consultations)
│       ├── dto/              # Jakarta Bean Validation request records
│       ├── entity/           # JPA entities (Patient, Appointment, Consultation) & AppointmentStatus enum
│       ├── repository/       # Spring Data JPA repositories
│       └── service/          # Business logic & transactional consultation completion
└── frontend/                 # Angular standalone UI (Port 4200)
    └── src/app/
        ├── models/           # TypeScript interfaces matching backend JSON
        ├── services/         # OpdApiService (HttpClient)
        └── pages/
            ├── patients/     # Screen 1: Patient Register / List / Search
            ├── appointments/ # Screen 2: Appointment Book / Today's List
            └── consultations/# Screen 3: Consultation Form & Completed History
```

---

## Prerequisites & Local Setup

- **Java 17+** (uses bundled Maven Wrapper `mvnw.cmd` — no global Maven required)
- **Node.js 20+ & npm**
- **MySQL / MariaDB** running on `localhost:3306`

### 1. Create Database
```sql
CREATE DATABASE IF NOT EXISTS opd_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Default datasource config in `backend/src/main/resources/application.properties`:
- URL: `jdbc:mysql://localhost:3306/opd_db?...`
- Username: `root` (empty password; update if your local MySQL uses a password)

### 2. Run Backend (Spring Boot)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Hibernate (`ddl-auto=update`) automatically creates the `patients`, `appointments`, and `consultations` tables on startup. Backend runs at `http://localhost:8080`.

### 3. Run Frontend (Angular)
```powershell
cd frontend
npm install
npm start
```
Frontend runs at `http://localhost:4200`.

---

## REST API Endpoints

| Module | Method & Path | Description |
| :--- | :--- | :--- |
| **Patients** | `POST /api/patients` | Register a new patient (`name`, `gender`, `age`, `phone`) |
| **Patients** | `GET /api/patients?q=...` | List all patients or search by `name` / `phone` |
| **Patients** | `GET /api/patients/{id}` | Fetch patient by ID |
| **Appointments** | `POST /api/appointments` | Book an appointment (`patientId`, `doctorName`, `appointmentTime`) |
| **Appointments** | `GET /api/appointments/today` | List today's appointments ordered by time |
| **Appointments** | `GET /api/appointments` | List all appointments |
| **Consultations** | `POST /api/consultations` | Save vitals (`bloodPressure`, `temperature`), `notes`, and mark appointment `COMPLETED` |
| **Consultations** | `GET /api/consultations/patient/{patientId}` | View completed consultations for a patient |

---

## Code Flow & Functional Flow (Review Guide)

### Functional Flow
1. **Patient Registration (`/patients`):** Receptionist adds a patient (`name`, `gender`, `age`, `phone`) and can immediately search existing patients by name or phone number. Clicking **Book** or **History** deep-links to the next screens with `patientId` pre-selected.
2. **Appointment Booking (`/appointments`):** Staff selects a registered patient, enters/chooses a doctor name, and picks a date/time. The **Today's Appointments** table displays appointments for the current day with `BOOKED` / `COMPLETED` status badges. Clicking **Consult** on a `BOOKED` row opens the Consultation screen pre-populated with that appointment.
3. **Consultation Summary (`/consultations`):** Doctor selects a `BOOKED` appointment, enters two vitals (**Blood Pressure** and **Temperature**) plus short clinical notes, and clicks **Mark Consultation Complete**. The appointment status updates to `COMPLETED` and immediately appears in the patient's **Completed Consultations** history panel.

### Code Flow (Request Lifecycle)
1. **Angular Component** (`PatientsComponent` / `AppointmentsComponent` / `ConsultationsComponent`) binds form state via `[(ngModel)]` and validates required inputs.
2. **`OpdApiService`** (`frontend/src/app/services/opd-api.service.ts`) sends HTTP JSON requests via Angular `HttpClient` to `http://localhost:8080/api/...` (allowed by `CorsConfig`).
3. **Spring `@RestController`** validates incoming DTOs (`@Valid` on `PatientRequest`, `AppointmentRequest`, `ConsultationRequest`). Validation/not-found/conflict errors are formatted cleanly by `GlobalExceptionHandler`.
4. **`@Service` Layer** executes business rules — notably `ConsultationService.completeConsultation(...)` runs inside `@Transactional` to prevent duplicate completions (`409 Conflict`), flips `Appointment.status` from `BOOKED` to `COMPLETED`, and persists the `Consultation` linked via `@OneToOne`.
5. **Spring Data JPA Repositories** persist and query MySQL tables (`patients`, `appointments`, `consultations`).
