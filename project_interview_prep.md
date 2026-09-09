# 🎓 AI-Powered Campus Problem Intelligence System — Complete Interview Preparation Document

---

## 1. Project Overview

The **AI-Powered Campus Problem Intelligence System** (`campus-intelligence`) is an enterprise-style, full-stack campus complaint and operational incident management platform. It automates problem reporting for students, rule-based department routing, dynamic multi-factor priority scoring, background SLA monitoring via cron scheduling, Jaccard similarity duplicate complaint detection, master incident aggregation, and Recharts interactive analytics for campus administrators.

The system is designed with a **stateless, microservice-ready backend** built in **Java 17 & Spring Boot 3.2**, paired with a **single-page application (SPA) frontend** in **React 18, Vite 5, Tailwind CSS 3, and Redux Toolkit**.

---

## 2. Problem Statement

Traditional university campus grievance management systems suffer from several major operational bottlenecks:
1. **Manual Routing Delays**: Complaints submitted by students are manually triaged by administrators, causing severe delays in routing to appropriate maintenance/IT departments.
2. **Static Priority & SLA Ignorance**: High-impact infrastructure issues (e.g., power failures in exam halls affecting 100+ students) are treated with the same urgency as single-user minor queries.
3. **Redundant & Duplicate Filing**: When a major issue occurs (e.g., campus WiFi down), dozens of students file identical tickets, cluttering the staff work queue and splitting resolution efforts.
4. **Lack of SLA Compliance Visibility**: Department heads lack real-time warnings before resolution deadlines breach, leading to unaddressed grievances and low student satisfaction.

---

## 3. Objectives

- **Automate Department Assignment**: Instantly map complaints to departments using keyword rule-matching and category fallbacks.
- **Quantify Urgency Dynamic Scoring**: Compute a priority score (0–100) using affected headcount, severity level, and category criticality.
- **Proactive SLA Alarm Monitoring**: Run background periodic checks every 5 minutes to issue early warning notifications (<20% time remaining) and breach alerts.
- **Non-Destructive Duplicate Detection**: Flag potential duplicate complaints using Jaccard text similarity (threshold $\ge 0.45$) for administrative matrix review without data loss.
- **Master Incident Grouping**: Group multiple linked complaints under a single master incident with bulk resolution propagation.
- **Provide Actionable Analytics**: Deliver real-time visual metrics (resolution times, departmental load, monthly trends, student rating) for university decision-makers.

---

## 4. Features

### 👨‍🎓 Student Role (`ROLE_STUDENT`)
- **JWT Authentication & Profile**: Secure registration, login, and profile view.
- **Problem Reporting**: Submit complaints specifying title, description, location, affected headcount (1 to 100+), severity, and evidence file attachments (JPEG, PNG, WEBP, PDF, TXT up to 10MB).
- **Automated Routing & Priority Calculation**: View auto-assigned department, computed priority score (0–100), mapped priority level (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), and SLA deadline.
- **Lifecycle Timeline Tracking**: Track complaint progression (`OPEN` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED` → `CLOSED` / `REOPENED`).
- **Interactive Resolution**: Add public comments, reopen resolved complaints (once), and submit 1–5 star resolution rating and feedback notes.

### 👷 Staff Role (`ROLE_STAFF`)
- **Assigned Work Queue**: Filter and inspect complaints assigned specifically to their staff account or department.
- **Real-Time SLA Badging**: Visual SLA countdown timers and warning badges (<20% time remaining).
- **Status Progression**: Transition complaints to `IN_PROGRESS` and `RESOLVED` with mandatory resolution evidence notes.
- **Internal Staff Notes**: Post internal staff-only notes hidden from students.

### 👨‍💼 Administrator Role (`ROLE_ADMIN`)
- **Executive Analytics Dashboard**: Recharts visual charts for monthly trends, category distributions, departmental load, SLA compliance %, average resolution hours, and student feedback scores.
- **Global Complaint Directory**: Dynamic filtering by status, priority, department, category, SLA status, and staff assignment with pagination.
- **Duplicate Review Matrix**: Inspect complaints flagged by Jaccard similarity and confirm or dismiss duplicate flags.
- **Master Incident Management**: Create master incidents, link multiple complaints, and perform bulk resolution propagation.
- **User & SLA Operations**: Manage user roles, active statuses, departments, categories, and priority SLA resolution hours.

---

## 5. Complete Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Language (Backend)** | Java | 17 LTS | Core backend business logic execution |
| **Framework (Backend)** | Spring Boot | 3.2.3 | Web REST framework, DI container, data access |
| **Security** | Spring Security & JJWT | 0.12.5 | Stateless JWT authentication & RBAC |
| **ORM / Data Access** | Spring Data JPA / Hibernate | 6.x | Relational mapping, JPQL queries, Specifications |
| **Database (Dev/Test)** | H2 Database | 2.x | In-memory relational DB for zero-setup execution |
| **Database (Prod)** | MySQL | 8.0 | Production relational database engine |
| **Build Tool (Backend)** | Apache Maven | 3.9.6 | Dependency management & compilation |
| **Language (Frontend)** | JavaScript (ES6+) | Modern | Frontend client application logic |
| **Library (Frontend)** | React | 18.2 | Component-based UI framework |
| **Build Tool (Frontend)** | Vite | 5.x | HMR dev server and fast production bundler |
| **Styling** | Tailwind CSS | 3.x | Utility-first responsive dark-mode styling |
| **State Management** | Redux Toolkit | 2.x | Global session & notification state management |
| **HTTP Client** | Axios | 1.x | REST API HTTP calls with request/response interceptors |
| **Data Visualization** | Recharts | 2.x | Interactive chart components (Bar, Pie, Line) |
| **Icons** | Lucide React | Modern | Clean icon set for UI design |

---

## 6. Why Each Technology Was Used

- **Java 17 & Spring Boot 3**: Enterprise stability, strong type safety, built-in `@Scheduled` background worker capabilities, and seamless JPA repository abstractions.
- **Spring Security + JJWT 0.12.5**: Provides stateless REST security. Storing session state on the server does not scale; JWT allows stateless authentication per request via HTTP `Authorization: Bearer <token>` headers.
- **Spring Data JPA & Specifications**: Eliminates boilerplate JDBC code. Enables dynamic filtering (by department, status, priority) via `Specification<Complaint>` criteria builder.
- **H2 (Dev) & MySQL (Prod)**: Dual profile strategy (`application.yml` for H2 and `application-mysql.yml` for MySQL) allows zero-friction local developer setup while ensuring production robustness.
- **React 18 & Vite 5**: Vite provides instant hot module replacement (HMR) and fast builds compared to legacy Webpack. React's virtual DOM allows responsive live updates (e.g., status timeline updates).
- **Redux Toolkit**: Centralizes authentication state (`user`, `token`, `isAuthenticated`) and unread notification counts, ensuring consistent UI across component trees.
- **Tailwind CSS**: Rapid UI development using a dark-mode theme palette (`bg-slate-950`, `text-slate-100`) without writing custom CSS selectors.
- **Recharts**: Modular SVG-based charting library tailored for React, handling responsive layout resizing out of the box.

---

## 7. Architecture

The system implements a **Layered Microservice-Ready Architecture**:

```text
                                 ┌───────────────────────────┐
                                 │      React 18 + Vite      │
                                 │   (Tailwind, Redux, Axios)│
                                 └─────────────┬─────────────┘
                                               │ HTTP / REST / JWT
                                               ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               Spring Boot 3 Web Layer                                 │
│  AuthController  ComplaintController  AdminController  NotificationController  UserController │
└─────────────────────────────────────────────┬──────────────────────────────────────────┘
                                               │
                                               ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               Service & Business Logic Layer                           │
│   PriorityScoringService    DepartmentAssignmentService    SlaManagementService        │
│   DuplicateDetectionService  MasterIncidentService          NotificationService        │
│   AnalyticsService           AttachmentService              AuthService                │
└─────────────────────────────────────────────┬──────────────────────────────────────────┘
                                               │ JPA Hibernate / JPQL
                                               ▼
                                 ┌───────────────────────────┐
                                 │   Database (H2 / MySQL)   │
                                 └───────────────────────────┘
```

### Architectural Principles:
1. **Stateless Rest API**: No server-side HTTP session storage (`SessionCreationPolicy.STATELESS`).
2. **DTO Isolation**: Database entities are mapped into clean DTO objects (`ComplaintResponse`, `AuthResponse`) before returning to clients.
3. **Decoupled Engine Interfaces**: Algorithm services (`PriorityScoringService`, `DepartmentAssignmentService`, `DuplicateDetectionService`) act as facade interfaces that can be replaced by Python AI/ML microservices (FastAPI / BERT) without modifying core controllers.

---

## 8. Folder Structure Explanation

```text
backend/
├── src/
│   ├── main/
│   │   ├── java/com/campus/intelligence/
│   │   │   ├── config/              # SecurityConfig, DataSeeder setup
│   │   │   ├── controller/          # REST Endpoints (Auth, Complaint, Admin, etc.)
│   │   │   ├── dto/                 # Request/Response Data Transfer Objects
│   │   │   ├── entity/              # JPA Database Entities (Complaint, User, etc.)
│   │   │   ├── exception/           # Global Exception Handler & Custom Exceptions
│   │   │   ├── repository/          # Spring Data JPA Repositories & JPQL queries
│   │   │   ├── security/            # JwtUtil, JwtAuthFilter, UserDetailsService
│   │   │   └── service/             # Core Business Logic & Algorithm Services
│   │   └── resources/
│   │       ├── application.yml      # Default H2 In-Memory Config
│   │       └── application-mysql.yml# Production MySQL Config
│   └── test/                        # Unit tests (PriorityScoringServiceTest, etc.)
├── pom.xml                          # Maven build dependencies
frontend/
├── src/
│   ├── components/                  # Reusable UI components (Badges, Sidebar, Navbar, Toast)
│   ├── context/                     # Toast notification context
│   ├── pages/                       # Page-level UI views (Dashboards, Complaints, Analytics)
│   ├── services/                    # Axios API service instances (apiClient, authService)
│   ├── store/                       # Redux Toolkit store, authSlice, notificationSlice
│   ├── App.jsx                      # React Router configuration & Protected Routes
│   ├── index.css                    # Tailwind CSS imports
│   └── main.jsx                     # Application entry point
├── package.json                     # Frontend dependencies
├── tailwind.config.js               # Tailwind styling configuration
└── vite.config.js                   # Vite dev server & proxy settings
```

---

## 9. Complete End-to-End Data Flow

Let's trace the flow when a student submits a complaint:

```text
[Student UI] 
   │ 1. Submits form (title, desc, location, affectedUsers, severity, categoryId)
   ▼
[Axios Client] ─── (HTTP POST /api/complaints + Bearer JWT Header) ───► [Backend JwtAuthFilter]
                                                                                │ 2. Validates JWT Token & sets SecurityContext
                                                                                ▼
                                                                     [ComplaintController]
                                                                                │ 3. Delegates to ComplaintService.createComplaint()
                                                                                ▼
                                                                     [ComplaintService]
                                                                     ├── PriorityScoringService.calculateScore()  --> Score 0-100 & Priority
                                                                     ├── DepartmentAssignmentService.assignDepartment() --> Keyword/Category Match
                                                                     ├── SlaManagementService.calculateDeadline() --> Calculates SLA Deadline
                                                                     ├── ComplaintRepository.save()             --> Saved to DB (Status = OPEN)
                                                                     ├── DuplicateDetectionService.detectAndFlagDuplicates() --> Jaccard Check
                                                                     └── NotificationService.send()             --> Alert to Student & Admins
                                                                                │
                                                                                ▼
[React Frontend] ◄─── (HTTP 200 OK + ComplaintResponse JSON) ───────────────────┘
   │ 4. Updates UI state & displays success toast
```

---

## 10. Feature-by-Feature Implementation

### 1. Smart Priority Scoring Engine
- **File**: [`PriorityScoringService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/PriorityScoringService.java)
- **Logic**: Combines 5 weighted factors:
  $$\text{Score} = (W_{\text{users}} \times 0.25) + (W_{\text{severity}} \times 0.35) + (W_{\text{criticality}} \times 0.20) + (W_{\text{age}} \times 0.10) + (W_{\text{freq}} \times 0.10)$$
