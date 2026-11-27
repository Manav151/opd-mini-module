# Pathology Mini-Module (Test Master, Test Orders & Result Entry)

A simple, demo-ready **Pathology Lab Mini-Module** built with **Spring Boot (Java 17)**, **Spring Data JPA**, **MySQL**, and **Angular**.

---

## Project Structure

```text
├── backend/                  # Spring Boot + JPA REST API (Port 8080)
│   └── src/main/java/com/pathology/
│       ├── config/           # CORS config & global exception handler
│       ├── controller/       # REST controllers (/api/tests, /api/orders, /api/results)
│       ├── dto/              # Validation request DTOs
│       ├── entity/           # JPA entities (LabTest, TestOrder, TestResult, OrderStatus)
│       ├── repository/       # Spring Data JPA repositories
│       └── service/          # Business logic & transactional result completion
└── frontend/                 # Angular UI (Port 4200)
    └── src/app/
        ├── models/           # TypeScript interfaces
        ├── services/         # PathologyApiService (HttpClient)
        └── pages/
            ├── tests/        # Screen 1: Test Master (Create / List / Search)
            ├── orders/       # Screen 2: Test Order (Create / Today's List)
            └── results/      # Screen 3: Result Entry Form & Completed Report (Print/PDF)
```

---

## Setup & Run Instructions

### 1. Database (MySQL)
```sql
CREATE DATABASE IF NOT EXISTS pathology_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Default connection in `backend/src/main/resources/application.properties`:
- URL: `jdbc:mysql://localhost:3306/pathology_db?...`
- Username: `root` (empty password; update if needed)

### 2. Backend (Spring Boot)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Hibernate (`ddl-auto=update`) automatically creates `lab_tests`, `test_orders`, and `test_results` in `pathology_db`. API runs at `http://localhost:8080`.

### 3. Frontend (Angular)
```powershell
cd frontend
npm install
npm start
```
UI runs at `http://localhost:4200`.

---

## REST API Endpoints

| Module | Method & Path | Description |
| :--- | :--- | :--- |
| **Test Master** | `POST /api/tests` | Add a pathology test (`name`, `code`, `sampleType`, `normalRange`, `price`) |
| **Test Master** | `GET /api/tests?q=...` | List all tests or search by test name |
| **Test Orders** | `POST /api/orders` | Create an order (`patientName`, `phone`, `testId`, `orderDate`) with unique `orderNumber` |
| **Test Orders** | `GET /api/orders/today` | List all orders for today |
| **Test Orders** | `GET /api/orders` | List all orders |
| **Result Entry** | `POST /api/results` | Enter `resultValue` + `technicianNotes` and mark order `COMPLETED` |
| **Result Entry** | `GET /api/results/order/{orderId}` | View completed result for an order |

---

## Functional Flow & Code Flow (Assessment Guide)

### Functional Flow
1. **Test Master (`/tests`):** Lab admin defines available pathology tests (`name`, `code`, `sampleType`, `normalRange`, `price`) and can search tests by name.
2. **Test Order (`/orders`):** Staff enters `patientName`, `phone`, selects a test, and chooses `orderDate`. The backend assigns a unique `orderNumber` (`ORD-YYYYMMDD-0001`). Today's orders appear immediately with `PENDING` / `COMPLETED` status.
3. **Result Entry (`/results`):** Lab technician selects a `PENDING` order, sees its test normal range reference, enters `resultValue` and `technicianNotes`, and clicks **Mark Result Completed**. The order status updates to `COMPLETED`, and the full lab report (with **Print / Save PDF**) is viewable on the right.

### Code Flow
1. **Angular Component** (`TestsComponent`, `OrdersComponent`, `ResultsComponent`) collects form inputs via `[(ngModel)]` and calls `PathologyApiService`.
2. **`PathologyApiService`** sends HTTP JSON requests via Angular `HttpClient` to `http://localhost:8080/api/...` (enabled via `CorsConfig`).
3. **Spring `@RestController`** validates request DTOs (`@Valid`) and delegates to the `@Service` layer (`GlobalExceptionHandler` handles 400/404/409 JSON errors).
4. **`@Service` & Spring Data JPA** persist to MySQL: `TestOrderService` generates the unique `orderNumber`, and `TestResultService.enterResult` runs inside `@Transactional` to save the `TestResult` and update `TestOrder.status` to `COMPLETED`.
