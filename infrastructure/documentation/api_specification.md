# DRISHTI — REST API Specification

**Base URL**: `https://{ApiId}.execute-api.{Region}.amazonaws.com/{Stage}`

---

## Endpoints

### 1. Health Check
`GET /health`
- **Auth**: None (Public)
- **Response 200 OK**:
```json
{
  "status": "healthy",
  "service": "DRISHTI Urban Flood Intelligence API",
  "timestamp": "2026-11-28T17:30:00Z",
  "region": "ap-south-1",
  "version": "1.0.0"
}
```

---

### 2. Generate Upload URL
`POST /incidents/upload-url`
- **Auth**: None (Citizen Intake)
- **Request Body**:
```json
{
  "filename": "andheri_subway_flood.jpg",
  "contentType": "image/jpeg",
  "fileSize": 2048576
}
```
- **Response 200 OK**:
```json
{
  "uploadUrl": "https://drishti-evidence-...s3.amazonaws.com/evidence/2026-11-28/uuid.jpg?X-Amz-...",
  "imageKey": "evidence/2026-11-28/uuid.jpg",
  "contentType": "image/jpeg",
  "maxSizeBytes": 5242880,
  "expiresInSeconds": 900
}
```
- **Response 400 Bad Request**: Unsupported file type or file size $> 5\text{MB}$.

---

### 3. Create Incident
`POST /incidents`
- **Auth**: None (Citizen Intake)
- **Request Body**:
```json
{
  "title": "Subway Waterlogging at Milan Subway",
  "category": "subway_submerged",
  "severity": "high",
  "description": "Standing water 2.5 feet deep, low vehicles stalling in underpass.",
  "location": {
    "lat": 19.0886,
    "lng": 72.8427,
    "address": "Milan Subway, Santacruz West",
    "ward": "H/East (Santacruz)"
  },
  "occurredAt": "2026-11-28T17:15:00Z",
  "imageKey": "evidence/2026-11-28/uuid.jpg"
}
```
- **Response 201 Created**:
```json
{
  "incidentId": "INC-MUM-2026-7842",
  "title": "Subway Waterlogging at Milan Subway",
  "status": "active",
  "verificationStatus": "unverified",
  "provisionalSeverityScore": 82,
  "createdAt": "2026-11-28T17:20:00Z",
  "history": [ ... ]
}
```

---

### 4. List Incidents
`GET /incidents`
- **Query Parameters**:
  - `severity`: `critical` | `high` | `medium` | `low` | `all`
  - `category`: `subway_submerged` | `waterlogging` | `drainage_overflow` | etc.
  - `status`: `active` | `acknowledged` | `under_review` | `in_progress` | `resolved`
  - `startDate`: ISO 8601 string
  - `endDate`: ISO 8601 string
  - `limit`: Integer (1–100, default 50)
  - `nextToken`: Base64 pagination token
- **Response 200 OK**:
```json
{
  "items": [ ... ],
  "count": 25,
  "nextToken": "eyJsYXN0S2V5IjoiSU5DLU1VTS0yMDI2LTA4MSJ9"
}
```

---

### 5. Get Incident by ID
`GET /incidents/{incidentId}`
- **Auth**: None (Public)
- **Response 200 OK**: Full incident object with fresh pre-signed image URL.
- **Response 404 Not Found**: Incident ID does not exist.

---

### 6. Update Incident Status
`PATCH /incidents/{incidentId}/status`
- **Auth**: **Cognito Authorizer Required** (`Authorization: Bearer <token>`)
- **Required Group**: `Responders`
- **Request Body**:
```json
{
  "status": "acknowledged",
  "verificationStatus": "under_review",
  "notes": "Zone 5 dewatering team dispatched with 500 GPM pump."
}
```
- **Response 200 OK**: Updated incident item with appended audit history.
- **Response 403 Forbidden**: Caller is not a member of the Cognito `Responders` group.