- **Score Mapping**:
  - `0 – 30` $\rightarrow$ `LOW` (72h SLA)
  - `31 – 60` $\rightarrow$ `MEDIUM` (24h SLA)
  - `61 – 80` $\rightarrow$ `HIGH` (8h SLA)
  - `81 – 100` $\rightarrow$ `CRITICAL` (4h SLA)

### 2. Rule-Based Department Routing Engine
- **File**: [`DepartmentAssignmentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/DepartmentAssignmentService.java)
- **Logic**: 3-tier cascade assignment:
  1. Check category default department mapping (`CATEGORY_DEPT_MAP`).
  2. Perform keyword matching on title + description against defined keyword rules (e.g., `"wifi"`, `"router"` $\rightarrow$ `IT SUPPORT`; `"leak"`, `"pipe"` $\rightarrow$ `MAINTENANCE`).
  3. Default fallback to `MAINTENANCE`.

### 3. Duplicate Complaint Detection Engine
- **File**: [`DuplicateDetectionService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/DuplicateDetectionService.java)
- **Logic**:
  1. Text Normalization: Convert title + description to lowercase, strip non-alphanumeric characters, and remove 40+ common stop words (`the`, `a`, `is`, `in`, etc.).
  2. Tokenization: Convert text into unique token sets $T_A$ and $T_B$.
  3. Jaccard Similarity Calculation:
     $$J(T_A, T_B) = \frac{|T_A \cap T_B|}{|T_A \cup T_B|}$$
  4. If $J(T_A, T_B) \ge 0.45$, set `duplicateFlagged = true`, record `duplicateSimilarityScore`, and set `duplicateOfId`.
  5. The complaint is flagged for Admin review in the Duplicate Matrix (`DuplicateReview.jsx`) without destructive auto-deletion.

### 4. Background SLA Alarm Scheduler
- **File**: [`SlaManagementService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/SlaManagementService.java)
- **Logic**: Annotated with `@Scheduled(cron = "0 */5 * * * *")` running every 5 minutes.
  - Scans active complaints (`status NOT IN ('RESOLVED', 'CLOSED')`).
  - Evaluates remaining time percentage: $\frac{\text{remainingMinutes}}{\text{totalSlaMinutes}} \times 100$.
  - If remaining time $\le 20\%$ and warning not yet sent: updates `slaStatus = WARNING`, sets `slaWarningSent = true`, and triggers in-app notification to assigned staff and admins.
  - If current time $>$ `slaDeadline` and breach not yet sent: updates `slaStatus = BREACHED`, sets `slaBreachSent = true`, and fires SLA breach notification.

### 5. Master Incident Aggregation Engine
- **File**: [`MasterIncidentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/MasterIncidentService.java)
- **Logic**: Admins can create a master incident grouping multiple linked complaint IDs. Sums total affected headcount across linked complaints. When the master incident status is set to `RESOLVED`, all linked complaints are automatically transitioned to `RESOLVED`, recording resolution notes and notifying all affected students.

