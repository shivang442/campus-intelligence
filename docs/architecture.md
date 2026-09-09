# Campus Problem Intelligence System — System Architecture & Topology

## 1. System Overview

The **AI-Powered Campus Problem Intelligence System** is built on a clean, scalable, multi-layer microservice-ready architecture. It provides real-time complaint lifecycle tracking, automated department routing, smart priority calculation, background SLA deadline monitoring, Jaccard similarity duplicate detection, master incident aggregation, and Recharts analytics.

```text
                                ┌───────────────────────────┐
                                │      React 18 + Vite      │
                                │   (Tailwind, Redux, Axios)│
                                └─────────────┬─────────────┘
                                              │ HTTP / REST / JWT
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               Spring Boot 3 Web Layer                                 │
│    AuthController   ComplaintController   AdminController   NotificationController     │
└─────────────────────────────────────────────┬──────────────────────────────────────────┘
                                              │
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               Service & Logic Layer                                    │
│   PriorityScoring Engine    DepartmentAssignment Engine    SlaManagement Scheduler     │
│   DuplicateDetection Engine  MasterIncident Engine          Notification Engine        │
└─────────────────────────────────────────────┬──────────────────────────────────────────┘
                                              │ JPA Hibernate
                                              ▼
                                ┌───────────────────────────┐
                                │   Database (H2 / MySQL)   │
                                └───────────────────────────┘
```

---

## 2. Security & Auth Architecture

- **Stateless JWT Security**: Requests pass through `JwtAuthFilter` validating `Authorization: Bearer <jwt_token>`.
- **BCrypt Password Hashing**: Passwords stored with strength factor 10. No plaintext passwords stored or returned in DTO responses.
- **Role-Based Authorization**:
  - `ROLE_STUDENT`: Complaint creation, status tracking, reopen, resolution feedback.
  - `ROLE_STAFF`: Work queue processing, status progression (In Progress -> Resolve), internal notes.
  - `ROLE_ADMIN`: Master incidents, duplicate review matrix, staff assignment, department/category/SLA management, analytics.

---

## 3. Core Business Algorithms & Engines

### A. Smart Priority Engine
Formula:
$$\text{Score} = (W_{\text{users}} \times 0.25) + (W_{\text{severity}} \times 0.35) + (W_{\text{criticality}} \times 0.20) + (W_{\text{age}} \times 0.10) + (W_{\text{freq}} \times 0.10)$$

Score Mapping:
- `0 - 30` → **LOW**
- `31 - 60` → **MEDIUM**
- `61 - 80` → **HIGH**
- `81 - 100` → **CRITICAL**

### B. SLA Scheduler & Alarm Engine
- **Background Worker**: `@Scheduled(cron = "0 */5 * * * *")` checks active complaints every 5 minutes.
- **Warning Threshold**: Remaining time $< 20\%$ triggers `SLA_WARNING` notification.
- **Breach Threshold**: Current time $>$ `slaDeadline` triggers `SLA_BREACH` notification.

### C. Duplicate Detection Engine
- Jaccard Similarity on tokenized & stop-word-filtered complaint text:
$$J(A, B) = \frac{|A \cap B|}{|A \cup B|}$$
- Flagged if $J(A, B) \ge 0.45$ for Admin review (non-destructive review matrix).

---

## 4. AI-Ready Architecture & Future ML Extension

The Spring Boot services (`DepartmentAssignmentService`, `DuplicateDetectionService`, `PriorityScoringService`) act as clean facade interfaces. When Python AI services are added:

```text
React Frontend
   │
   ▼
Spring Boot (Orchestrator) ──── REST/gRPC ────► Python FastAPI (AI/ML Service)
   │                                              ├── BERT / RoBERTa Classifier
   │                                              ├── Sentence-Transformers (Duplicates)
   │                                              └── Predictive SLA Regressor
   ▼
Database (MySQL)
```
