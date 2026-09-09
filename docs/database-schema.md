# Database Schema Documentation — Campus Problem Intelligence System

## Entity Relationship Overview

The database uses a clean 3NF relational schema designed for high-performance querying with indexes on status, priority, department, category, SLA status, and timestamp columns.

```text
+-------------------+        +-------------------+        +-------------------+
|       User        |        |    Department     |        |     Category      |
+-------------------+        +-------------------+        +-------------------+
| id (PK)           |        | id (PK)           |        | id (PK)           |
| name              |        | name              |        | name              |
| email (Unique)    |--------| description       |        | description       |
| password          |        | head_email        |        | default_dept_id   |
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

---

## Data Dictionary

### 1. `users`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `email` (VARCHAR 255, UNIQUE, INDEX)
- `password` (VARCHAR 255, BCrypt encoded)
- `name` (VARCHAR 255)
- `student_id` (VARCHAR 100, NULLABLE)
- `employee_id` (VARCHAR 100, NULLABLE)
- `department_id` (BIGINT, FK -> departments.id, NULLABLE)
- `active` (BOOLEAN, DEFAULT true)

### 2. `complaints`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `title` (VARCHAR 255)
- `description` (TEXT)
- `location` (VARCHAR 255)
- `affected_users` (INT, DEFAULT 1)
- `severity` (VARCHAR 50) — LOW, MEDIUM, HIGH, CRITICAL
- `status` (VARCHAR 50, INDEX) — OPEN, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED, REOPENED
- `priority` (VARCHAR 50, INDEX) — LOW, MEDIUM, HIGH, CRITICAL
- `priority_score` (INT) — 0-100
- `sla_status` (VARCHAR 50, INDEX) — WITHIN_SLA, WARNING, BREACHED, RESOLVED_WITHIN_SLA, RESOLVED_AFTER_SLA
- `sla_deadline` (DATETIME)
- `student_id` (BIGINT, FK -> users.id, INDEX)
- `assigned_to_id` (BIGINT, FK -> users.id, NULLABLE, INDEX)
- `department_id` (BIGINT, FK -> departments.id, NULLABLE, INDEX)
- `category_id` (BIGINT, FK -> categories.id, NULLABLE)
- `master_incident_id` (BIGINT, FK -> master_incidents.id, NULLABLE)
- `duplicate_flagged` (BOOLEAN, DEFAULT false)
- `duplicate_similarity_score` (DOUBLE)
- `duplicate_of_id` (BIGINT)
- `created_at` (DATETIME, INDEX)

### 3. `complaint_status_history`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `complaint_id` (BIGINT, FK -> complaints.id, INDEX)
- `from_status` (VARCHAR 50)
- `to_status` (VARCHAR 50)
- `note` (TEXT)
- `changed_by_id` (BIGINT, FK -> users.id)
- `changed_at` (DATETIME)

### 4. `master_incidents`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `title` (VARCHAR 255)
- `description` (TEXT)
- `status` (VARCHAR 50)
- `priority` (VARCHAR 50)
- `affected_users_count` (INT)
- `department_id` (BIGINT, FK -> departments.id)
- `created_by_id` (BIGINT, FK -> users.id)

### 5. `notifications`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `recipient_id` (BIGINT, FK -> users.id, INDEX)
- `title` (VARCHAR 255)
- `message` (TEXT)
- `type` (VARCHAR 50)
- `is_read` (BOOLEAN, DEFAULT false, INDEX)
- `created_at` (DATETIME, INDEX)