### 6. Interactive Executive Analytics
- **Files**: [`AnalyticsService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/AnalyticsService.java), [`AdminDashboard.jsx`](file:///c:/Users/shiva/OneDrive/Desktop/backend/frontend/src/pages/AdminDashboard.jsx)
- **Logic**: Executes optimized JPQL group-by queries on `ComplaintRepository` to calculate total counts, status breakdowns, monthly submission trends, category distributions, departmental workloads, average resolution hours, SLA compliance percentage, and staff performance metrics. Recharts components render interactive Bar, Pie, and Area charts.

---

## 11. Important Files and Their Responsibilities

| File Path | Primary Responsibility |
| :--- | :--- |
| [`SecurityConfig.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/config/SecurityConfig.java) | Configures Spring Security filter chain, CORS settings, CSRF disablement, stateless sessions, and URL route permissions. |
| [`JwtAuthFilter.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/security/JwtAuthFilter.java) | Servlet filter intercepting HTTP requests to extract and validate Bearer JWT tokens and set user security context. |
| [`JwtUtil.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/security/JwtUtil.java) | Generates JWT tokens signed with HMAC-SHA256 key, parses claims, and validates expiration. |
| [`ComplaintService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/ComplaintService.java) | Central business orchestrator for complaint creation, assignment, status updates, reopen, escalation, comments, and feedback. |
| [`PriorityScoringService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/PriorityScoringService.java) | Calculates priority score (0–100) and maps to `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`. |
| [`DepartmentAssignmentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/DepartmentAssignmentService.java) | Rule-based engine mapping complaint keywords and categories to responsible departments. |
| [`DuplicateDetectionService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/DuplicateDetectionService.java) | Normalizes text, tokenizes, and computes Jaccard similarity score to flag duplicate complaints. |
| [`SlaManagementService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/SlaManagementService.java) | Background cron scheduler (`@Scheduled`) checking SLA deadlines and firing SLA warnings/breaches. |
| [`MasterIncidentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/MasterIncidentService.java) | Manages grouping of complaints into master incidents and handles bulk resolution propagation. |
| [`AnalyticsService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/AnalyticsService.java) | Aggregates JPQL metrics for executive dashboards. |
| [`AttachmentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/AttachmentService.java) | Validates MIME types, 10MB file size, saves UUID filenames, and streams secure downloads. |
| [`GlobalExceptionHandler.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/exception/GlobalExceptionHandler.java) | `@RestControllerAdvice` handling custom and runtime exceptions, returning standardized JSON responses. |
| [`DataSeeder.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/config/DataSeeder.java) | `CommandLineRunner` populating initial roles, departments, categories, SLA settings, users, and sample complaints. |
| [`App.jsx`](file:///c:/Users/shiva/OneDrive/Desktop/backend/frontend/src/App.jsx) | React Router route definitions, protected route layout wrapping, and authentication state check. |
| [`authSlice.js`](file:///c:/Users/shiva/OneDrive/Desktop/backend/frontend/src/store/authSlice.js) | Redux Toolkit slice handling user login, registration, logout, and token persistence in `localStorage`. |
| [`apiClient.js`](file:///c:/Users/shiva/OneDrive/Desktop/backend/frontend/src/services/apiClient.js) | Axios instance configured with base URL `/api`, Bearer token request interceptor, and 401 response interceptor. |

---

## 12. Important Functions/Classes and Their Logic

### `PriorityScoringService.calculateScore(int affectedUsers, String severity, Category category)`
- **Class**: [`PriorityScoringService`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/PriorityScoringService.java)
- **Logic**: Evaluates affected headcount using bracket steps (100+ $\rightarrow$ 100, 50+ $\rightarrow$ 85, 20+ $\rightarrow$ 70, etc.) and severity (`CRITICAL` $\rightarrow$ 100, `HIGH` $\rightarrow$ 75, `MEDIUM` $\rightarrow$ 50, `LOW` $\rightarrow$ 25). Multiplies each factor by its weight, adds category criticality weight, and clamps final score between 0 and 100.

### `DuplicateDetectionService.jaccardSimilarity(Set<String> a, Set<String> b)`
- **Class**: [`DuplicateDetectionService`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/DuplicateDetectionService.java)
- **Logic**: Computes $\frac{|A \cap B|}{|A \cup B|}$ using Java `Set.retainAll()` for intersection and `Set.addAll()` for union.

### `SlaManagementService.checkSlaDeadlines()`
- **Class**: [`SlaManagementService`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/SlaManagementService.java)
- **Logic**: `@Scheduled` every 5 minutes. Iterates through active complaints. Calculates remaining time vs resolution duration. If remaining percent $\le 20\%$ and `slaWarningSent` is false, updates SLA status to `WARNING` and dispatches alerts. If current time $>$ deadline and `slaBreachSent` is false, updates SLA status to `BREACHED` and fires breach notification.

### `ComplaintService.reopenComplaint(Long id, String userEmail)`
- **Class**: [`ComplaintService`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/ComplaintService.java)
- **Logic**: Validates that the requesting user is the student who submitted the complaint, that current status is `RESOLVED` or `CLOSED`, and that `canReopen` is true. Resets status to `REOPENED`, clears `resolvedAt`, recalculates a fresh SLA deadline, sets `canReopen = false` (ensuring a complaint can only be reopened once), and logs the status change history.

### `JwtAuthFilter.doFilterInternal(HttpServletRequest request, ...)`
- **Class**: [`JwtAuthFilter`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/security/JwtAuthFilter.java)
- **Logic**: Extracts JWT string from `Authorization: Bearer <token>` header. Extracts user email via `JwtUtil`. If valid and no authentication exists in current `SecurityContext`, loads `UserDetails`, constructs `UsernamePasswordAuthenticationToken`, and registers authentication in `SecurityContextHolder`.

---

## 13. API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register student account (`RegisterRequest` $\rightarrow$ `AuthResponse`)
- `POST /api/auth/login` — Authenticate user (`LoginRequest` $\rightarrow$ `AuthResponse`)
- `GET /api/auth/me` — Fetch current user profile details

### Complaints (`/api/complaints`)
- `POST /api/complaints` — Submit complaint (`CreateComplaintRequest` $\rightarrow$ `ComplaintResponse`)
- `GET /api/complaints/my` — Pageable list of student's own complaints
- `GET /api/complaints/assigned` — Pageable list of complaints assigned to staff
- `GET /api/complaints` — Pageable directory of all complaints (Admin/Staff) with query filters (`status`, `priority`, `department`, `category`, `slaStatus`, `assignedToId`)
- `GET /api/complaints/{id}` — Full complaint details (history timeline, comments, attachments)
- `POST /api/complaints/{id}/assign` — Assign staff member (`AssignRequest`)
- `POST /api/complaints/{id}/status` — Update complaint status (`UpdateStatusRequest`)
- `POST /api/complaints/{id}/reopen` — Reopen resolved complaint (Student)
- `POST /api/complaints/{id}/escalate` — Emergency escalation to `CRITICAL`
- `POST /api/complaints/{id}/comments` — Add comment (`CommentRequest`)
- `POST /api/complaints/{id}/feedback` — Submit rating & feedback (`FeedbackRequest`)

### Admin Operations (`/api/admin`)
- `GET /api/admin/analytics` — Return aggregated executive metrics (`AnalyticsResponse`)
- `GET /api/admin/duplicates` — Return flagged unreviewed duplicate complaints
- `POST /api/admin/duplicates/{id}/review` — Confirm or dismiss duplicate flag
- `POST /api/admin/master-incidents` — Create master incident grouping complaints
- `GET /api/admin/master-incidents` — List all master incidents
- `POST /api/admin/master-incidents/{id}/resolve` — Bulk resolve master incident

### Notifications & Attachments (`/api/notifications`, `/api/attachments`)
- `GET /api/notifications` — Fetch user notifications page
- `GET /api/notifications/unread-count` — Count unread notifications
- `PUT /api/notifications/read-all` — Mark all notifications read
- `POST /api/attachments/upload` — Upload evidence file (`MultipartFile`)
- `GET /api/attachments/download/{id}` — Secure file stream download

---

## 14. Database Schema and Queries

### Database Schema Map
```text
+-------------------+        +-------------------+        +-------------------+
|       User        |        |    Department     |        |     Category      |
+-------------------+        +-------------------+        +-------------------+
| id (PK)           |        | id (PK)           |        | id (PK)           |
| name, email       |--------| name, description |        | name, description |
| password, active  |        | head_email        |        | default_dept_id   |
| department_id(FK) |        +-------------------+        | criticality_weight|
+-------------------+                                     +-------------------+
          |
          | 1:N
          v
+-----------------------------------------------------------------------------------+
|                                     Complaint                                     |
+-----------------------------------------------------------------------------------+
| id (PK), title, description, location, affected_users, severity, status, priority  |
| priority_score, sla_status, sla_deadline, student_id (FK), assigned_to_id (FK)   |
| department_id (FK), category_id (FK), master_incident_id (FK)                     |
| duplicate_flagged, duplicate_similarity_score, duplicate_of_id, created_at        |
+-----------------------------------------------------------------------------------+
    |                   |                   |                   |
    | 1:N               | 1:N               | 1:N               | 1:1
    v                   v                   v                   v
+---------------+   +---------------+   +---------------+   +--------------------+
| StatusHistory |   |    Comment    |   |  Attachment   |   | ResolutionFeedback |
+---------------+   +---------------+   +---------------+   +--------------------+
| id (PK)       |   | id (PK)       |   | id (PK)       |   | id (PK)            |
| complaint_id  |   | complaint_id  |   | complaint_id  |   | complaint_id       |
| from_status   |   | author_id     |   | file_name     |   | student_id         |
| to_status     |   | content       |   | file_path     |   | rating (1-5)       |
| changed_by_id |   | is_internal   |   | file_type     |   | feedback           |
+---------------+   +---------------+   +---------------+   +--------------------+
```

### Key JPQL Queries in [`ComplaintRepository.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/repository/ComplaintRepository.java)
- **Active SLA Deadlines**:
  ```jpql
  SELECT c FROM Complaint c WHERE c.status NOT IN ('RESOLVED','CLOSED') AND c.slaDeadline IS NOT NULL
  ```
- **Category Counts Aggregation**:
  ```jpql
  SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.name
  ```
- **Monthly Submission Trend**:
  ```jpql
  SELECT MONTH(c.createdAt), COUNT(c) FROM Complaint c WHERE YEAR(c.createdAt) = :year GROUP BY MONTH(c.createdAt) ORDER BY MONTH(c.createdAt)
  ```
- **Average Student Satisfaction Rating**:
  ```jpql
  SELECT AVG(rf.rating) FROM ResolutionFeedback rf
  ```

---

## 15. Authentication and Authorization

1. **Password Security**: Standard `BCryptPasswordEncoder` hashes user passwords before saving to the database. Plaintext passwords are never logged or returned.
2. **Stateless JWT Flow**:
   - Client sends credentials to `/api/auth/login`.
   - `AuthService` verifies credentials via `AuthenticationManager`.
   - `JwtUtil` generates a JWT token containing user email subject and signature.
   - Client stores token in `localStorage` and includes it in `Authorization: Bearer <token>` HTTP header.
   - `JwtAuthFilter` interceptor validates token on every request and populates `SecurityContextHolder`.
3. **Role-Based Access Control (RBAC)**:
   - Evaluated using Spring Security `SecurityConfig` rules and `@PreAuthorize` annotations:
     - `ROLE_STUDENT`: Create complaints, view own complaints, reopen, give feedback.
     - `ROLE_STAFF`: View assigned complaints, update status to `IN_PROGRESS`/`RESOLVED`, post internal notes.
     - `ROLE_ADMIN`: Access `/api/admin/**`, view analytics, manage users, review duplicates, manage master incidents, assign staff.

---

## 16. Error Handling

- Centralized using [`GlobalExceptionHandler.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/exception/GlobalExceptionHandler.java) with `@RestControllerAdvice`.
- Standard JSON Error Response Body structure:
  ```json
  {
    "timestamp": "2026-09-09T09:43:01.123",
    "status": 404,
    "error": "RESOURCE_NOT_FOUND",
    "message": "Complaint #99 not found"
  }
  ```
- Mapped Exception Statuses:
  - `ResourceNotFoundException` $\rightarrow$ `404 NOT FOUND`
  - `BadRequestException` $\rightarrow$ `400 BAD REQUEST`
  - `AccessDeniedException` $\rightarrow$ `403 FORBIDDEN`
  - `BadCredentialsException` $\rightarrow$ `401 UNAUTHORIZED`
  - `MethodArgumentNotValidException` $\rightarrow$ `400 BAD REQUEST` (includes detailed `fieldErrors` map)
  - `Exception` (catch-all) $\rightarrow$ `500 INTERNAL SERVER ERROR`

---

## 17. Validation

- **DTO Bean Validation**: Annotations like `@NotBlank`, `@NotNull`, `@Min`, `@Max`, `@Email`, and `@Size` enforce input rules on incoming requests (`CreateComplaintRequest`, `RegisterRequest`, `LoginRequest`).
- **File Upload Validation**: [`AttachmentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/AttachmentService.java) enforces an explicit white-list of allowed MIME types (`image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf`, `text/plain`) and a max size limit of 10MB ($10 \times 1024 \times 1024$ bytes).
- **Business Rule Validation**: [`ComplaintService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/ComplaintService.java) verifies that only complaints in `RESOLVED` or `CLOSED` status can be reopened or receive student resolution feedback.

---

## 18. Security

1. **No Plaintext Passwords**: Hashed with BCrypt (strength 10).
2. **Path Traversal Protection**: [`AttachmentService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/AttachmentService.java) cleans filenames using `StringUtils.cleanPath()` and generates random UUID filenames (e.g., `a1b2c3d4-....jpg`) when saving files to disk.
3. **CSRF & CORS**: CSRF is safely disabled because the API relies strictly on stateless Bearer JWT headers (immune to browser CSRF form posting). CORS is locked down to explicit allowed origins (`http://localhost:5173`).
4. **SQL Injection Prevention**: Standard ORM usage via JPA repositories and parameterized JPQL queries prevents SQL injection.
5. **Role & Ownership Isolation**: Students cannot view or modify complaints submitted by other students (`getComplaintById()` checks student ID equality).

---

## 19. Performance and Optimization

1. **Database Indexing**: Explicit database indexes placed on high-frequency filter columns (`status`, `priority`, `sla_status`, `student_id`, `assigned_to_id`, `department_id`, `created_at`).
2. **JPQL DB Aggregations**: Dashboard analytics execute aggregate functions (`COUNT`, `AVG`, `GROUP BY`) inside the database engine instead of loading all entity rows into Java memory.
3. **Stateless JWT**: Server memory requirement is $O(1)$ relative to active logged-in users; no server session HTTP heap memory consumption.
4. **Efficient Pagination**: API endpoints return Spring Data `Page<ComplaintResponse>` objects using `LIMIT` and `OFFSET` queries.
5. **Axios Interceptors**: Single shared Axios instance prevents token duplication across components.

---

## 20. Testing

- **Backend Unit Testing Framework**: JUnit 5 + Mockito / Spring Boot Test.
- **Executed Tests**:
  - `PriorityScoringServiceTest`: Verified score calculations for various combinations of affected users, severities, and categories.
  - `DepartmentAssignmentServiceTest`: Tested keyword matching and fallback routing logic.
  - `SlaManagementServiceTest`: Verified deadline calculation and cron check execution.
  - `AnalyticsServiceTest`: Verified aggregate metrics calculation.
- **Verification Status**: All backend test suites compile cleanly and pass.

---

## 21. Deployment

- **Containerization Ready**: The Spring Boot app builds into a standalone executable FAT JAR (`target/campus-intelligence-1.0.0.jar`) via `mvn clean package`.
- **Environment Profile Switching**:
  - Local/Dev: `application.yml` (H2 in-memory DB, auto-seeder enabled).
  - Production: `application-mysql.yml` activated via `SPRING_PROFILES_ACTIVE=mysql`, configuring external MySQL connection properties via environment variables:
    ```bash
    SPRING_DATASOURCE_URL=jdbc:mysql://prod-db:3306/campus_db
    SPRING_DATASOURCE_USERNAME=campus_user
    SPRING_DATASOURCE_PASSWORD=SecretPassword
    APP_JWT_SECRET=YourSuperLongProductionJwtSecretKeyHere
    ```
- **Frontend Production Build**: `npm run dev` for local Vite development; `npm run build` generates optimized static SPA bundle in `frontend/dist/` deployable via Nginx or AWS S3 + CloudFront.

---

## 22. Challenges Faced and Solutions

1. **Challenge: Preventing Duplicate Complaint Noise Without Accidental Data Loss**
   - *Problem*: Auto-merging complaints based on keyword overlap could mistakenly merge distinct issues.
   - *Solution*: Developed a non-destructive Jaccard similarity detection engine. Complaints with similarity $\ge 0.45$ are flagged in a dedicated Admin Duplicate Review matrix (`DuplicateReview.jsx`), allowing administrators to inspect and confirm/dismiss duplicate flags without deleting student records.

2. **Challenge: Cross-Database Date Difference Calculation in Analytics**
   - *Problem*: Calculating average resolution hours using database-specific functions (like MySQL `DATEDIFF` vs H2 `DATEDIFF`) broke cross-database compatibility between development and production.
   - *Solution*: Performed resolution duration calculations in Java memory within `AnalyticsService.calcAvgResolutionHours()` using `Duration.between(createdAt, resolvedAt)`, maintaining 100% database engine portability.

3. **Challenge: Real-Time SLA Monitoring Without Heavy Client Polling**
   - *Problem*: Having hundreds of client web browsers polling the backend every few seconds to compute SLA deadlines creates heavy server load.
   - *Solution*: Moved SLA checking entirely to a backend Spring `@Scheduled` cron task running every 5 minutes. The backend updates `slaStatus` in DB and fires targeted notifications to staff and admins when threshold warnings or breaches occur.

---

## 23. Technical Interview Questions

### 🟢 Easy

#### Q1: What is Spring Boot and why did you choose it for this project?
- **Answer**: Spring Boot is an extension of the Spring framework that eliminates boilerplate configuration through auto-configuration and starter dependencies. I used Spring Boot 3.2 because it provides a production-ready Web REST stack, seamless JPA data access, built-in `@Scheduled` background task execution, and robust security integration.
- **Relevant File**: [`pom.xml`](file:///c:/Users/shiva/OneDrive/Desktop/backend/pom.xml)
- **Follow-up Question**: *How does Spring Boot auto-configuration work under the hood?* (Answer: Via `@EnableAutoConfiguration` scanning conditional annotations like `@ConditionalOnClass` and `@ConditionalOnMissingBean` on the classpath).

#### Q2: How is password security handled when a user registers?
- **Answer**: Passwords are never stored in plain text. When a student registers via `/api/auth/register`, `AuthService` encodes the password using `BCryptPasswordEncoder` before persisting the user to the database. During login, `DaoAuthenticationProvider` compares the raw password hash against the stored hash.
- **Relevant File**: [`SecurityConfig.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/config/SecurityConfig.java), [`AuthService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/AuthService.java)
- **Follow-up Question**: *Why is BCrypt preferred over MD5 or SHA-256 for passwords?* (Answer: BCrypt includes a salt to prevent rainbow table attacks and uses an adjustable work factor to slow down brute-force hardware attempts).

---

### 🟡 Medium

#### Q3: Explain how JWT authentication works in your application.
- **Answer**: Authentication is stateless. When a user logs in, `AuthService` generates a signed JWT token via `JwtUtil`. The token is returned to the client and stored in `localStorage`. For subsequent HTTP requests, the client's Axios interceptor attaches the token to the `Authorization: Bearer <token>` header. `JwtAuthFilter` intercepts the request, validates the signature and expiration, extracts user claims, loads `UserDetails`, and populates Spring's `SecurityContextHolder`.
- **Relevant File**: [`JwtAuthFilter.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/security/JwtAuthFilter.java), [`apiClient.js`](file:///c:/Users/shiva/OneDrive/Desktop/backend/frontend/src/services/apiClient.js)
- **Follow-up Question**: *What happens if a JWT token expires while a user is actively browsing?* (Answer: Axios response interceptor catches the `401 Unauthorized` response, clears `localStorage`, and redirects the user to `/login`).

#### Q4: How did you implement dynamic complaint filtering on the backend?
- **Answer**: I used Spring Data JPA `Specification<Complaint>` criteria builder in `ComplaintService.getAllComplaints()`. It allows dynamically chaining SQL `WHERE` predicates based on optional query parameters (`status`, `priority`, `department`, `category`, `slaStatus`, `assignedToId`) without writing multiple repository methods.
- **Relevant File**: [`ComplaintService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/ComplaintService.java)
- **Follow-up Question**: *How does JPA Specification differ from QueryDSL?* (Answer: JPA Specification is built directly into Spring Data JPA without requiring external code-generation plugins).

---

### 🔴 Hard

#### Q5: Walk me through the exact logic of your Smart Priority Scoring Algorithm.
- **Answer**: The priority scoring engine (`PriorityScoringService`) calculates a numeric score $S \in [0, 100]$ using a weighted linear combination of multi-factor variables:
  $$\text{Score} = (W_{\text{users}} \times 0.25) + (W_{\text{severity}} \times 0.35) + (W_{\text{criticality}} \times 0.20) + (W_{\text{age}} \times 0.10) + (W_{\text{freq}} \times 0.10)$$
  - `scoreAffectedUsers(users)` maps affected headcount into non-linear brackets: 100+ $\rightarrow$ 100, 50+ $\rightarrow$ 85, 20+ $\rightarrow$ 70, 10+ $\rightarrow$ 55, 5+ $\rightarrow$ 40, 2+ $\rightarrow$ 25, 1 $\rightarrow$ 10.
  - `scoreSeverity(severity)` maps severity levels: `CRITICAL` $\rightarrow$ 100, `HIGH` $\rightarrow$ 75, `MEDIUM` $\rightarrow$ 50, `LOW` $\rightarrow$ 25.
  - Category criticality weight comes from `category.getCriticalityWeight() * 10`.
  The final score is clamped between 0 and 100 and mapped to priority enum levels (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
- **Relevant File**: [`PriorityScoringService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/PriorityScoringService.java)
- **Follow-up Question**: *Why are age bonus and location frequency set to 0 during initial creation?* (Answer: Age and frequency bonuses increment over time during background re-scoring sweeps for stale unresolved complaints).

#### Q6: How does the SLA Management Service monitor deadlines without blocking HTTP requests?
- **Answer**: SLA monitoring runs as an asynchronous background worker using Spring's `@Scheduled(cron = "0 */5 * * * *")` annotation on `checkSlaDeadlines()`. Every 5 minutes, it queries active complaints with non-null SLA deadlines using `findActiveComplaintsWithSlaDeadline()`. It evaluates remaining time vs resolution duration. If remaining time $\le 20\%$, it marks `slaStatus = WARNING` and dispatches alerts. If current time $>$ deadline, it updates status to `BREACHED` and fires urgent notifications.
- **Relevant File**: [`SlaManagementService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/SlaManagementService.java)
- **Follow-up Question**: *How do you ensure transaction isolation when the scheduled task updates multiple complaints?* (Answer: The method is annotated with `@Transactional`, ensuring each complaint update occurs within an isolated database transaction).

---

### 🔥 Very Hard

#### Q7: Detail the duplicate complaint detection algorithm. Why choose Jaccard similarity over Cosine similarity or Levenshtein distance?
- **Concept First**:
  - *Levenshtein distance* measures character edit operations (insertions/deletions), which fails on long text paragraphs with rearranged sentences.
  - *Cosine similarity with TF-IDF* requires heavy vector space calculations.
  - *Jaccard similarity* measures set overlap ratio $\frac{|A \cap B|}{|A \cup B|}$, making it fast, robust to word order shuffling, and lightweight for tokenized text.
- **Project Specific Implementation**:
  - In `DuplicateDetectionService`:
    1. Text is normalized (`normalizeText`): converted to lowercase, special characters stripped via regex `[^a-z0-9\s]`.
    2. Stop words are filtered using a predefined set of 40+ common English stop words (`STOP_WORDS`).
    3. The remaining words (length $>2$) are tokenized into set $T$.
    4. Computes $J(T_{\text{new}}, T_{\text{existing}}) = \frac{|T_{\text{new}} \cap T_{\text{existing}}|}{|T_{\text{new}} \cup T_{\text{existing}}|}$.
    5. If $J \ge 0.45$, sets `duplicateFlagged = true`, records similarity percentage, and flags for Admin matrix review.
- **Relevant File**: [`DuplicateDetectionService.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/service/DuplicateDetectionService.java)
- **Follow-up Question**: *How would you scale this duplicate detection engine if the system had 100,000 active complaints?* (Answer: Instead of comparing against all active DB complaints in memory, compute min-hash signatures / LSH (Locality-Sensitive Hashing) or offload sentence embeddings to a Vector Database like Milvus/Pgvector).

---

## 24. Code-Based Interview Questions

### Q8: What does this repository query accomplish and how is performance optimized?
```java
@Query("SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.name")
List<Object[]> countByCategory();
```
- **Answer**: It performs a JPQL aggregate query that counts complaints grouped by category name. Performance is optimized because the SQL aggregation (`GROUP BY`) is executed directly inside the database engine, returning only aggregated tuple rows (`[categoryName, count]`) to Java instead of pulling thousands of full `Complaint` entity objects into heap memory.
- **Relevant File**: [`ComplaintRepository.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/repository/ComplaintRepository.java)
- **Follow-up Question**: *What Java data structure is used to map these `Object[]` tuples in the service layer?* (Answer: `AnalyticsService.toMap()` converts `List<Object[]>` into a `LinkedHashMap<String, Long>`).

### Q9: Explain the `@RestControllerAdvice` and `@ExceptionHandler` annotations in `GlobalExceptionHandler.java`.
- **Answer**: `@RestControllerAdvice` is a Spring annotation that allows consolidating exception handling across all `@RestController` classes into a single global component. `@ExceptionHandler(ResourceNotFoundException.class)` intercepts any `ResourceNotFoundException` thrown during HTTP request processing and transforms it into a standardized HTTP 404 JSON response.
- **Relevant File**: [`GlobalExceptionHandler.java`](file:///c:/Users/shiva/OneDrive/Desktop/backend/src/main/java/com/campus/intelligence/exception/GlobalExceptionHandler.java)
- **Follow-up Question**: *How do field validation errors get populated in method argument exceptions?* (Answer: `ex.getBindingResult().getFieldErrors()` extracts field names and default validation error messages into a response map).

---

## 25. "Why Did You Use X?" Questions

### Q10: Why did you use Redux Toolkit alongside React Component State?
- **Answer**: I used Redux Toolkit exclusively for **global application-wide state**—namely authentication session (`user`, `token`, `isAuthenticated`) and unread notification counts (`notificationSlice`). For page-specific transient UI state (e.g., form inputs in `CreateComplaint.jsx`, modal visibility toggles in `HelpSupportModal.jsx`, filter dropdowns in `AllComplaints.jsx`), I kept state local using React `useState`. This prevents unnecessary global store re-renders while keeping session state consistent.

### Q11: Why did you choose Vite over Create React App (CRA)?
- **Answer**: Create React App is deprecated and relies on Webpack, which bundles the entire application before starting the dev server, resulting in slow startup times. Vite uses native ES modules (ESM) during development, serving code instantly without bundling, and uses `esbuild` for blazingly fast pre-bundling.

---

## 26. Scenario-Based Questions

### Q12: Scenario: A student reports that they cannot submit a complaint and get a 400 Bad Request error. How do you troubleshoot this end-to-end?
- **Answer**:
  1. Inspect network tab in browser developer tools to view the exact JSON payload sent by `CreateComplaint.jsx`.
  2. Check backend console logs; `GlobalExceptionHandler` logs validation failures under `MethodArgumentNotValidException`.
  3. Verify required fields: `title` (min 5 chars), `description` (min 10 chars), `location`, `categoryId`, `affectedUsers` ($\ge 1$).
  4. Ensure category ID exists in DB. If non-existent, `CategoryRepository.findById()` throws `ResourceNotFoundException`.

---

## 27. Difficult/Advanced Questions

### Q13: How does your application prevent N+1 query problems in Hibernate/JPA?
- **Concept First**: The N+1 query problem occurs when loading an entity with lazy-loaded relationships (e.g., fetching 100 complaints triggers 1 additional SQL query for each complaint's category = 101 queries).
- **Project Answer**: In repository methods and Specifications, relationship fetching is managed using Join Fetch / Entity Graphs or DTO Projection. For example, `ComplaintResponse` DTO mapping extracts nested summaries (`student`, `assignedTo`, `department`, `category`) directly, and list queries rely on indexed FK lookups and pageable limits (`Pageable`).

---

## 28. HR/Managerial Questions

### Q14: What was your technical role in this project, and how did you handle trade-offs?
- **Answer**: I functioned as the primary Full-Stack Software Engineer responsible for architecture design, REST API implementation in Spring Boot, database schema design, algorithm implementation (Priority Scoring, Jaccard Duplicate Detection, SLA Scheduler), and React SPA frontend development. A major trade-off was deciding between automated duplicate deletion vs flagging for Admin review. I chose non-destructive flagging to prevent accidental loss of valid student grievances.

---

## 29. Questions About My Individual Contribution

### Q15: What is the most complex component you personally designed and implemented in this codebase?
- **Answer**: The **SLA Background Monitoring Engine & Priority Scoring Integration**. I designed `PriorityScoringService` to calculate dynamic scores and map resolution SLA deadlines (4h–72h). I then built `SlaManagementService` using Spring `@Scheduled` cron jobs to run background scans every 5 minutes, evaluating remaining SLA percentages and automatically triggering warning/breach notifications to staff and admins without client polling.

---

## 30. Rapid-Fire Revision Questions

1. **Q: What Java version is used?** $\rightarrow$ Java 17 LTS.
2. **Q: What Spring Boot version is used?** $\rightarrow$ Spring Boot 3.2.3.
3. **Q: What JWT library is used?** $\rightarrow$ `jjwt` (version 0.12.5).
4. **Q: How are passwords hashed?** $\rightarrow$ BCrypt (`BCryptPasswordEncoder`).
5. **Q: What is the default development database?** $\rightarrow$ H2 In-Memory database.
6. **Q: What is the production database profile?** $\rightarrow$ MySQL 8.0 (`application-mysql.yml`).
7. **Q: What cron schedule does SLA monitoring use?** $\rightarrow$ `0 */5 * * * *` (Every 5 minutes).
8. **Q: What are the 4 priority levels and their default SLA hours?** $\rightarrow$ `CRITICAL` (4h), `HIGH` (8h), `MEDIUM` (24h), `LOW` (72h).
9. **Q: What algorithm is used for duplicate complaint detection?** $\rightarrow$ Jaccard Similarity on tokenized text.
10. **Q: What similarity threshold flags a complaint as duplicate?** $\rightarrow$ $\ge 0.45$ ($45\%$).
11. **Q: What macro role privileges exist?** $\rightarrow$ `ROLE_STUDENT`, `ROLE_STAFF`, `ROLE_ADMIN`.
12. **Q: What frontend build tool and framework are used?** $\rightarrow$ Vite 5 + React 18.
13. **Q: What state management library is used?** $\rightarrow$ Redux Toolkit.
14. **Q: What visualization library renders admin charts?** $\rightarrow$ Recharts.
15. **Q: What max file upload size is allowed for attachments?** $\rightarrow$ 10MB ($10 \times 1024 \times 1024$ bytes).
16. **Q: What allowed file types can be uploaded?** $\rightarrow$ JPEG, PNG, GIF, WEBP, PDF, TXT.
17. **Q: How many times can a student reopen a complaint?** $\rightarrow$ Exactly once (`canReopen` boolean flag).
18. **Q: How are global backend exceptions handled?** $\rightarrow$ `@RestControllerAdvice` in `GlobalExceptionHandler.java`.
19. **Q: How does the frontend handle token expiration?** $\rightarrow$ Axios 401 response interceptor clears `localStorage` and redirects to `/login`.
20. **Q: How are seed credentials provided?** $\rightarrow$ `DataSeeder.java` populates pre-configured accounts (Admin, Staff, Students) on launch.

---

## ⚡ Master Summary Sections

### A. 2-Minute Project Pitch
> "I built an **AI-Powered Campus Problem Intelligence System**—a full-stack platform designed to automate university grievance lifecycles, SLA monitoring, and operational analytics.
>
> On the backend, I used **Java 17 and Spring Boot 3.2** with **Spring Security and stateless JWT authentication**. When a student submits a complaint, our multi-factor **Smart Priority Engine** calculates an urgency score from 0 to 100 based on affected headcount, severity, and category weight, assigning SLA deadlines from 4 to 72 hours.
>
> To eliminate manual routing, a **Rule-Based Routing Engine** maps complaint keywords to responsible departments. To combat duplicate complaint clutter during major outages, I implemented a **Jaccard Text Similarity Engine** that flags complaints exceeding 45% text overlap for non-destructive admin review.
>
> For SLA compliance, a Spring **`@Scheduled` cron task** scans active complaints every 5 minutes, issuing proactive warning badges when less than 20% SLA time remains. Admins can group related issues into **Master Incidents** with bulk resolution propagation and inspect live operational analytics rendered via **Recharts** on a **React 18, Vite, and Redux Toolkit** frontend."

---

### B. 5-Minute Detailed Project Explanation
> "The **Campus Problem Intelligence System** addresses the critical operational challenges universities face with manual complaint handling, lack of priority scoring, and missed SLAs.
>
> **Architecture & Tech Stack**:
> The project follows a microservice-ready layered architecture. The backend is built with **Spring Boot 3.2, Spring Data JPA, and Spring Security**. Authentication is completely stateless using **JWT tokens signed with HMAC-SHA256** and passwords hashed via **BCrypt**. The database uses dual profiles: **H2 in-memory DB** for zero-setup developer testing and **MySQL 8.0** for production. The frontend is a modern SPA built with **React 18, Vite 5, Tailwind CSS 3, Redux Toolkit, and Axios**.
>
> **Core Algorithms & Engines**:
> 1. *Smart Priority Scoring*: Evaluates affected headcount, severity, and category criticality using a weighted formula:
>    $$\text{Score} = (W_{\text{users}} \times 0.25) + (W_{\text{severity}} \times 0.35) + (W_{\text{criticality}} \times 0.20) + (W_{\text{age}} \times 0.10) + (W_{\text{freq}} \times 0.10)$$
>    Maps scores to `LOW` (72h), `MEDIUM` (24h), `HIGH` (8h), and `CRITICAL` (4h) SLA deadlines.
> 2. *Automated Department Routing*: Matches title and description keywords against pre-configured department rules, falling back to category defaults.
> 3. *Duplicate Complaint Detection*: Normalizes text, removes 40+ stop words, tokenizes string sets, and calculates Jaccard similarity $J(A, B) = \frac{|A \cap B|}{|A \cup B|}$. Items matching $\ge 45\%$ similarity are flagged in an Admin matrix for non-destructive review.
> 4. *Background SLA Scheduler*: A Spring `@Scheduled(cron = "0 */5 * * * *")` worker runs every 5 minutes. It evaluates active complaints, issuing `SLA_WARNING` notifications when remaining time is $<20\%$ and marking `SLA_BREACH` when deadlines are exceeded.
> 5. *Master Incident Management*: Allows admins to aggregate multiple complaints (e.g., 10 complaints about a single hostel power cut) under one master incident. Resolving the master incident automatically resolves all linked complaints and alerts all affected students.
>
> **Frontend Integration**:
> Redux Toolkit manages global authentication and notification counts, while local React state handles form inputs and modal toggles. Axios interceptors attach JWT headers to outgoing requests and automatically catch `401 Unauthorized` errors to force clean re-login. Recharts renders interactive visualizations for executive decision-making."

---

### C. Top 20 Most Likely Interview Questions
1. How does JWT authentication work in your Spring Boot application? ([Answer in Q3](#q3-explain-how-jwt-authentication-works-in-your-application))
2. Explain the Smart Priority Scoring algorithm formula. ([Answer in Q5](#q5-walk-me-through-the-exact-logic-of-your-smart-priority-scoring-algorithm))
3. How is background SLA checking executed without client polling? ([Answer in Q6](#q6-how-does-the-sla-management-service-monitor-deadlines-without-blocking-http-requests))
4. Why did you choose Jaccard similarity for duplicate complaint detection? ([Answer in Q7](#q7-detail-the-duplicate-complaint-detection-algorithm-why-choose-jaccard-similarity-over-cosine-similarity-or-levenshtein-distance))
5. How are database entities mapped to DTOs in API responses? ([Answer in Section 10 & Section 11](#10-feature-by-feature-implementation))
6. How does department auto-assignment work? ([Answer in Section 10](#2-rule-based-department-routing-engine))
7. What is the role of `GlobalExceptionHandler.java`? ([Answer in Q9](#q9-explain-the-restcontrolleradvice-and-exceptionhandler-annotations-in-globalexceptionhandlerjava))
8. How do Master Incidents handle bulk status updates? ([Answer in Section 10](#5-master-incident-aggregation-engine))
9. How are file uploads validated and securely stored? ([Answer in Section 17 & 18](#17-validation))
10. How is state divided between Redux Toolkit and local React state? ([Answer in Q10](#q10-why-did-you-use-redux-toolkit-alongside-react-component-state))
11. How do dynamic query filters work in `ComplaintService.java`? ([Answer in Q4](#q4-how-did-you-implement-dynamic-complaint-filtering-on-the-backend))
12. How does the student reopen mechanism work? ([Answer in Section 12](#complaintservicereopencomplaintlong-id-string-useremail))
13. What database indexes were added and why? ([Answer in Section 19](#19-performance-and-optimization))
14. How are password hashes managed? ([Answer in Q2](#q2-how-is-password-security-handled-when-a-user-registers))
15. How do environment profiles differ between H2 and MySQL? ([Answer in Section 21](#21-deployment))
16. How does Axios handle expired 401 tokens? ([Answer in Q3](#q3-explain-how-jwt-authentication-works-in-your-application))
17. What analytics queries were written for the Admin dashboard? ([Answer in Q8](#q8-what-does-this-repository-query-accomplish-and-how-is-performance-optimized))
18. How are roles enforced in Spring Security routes? ([Answer in Section 15](#15-authentication-and-authorization))
19. What testing was performed on backend services? ([Answer in Section 20](#20-testing))
20. How is the architecture ready for future Python AI integration? ([Answer in Section 7](#7-architecture))

---

### D. Top 20 Difficult Questions
1. Detail the Jaccard similarity mathematical model and token normalization pipeline. ([Answer in Q7](#q7-detail-the-duplicate-complaint-detection-algorithm-why-choose-jaccard-similarity-over-cosine-similarity-or-levenshtein-distance))
2. How would you scale duplicate detection to 100,000 active complaints using MinHash / LSH? ([Answer in Q7 Follow-up](#q7-detail-the-duplicate-complaint-detection-algorithm-why-choose-jaccard-similarity-over-cosine-similarity-or-levenshtein-distance))
3. How do you prevent N+1 query problems in JPA entity fetching? ([Answer in Q13](#q13-how-does-your-application-prevent-n1-query-problems-in-hibernatejpa))
4. How is transactional consistency preserved during `@Scheduled` SLA sweeps? ([Answer in Q6 Follow-up](#q6-how-does-the-sla-management-service-monitor-deadlines-without-blocking-http-requests))
5. How would you replace `DepartmentAssignmentService` with a Python BERT NLP model? ([Answer in Section 7](#7-architecture))
6. How do you protect against path traversal and arbitrary file execution in file uploads? ([Answer in Section 18](#18-security))
7. Why use stateless JWT over stateful HTTP Sessions in microservices? ([Answer in Section 6](#6-why-each-technology-was-used))
8. How does `JwtAuthFilter` integrate into Spring Security FilterChain? ([Answer in Section 12](#jwtauthfilterdofilterinternalhttpservletrequest-request-))
9. Explain how JPQL aggregates optimize heap memory usage. ([Answer in Q8](#q8-what-does-this-repository-query-accomplish-and-how-is-performance-optimized))
10. How is multi-factor priority score clamping guaranteed between 0 and 100? ([Answer in Q5](#q5-walk-me-through-the-exact-logic-of-your-smart-priority-scoring-algorithm))
11. How does `Specification<Complaint>` dynamically assemble SQL predicates? ([Answer in Q4](#q4-how-did-you-implement-dynamic-complaint-filtering-on-the-backend))
12. What prevents a student from reading or altering another student's complaint? ([Answer in Section 18](#18-security))
13. How does the system handle concurrent updates to complaint status? ([Answer in Section 10](#4-background-sla-alarm-scheduler))
14. How are cross-database date calculations normalized across H2 and MySQL? ([Answer in Section 22](#22-challenges-faced-and-solutions))
15. How does Redux Toolkit slice handle async thunks for authentication? ([Answer in Section 11](#11-important-files-and-their-responsibilities))
16. How does React Router wrap protected routes based on RBAC roles? ([Answer in Section 11](#11-important-files-and-their-responsibilities))
17. What CORS configuration is applied and why is CSRF disabled for stateless JWT? ([Answer in Section 18](#18-security))
18. How are resolution SLA deadlines computed dynamically based on priority? ([Answer in Section 10](#1-smart-priority-scoring-engine))
19. How does notification dispatch work when an SLA breaches? ([Answer in Section 10](#4-background-sla-alarm-scheduler))
20. What design patterns (Facade, DTO, Repository, Singleton) are used in this codebase? ([Answer in Section 7](#7-architecture))

---

### E. One-Page Last-Minute Revision Sheet

```text
========================================================================================
⚡ LAST-MINUTE CHEAT SHEET — AI-POWERED CAMPUS PROBLEM INTELLIGENCE SYSTEM
========================================================================================

1. CORE STACK:
   • Backend: Java 17 | Spring Boot 3.2.3 | Spring Data JPA | Spring Security | JJWT 0.12.5
   • Frontend: React 18 | Vite 5 | Tailwind CSS 3 | Redux Toolkit | Axios | Recharts
   • Database: H2 (Dev) / MySQL 8.0 (Prod) | Maven 3.9.6 | Node.js v22

2. CORE ENGINES & FORMULAS:
   • Smart Priority Score S ∈ [0, 100]:
     S = (W_users * 0.25) + (W_severity * 0.35) + (W_criticality * 0.20) + (W_age * 0.10) + (W_freq * 0.10)
     - Score 0-30   -> LOW (72h SLA)
     - Score 31-60  -> MEDIUM (24h SLA)
     - Score 61-80  -> HIGH (8h SLA)
     - Score 81-100 -> CRITICAL (4h SLA)
   • Jaccard Similarity (Duplicates):
     J(A, B) = |A ∩ B| / |A ∪ B|  [Flagged if J >= 0.45 for Admin review matrix]
   • SLA Scheduler:
     @Scheduled(cron = "0 */5 * * * *") checks active complaints every 5 minutes.
     - Remaining time <= 20%  -> SLA WARNING alert
     - Current time > Deadline -> SLA BREACH alert

3. SECURITY & AUTH:
   • Passwords: Hashed with BCryptPasswordEncoder (strength 10).
   • JWT Flow: Auth header 'Authorization: Bearer <token>', validated by JwtAuthFilter.
   • RBAC Roles: ROLE_STUDENT, ROLE_STAFF, ROLE_ADMIN.

4. KEY API ENDPOINTS:
   • POST /api/auth/login & POST /api/auth/register
   • POST /api/complaints & GET /api/complaints/my & GET /api/complaints
   • POST /api/complaints/{id}/assign & POST /api/complaints/{id}/status
   • POST /api/complaints/{id}/reopen & POST /api/complaints/{id}/feedback
   • GET /api/admin/analytics & GET /api/admin/duplicates & POST /api/admin/master-incidents

5. KEY FILES & ROLES:
   • SecurityConfig.java        -> Stateless session policy & URL RBAC rules
   • JwtAuthFilter.java         -> Per-request JWT Bearer token validation
   • PriorityScoringService.java-> 5-factor priority calculation
   • DepartmentAssignmentService-> Keyword & category department routing
   • DuplicateDetectionService.java-> Token normalization & Jaccard calculation
   • SlaManagementService.java  -> 5-min cron SLA monitoring & alarm dispatch
   • MasterIncidentService.java -> Group complaints & bulk resolution
   • AnalyticsService.java      -> JPQL metrics for Recharts dashboard
========================================================================================
```
