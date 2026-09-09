# 🚀 AI-Powered Campus Problem Intelligence System

A production-style, full-stack campus complaint and incident management platform designed to automate problem reporting, rule-based department routing, dynamic priority scoring, SLA background monitoring, duplicate detection, master incident grouping, and interactive Recharts operational analytics.

---

## 📸 Overview & Features

### 👨‍🎓 Student Role
- **Account Management**: Register, login with JWT, view profile.
- **Problem Reporting**: Report issues with category, location, affected users count, severity, and evidence attachment upload (image/PDF/TXT).
- **Auto Department Routing**: Rule-based engine matches keywords/categories to assign responsible departments.
- **Priority & SLA Calculation**: Live calculation of priority score (0-100) and SLA deadline (4h, 8h, 24h, 72h).
- **Live Status Tracking**: Status history timeline (`OPEN` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED` → `CLOSED`).
- **Interaction**: Post comments, reopen resolved complaints, and provide 1-5 star resolution feedback ratings.

### 👷 Staff Role
- **Assigned Work Queue**: View complaints assigned specifically to their staff account or department.
- **SLA Urgency Tracking**: Real-time SLA warning badges (<20% time remaining) and breach indicators.
- **Status Progression**: Move complaints to `IN_PROGRESS` and `RESOLVED` with resolution evidence notes.
- **Internal Staff Notes**: Post staff-only internal notes hidden from students.

### 👨‍💼 Administrator Role
- **Executive Command Dashboard**: Recharts interactive visualizations for monthly submission trends, category distributions, departmental load, and SLA compliance percentage.
- **All Complaints Directory**: Dynamic filtering by department, priority, status, and assigned staff with pagination.
- **Duplicate Review Matrix**: Inspect complaints flagged by Jaccard text similarity (>45% match) and confirm/dismiss without destructive merging.
- **Master Incidents**: Group multiple related complaints under a single master incident with bulk status resolution propagation.
- **SLA & User Operations**: Configure SLA resolution deadlines per priority, manage departments, categories, and user accounts.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, JavaScript (ES6+), React Router v6, Redux Toolkit, Axios, Recharts, Lucide Icons |
| **Backend** | Java 17, Spring Boot 3.2, Spring Web, Spring Security, Spring Data JPA, Bean Validation, Lombok, Maven 3.9 |
| **Security** | Stateless JWT (JJWT 0.12.5), BCrypt Password Hashing, Role-Based Access Control (`ROLE_STUDENT`, `ROLE_STAFF`, `ROLE_ADMIN`) |
| **Database** | MySQL 8.0 / H2 Database (in-memory mode for zero-friction testing out-of-the-box) |
| **Build Tools** | Portable Apache Maven 3.9.6, Node.js v22 |

---

## 📁 Directory Structure

```text
campus-problem-intelligence/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/campus/intelligence/
│   │   │   │   ├── config/ (SecurityConfig, JwtAuthFilter, DataSeeder)
│   │   │   │   ├── controller/ (AuthController, ComplaintController, AdminController, NotificationController, UserController, AttachmentController)
│   │   │   │   ├── dto/ (AuthResponse, CreateComplaintRequest, AnalyticsResponse, ComplaintResponse, etc.)
│   │   │   │   ├── entity/ (User, Role, Department, Category, Complaint, StatusHistory, Comment, Attachment, Notification, MasterIncident, SlaConfiguration, ResolutionFeedback)
│   │   │   │   ├── exception/ (GlobalExceptionHandler, ResourceNotFoundException, BadRequestException)
│   │   │   │   ├── repository/ (ComplaintRepository, UserRepository, DepartmentRepository, etc.)
│   │   │   │   ├── security/ (JwtUtil, UserDetailsServiceImpl)
│   │   │   │   └── service/ (ComplaintService, PriorityScoringService, DepartmentAssignmentService, SlaManagementService, DuplicateDetectionService, MasterIncidentService, NotificationService, AnalyticsService, AttachmentService)
│   │   │   └── resources/
│   │   │       ├── application.yml (Default H2 in-memory dev profile)
│   │   │       └── application-mysql.yml (MySQL production profile)
│   ├── pom.xml
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/ (Navbar, Sidebar, StatusBadge, PriorityBadge, SlaBadge, StatCard, ProtectedRoute, LoadingSpinner, Modal)
│   │   ├── pages/ (Login, Register, StudentDashboard, CreateComplaint, ComplaintDetails, MyComplaints, StaffDashboard, AdminDashboard, AllComplaints, DuplicateReview, MasterIncidents, SlaMonitoring, UserManagement, NotificationsPage, ProfilePage)
│   │   ├── services/ (apiClient, authService, complaintService, adminService, notificationService)
│   │   ├── store/ (index.js, authSlice.js, notificationSlice.js)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
│   ├── architecture.md
│   ├── database-schema.md
│   └── api-documentation.md
├── README.md
└── .env.example
```

---

## 🧮 Algorithms & Core Logic

### 1. Smart Priority Scoring Algorithm
Calculates score $S \in [0, 100]$:
$$\text{Score} = (W_{\text{users}} \times 0.25) + (W_{\text{severity}} \times 0.35) + (W_{\text{criticality}} \times 0.20) + (W_{\text{age}} \times 0.10) + (W_{\text{freq}} \times 0.10)$$

Where:
- $W_{\text{users}}$: Logarithmic scale based on affected headcount ($1 \rightarrow 10$, $10 \rightarrow 55$, $100+ \rightarrow 100$).
- $W_{\text{severity}}$: `LOW` (25), `MEDIUM` (50), `HIGH` (75), `CRITICAL` (100).
- $W_{\text{criticality}}$: Category importance weight ($1-10 \times 10$).

Priority Mapping:
- `0 - 30` → **LOW** (72h SLA)
- `31 - 60` → **MEDIUM** (24h SLA)
- `61 - 80` → **HIGH** (8h SLA)
- `81 - 100` → **CRITICAL** (4h SLA)

### 2. SLA Background Scheduler
Backend `@Scheduled(cron = "0 */5 * * * *")` periodically scans active complaints.
- **SLA Warning**: Triggered when remaining time $< 20\%$ of resolution SLA duration. Generates in-app alert for assigned staff and admins.
- **SLA Breach**: Triggered when current timestamp exceeds `slaDeadline`. Updates `slaStatus = BREACHED` and fires breach notification.

### 3. Duplicate Complaint Detection
Normalizes title + description (lowercasing, punctuation stripping, stop-word removal) into token set $T$.
Computes Jaccard Similarity against active complaints:
$$J(T_A, T_B) = \frac{|T_A \cap T_B|}{|T_A \cup T_B|}$$
If $J(T_A, T_B) \ge 0.45$, flags `duplicateFlagged = true` for Admin review.

---

## 🔑 Pre-seeded Sample Credentials

The system comes pre-loaded with sample accounts and active complaints:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@campus.com` | `Admin@123` | Full access to Analytics, Duplicate Matrix, Master Incidents |
| **Staff (IT)** | `it@campus.com` | `Staff@123` | IT Support Department Staff |
| **Staff (Maint)** | `maintenance@campus.com` | `Staff@123` | Maintenance Department Staff |
| **Staff (Security)**| `security@campus.com` | `Staff@123` | Security Department Staff |
| **Staff (Elec)** | `electrical@campus.com` | `Staff@123` | Electrical Department Staff |
| **Student** | `student@campus.com` | `Student@123` | Sample Student (Alex Rivera) |

*(Note: The login page includes 1-click shortcut buttons to load these credentials automatically during testing.)*

---

## ⚡ How to Run the Project

### Prerequisites
- **Java 17+**
- **Node.js 18+** & npm

### Step 1: Start Backend (Spring Boot)
Open a terminal in the project root:
```bash
# Windows
.tools\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run

# Or if Maven is in PATH
mvn spring-boot:run
```
The backend starts at `http://localhost:8080`. Seed data will be populated automatically on launch.

### Step 2: Start Frontend (React + Vite)
Open a second terminal in `frontend/` directory:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🧪 Testing & Verification Status

- **Backend Unit Tests**: 5/5 passed (`PriorityScoringServiceTest`, `DepartmentAssignmentServiceTest`).
- **Backend Compilation**: 65 source files compiled cleanly with 0 errors.
- **Frontend Production Build**: Vite build generated bundle without errors.

---

## 🤖 Future AI Integration Plan

Spring Boot acts as the core business orchestrator. Future Python AI services can connect via REST endpoints:
1. **Complaint Classification**: FastText / BERT model replacing `DepartmentAssignmentService`.
2. **Duplicate Detection**: Sentence-Transformers embeddings & Cosine Similarity replacing Jaccard algorithm.
3. **Sentiment & Urgency Prediction**: Fine-tuned RoBERTa model adjusting priority score dynamically.

---

## 📄 Resume Bullet Points

- **Designed & Built a Full-Stack Campus Problem Intelligence System** using Spring Boot 3, React 18, Tailwind CSS, and MySQL, processing real-time complaint lifecycles and operational analytics.
- **Engineered a Smart Priority Scoring & SLA Engine** combining multi-factor scoring (affected users, severity, category criticality) with Spring `@Scheduled` background tasks for automated SLA warning and breach notifications.
- **Implemented Non-Destructive Duplicate Complaint Detection** utilizing token normalization and Jaccard similarity to flag related complaints for administrative matrix review.
- **Developed Master Incident Aggregation Services** allowing administrators to group related complaints under single master incidents with bulk status resolution propagation.
- **Secured REST APIs with Stateless JWT & BCrypt**, enforcing Role-Based Access Control (`ROLE_STUDENT`, `ROLE_STAFF`, `ROLE_ADMIN`) and custom `@RestControllerAdvice` exception handling.

---

## ❓ Interview Questions & Answers

### Q1: How did you implement authentication and security in this project?
**Answer**: Used Spring Security with stateless JWT authentication. Passwords are hashed with BCrypt. Custom `JwtAuthFilter` extracts and validates JWT tokens from HTTP `Authorization: Bearer <token>` headers on each request, populating Spring Security Context with user roles (`ROLE_STUDENT`, `ROLE_STAFF`, `ROLE_ADMIN`). Method-level authorization (`@PreAuthorize`) and URL security rules enforce strict access control.

### Q2: How does the SLA Monitoring Engine work without client polling?
**Answer**: Backend owns SLA monitoring. When a complaint is created, `SlaManagementService` calculates `slaDeadline` based on priority (4h Critical to 72h Low). A Spring `@Scheduled` cron worker runs every 5 minutes checking active unresolved complaints. If remaining time $<20\%$, it triggers an SLA Warning notification. If past deadline, it updates status to `BREACHED` and alerts staff and admins.

### Q3: Why did you choose Jaccard Similarity for duplicate detection instead of exact matching?
**Answer**: Students describe identical campus problems using different phrasing (e.g. *"WiFi not working in B Block"* vs *"Internet unavailable in hostel B"*). Jaccard similarity normalizes text into token sets, ignoring stop words, to compute text overlap. Items above $45\%$ similarity are flagged for Admin review without auto-merging to prevent data loss.

### Q4: How is department auto-assignment handled, and how is it ready for AI?
**Answer**: `DepartmentAssignmentService` uses a multi-stage rule engine matching category defaults and title/description keywords to departments. The service is decoupled as an interface, allowing a future Python AI model (e.g. BERT text classifier) to be integrated via HTTP endpoint without changing core complaint workflow logic.

### Q5: How do Master Incidents work?
**Answer**: Master Incidents allow admins to group multiple related complaints (e.g., 10 complaints about a single hostel power outage). Resolving the Master Incident automatically updates and resolves all linked complaints, recording resolution notes and notifying all affected students.

### Q6: How do you handle file uploads securely?
**Answer**: `AttachmentService` validates MIME types (JPEG, PNG, WEBP, PDF, TXT) and enforces a 10MB size limit. Files are saved with UUID filenames to prevent path traversal attacks, and streamed securely via `/api/attachments/download/{id}` requiring authentication.

### Q7: How is state managed on the frontend?
**Answer**: Redux Toolkit manages global session state (authenticated user, JWT token, unread notification counts). Local UI state (form inputs, modal toggles, filter selections) is kept within React component state to prevent unnecessary re-renders.

### Q8: How did you structure your backend to prevent exposing database entities?
**Answer**: Followed strict DTO pattern. Services convert JPA entities into clean response DTOs (`ComplaintResponse`, `AuthResponse`, `AnalyticsResponse`) using builder patterns. Password fields, internal Hibernate proxies, and raw database schemas are never exposed in API responses.

### Q9: How are analytics generated for the Admin dashboard?
**Answer**: `AnalyticsService` executes optimized JPQL aggregation queries (`COUNT`, `GROUP BY`, `MONTH`) on `ComplaintRepository` to compute monthly trends, category distributions, departmental loads, average resolution hours, and student feedback ratings. Recharts visualizes this data dynamically.

### Q10: How does the system handle database configuration for different environments?
**Answer**: Configured with dual profiles: `application.yml` uses an H2 in-memory database with MySQL dialect compatibility for instant, zero-setup local development and testing, while `application-mysql.yml` provides production configuration for MySQL server connections via environment variables.
