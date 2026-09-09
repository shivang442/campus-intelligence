# REST API Documentation — Campus Problem Intelligence System

Base URL: `http://localhost:8080/api`

## Authentication Header
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
Create a new student account.
**Request Body**:
```json
{
  "name": "Alex Rivera",
  "email": "alex@campus.com",
  "password": "StudentPassword123",
  "phone": "+91 9876543210",
  "studentId": "STU-2024-001"
}
```
**Response**: `200 OK` (AuthResponse with JWT token)

### `POST /api/auth/login`
Authenticate user credentials.
**Request Body**:
```json
{
  "email": "admin@campus.com",
  "password": "Admin@123"
}
```
**Response**: `200 OK` (AuthResponse with JWT token & roles)

### `GET /api/auth/me`
Retrieve currently authenticated user token claims.

---

## 2. Complaint Endpoints (`/api/complaints`)

### `POST /api/complaints`
Submit a new complaint. (Student / Admin)
**Request Body**:
```json
{
  "title": "WiFi disconnected in Hostel B Block 3rd Floor",
  "description": "Router offline since 10am. 45 students affected.",
  "location": "Hostel B - 3rd Floor",
  "categoryId": 1,
  "affectedUsers": 45,
  "severity": "HIGH"
}
```

### `GET /api/complaints/my`
Fetch pageable list of student's reported complaints.

### `GET /api/complaints/assigned`
Fetch pageable list of staff's assigned complaints.

### `GET /api/complaints`
Fetch pageable list of all complaints with filters. (Admin / Staff)
**Query Parameters**:
- `status`: OPEN, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED, REOPENED
- `priority`: LOW, MEDIUM, HIGH, CRITICAL
- `department`: IT SUPPORT, ELECTRICAL, MAINTENANCE, etc.
- `page`: 0
- `size`: 10

### `GET /api/complaints/{id}`
Fetch full complaint details, status history timeline, comments, and attachments.

### `POST /api/complaints/{id}/assign`
Assign staff member to a complaint. (Admin)
**Request Body**:
```json
{
  "staffId": 2,
  "note": "Assigned to Rajesh Kumar for IT inspection"
}
```

### `POST /api/complaints/{id}/status`
Update complaint status. (Staff / Admin)
**Request Body**:
```json
{
  "status": "IN_PROGRESS",
  "note": "Replacing optical fibre module."
}
```

### `POST /api/complaints/{id}/reopen`
Reopen a resolved complaint. (Student)

### `POST /api/complaints/{id}/feedback`
Submit resolution rating (1-5 stars) and feedback. (Student)

---

## 3. Admin & Analytics Endpoints (`/api/admin`)

### `GET /api/admin/analytics`
Returns aggregated analytics metrics, SLA compliance %, category/department counts, monthly submission trends, and staff resolution stats.

### `GET /api/admin/duplicates`
Returns list of unreviewed potential duplicate complaints flagged by Jaccard similarity.

### `POST /api/admin/duplicates/{id}/review?confirm=true`
Confirm or dismiss duplicate flag.

### `POST /api/admin/master-incidents`
Create a master incident grouping multiple complaints.

---

## 4. Notifications Endpoints (`/api/notifications`)

### `GET /api/notifications`
Fetch pageable list of user notifications.

### `GET /api/notifications/unread-count`
Get count of unread notifications.

### `PUT /api/notifications/read-all`
Mark all notifications as read.
