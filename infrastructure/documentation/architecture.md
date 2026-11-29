# DRISHTI — AWS Serverless Architecture Blueprint

## 1. System Overview

DRISHTI is built on a resilient, high-availability, zero-maintenance **AWS Serverless Architecture**. 
It handles citizen emergency reporting surges during severe monsoon cloudbursts while providing instantaneous situational intelligence to disaster response control rooms.

```
+---------------------------------------------------------------------------------------------------+
|                                        CLIENT BROWSER                                             |
|  React 18 + TypeScript + Leaflet OpenStreetMap + Recharts (Vite Production Distribution)          |
+--------------------+------------------------------------+-----------------------------------------+
                     |                                    |
            1. Pre-signed PUT                    2. API REST Calls
                     |                           (With optional Cognito JWT)
                     v                                    v
+--------------------+--------------+   +-----------------+-----------------------------------------+
|     AMAZON S3 EVIDENCE BUCKET     |   |               AMAZON API GATEWAY                          |
|  - Private (Block Public Access)  |   |  - Regional REST API with Throttling & Burst Limiting     |
|  - Server-Side Encryption (AES256)|   |  - Amazon Cognito Authorizer (Responders Group)           |
|  - CORS Configured for Direct PUT |   |  - Cross-Origin Resource Sharing (CORS) Enabled           |
+--------------------+--------------+   +----+-------------+------------+------------+--------------+
                     ^                       |             |            |            |
                     |                       |             |            |            |
             HeadObject Existence Check      |             |            |            |
                     |                       v             v            v            v
+--------------------+-----------------------+-------------+------------+------------+--------------+
|                                    AWS LAMBDA FUNCTIONS (Python 3.12)                             |
|  - GenerateUploadUrlFunction: Validates MIME/size (<=5MB), returns short-lived PUT URL            |
|  - CreateIncidentFunction: Validates schema, checks S3 object, sets UNVERIFIED status             |
|  - ListIncidentsFunction: Filtered queries on GSIs, pagination via LastEvaluatedKey               |
|  - GetIncidentFunction: Fetches incident record and generates pre-signed view URLs                |
|  - UpdateIncidentStatusFunction: Checks Cognito claims (Responders), updates status & audit logs |
|  - HealthCheckFunction: Synthetic uptime monitoring endpoint                                     |
+----------------------------------------------------+----------------------------------------------+
                                                     |
                                            PutItem / GetItem / UpdateItem / Query
                                                     |
                                                     v
+----------------------------------------------------+----------------------------------------------+
|                                      AMAZON DYNAMODB                                              |
|  - Table: DrishtiIncidents-dev                                                                    |
|  - Billing Mode: PAY_PER_REQUEST (On-Demand Capacity, Free-Tier eligible)                         |
|  - Partition Key: incidentId (String)                                                             |
|  - GSI 1: StatusCreatedAtIndex (status -> createdAt)                                              |
|  - GSI 2: CategoryCreatedAtIndex (category -> createdAt)                                          |
|  - Point-in-Time Recovery (PITR) & KMS Encryption Enabled                                         |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Component Design & Responsibilities

### A. Amazon API Gateway
- **Stage**: `/dev` (configurable via SAM parameter to `/staging` or `/prod`).
- **Throttling**: 100 requests/sec steady-state, burst capacity of 200 requests to absorb emergency report traffic surges without dropping citizen connections.
- **Cognito Authorizer**: Validates JWT ID tokens on sensitive endpoints (`PATCH /incidents/{id}/status`).
- **CORS Configuration**: Supports `GET, POST, PATCH, PUT, OPTIONS` with `*` origin for universal client support.

### B. AWS Lambda (Python 3.12)
- Fast cold-start times ($\approx 180\text{ms}$).
- Boto3 SDK integration with DynamoDB Decimals to float converter.
- Structured JSON logging to Amazon CloudWatch with `requestId` and `incidentId` correlation attributes.

### C. Amazon DynamoDB
- **Zero Idle Costs**: Utilizes `PAY_PER_REQUEST` billing mode.
- **Data Model**:
  - `incidentId` (PK, String): Unique server-generated ID `INC-MUM-YYYY-XXXX`.
  - `status` (GSI PK, String): `active`, `acknowledged`, `under_review`, `in_progress`, `resolved`.
  - `category` (GSI PK, String): `subway_submerged`, `waterlogging`, `drainage_overflow`, etc.
  - `createdAt` (Range Key, String): ISO 8601 UTC timestamp.
  - `history` (List of Maps): Tamper-evident chronological audit records.

### D. Amazon S3 Private Evidence Storage
- Completely private bucket with all 4 public access blocks strictly enabled.
- Direct-to-S3 pre-signed upload pattern bypasses the 6MB API Gateway payload limit and reduces Lambda runtime duration to milliseconds.
- Enforces strict MIME types (`image/jpeg`, `image/png`, `image/webp`) and 5MB max payload size.
