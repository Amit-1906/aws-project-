# DRISHTI — AWS SAM Deployment & Security Operations Guide

## 1. Prerequisites & Safety Notice

Before deploying the DRISHTI serverless stack to your AWS account, verify:
1. **AWS CLI (v2)** installed and configured (`aws configure`).
2. **AWS SAM CLI** installed (`sam --version`).
3. **Python 3.12** installed locally for building Lambda packages.
4. An AWS IAM user or assumed role with permissions to create:
   - S3 buckets & lifecycle configurations
   - DynamoDB tables & Global Secondary Indexes
   - API Gateway REST APIs & Authorizers
   - Lambda functions & least-privilege IAM execution roles
   - Cognito User Pools & User Pool Clients
   - CloudWatch Log Groups & Budgets
5. **Human Approval**: Never deploy cloud resources without explicit user approval.

> **SECURITY NOTICE**: Never use AWS root account credentials for deployments. Use a dedicated development IAM user or SSO role.

---

## 2. Planned AWS Resources in `template.yaml`

| Logical Resource | AWS Service | Physical Name | Configuration / Security |
|---|---|---|---|
| `DrishtiIncidentsTable` | Amazon DynamoDB | `DrishtiIncidents-dev` | Pay-per-request, PITR enabled, KMS encrypted, 2 GSIs |
| `DrishtiEvidenceBucket` | Amazon S3 | `drishti-evidence-{account}-{region}-dev` | Block all public access, AES256 encryption, CORS PUT/GET |
| `DrishtiUserPool` | Amazon Cognito | `drishti-user-pool-dev` | Email verification, password policy, Responders group |
| `DrishtiUserPoolClient` | Amazon Cognito | `drishti-web-client-dev` | SPA web client without secret, 1-hr access token |
| `DrishtiApi` | Amazon API Gateway | `drishti-dev` | REST API, throttling 100 rps (200 burst), Cognito Authorizer |
| `HealthCheckFunction` | AWS Lambda | `drishti-dev-HealthCheckFunction` | Python 3.12, 256MB RAM |
| `GenerateUploadUrlFunction` | AWS Lambda | `drishti-dev-GenerateUploadUrlFunction` | S3 pre-signed URL PUT generator, 15 min expiry |
| `CreateIncidentFunction` | AWS Lambda | `drishti-dev-CreateIncidentFunction` | DynamoDB PutItem with conditional write, S3 HeadObject |
| `ListIncidentsFunction` | AWS Lambda | `drishti-dev-ListIncidentsFunction` | GSI Queries, pagination, severity/category/status filters |
| `GetIncidentFunction` | AWS Lambda | `drishti-dev-GetIncidentFunction` | DynamoDB GetItem, generates pre-signed view URLs |
| `UpdateIncidentStatusFunction`| AWS Lambda | `drishti-dev-UpdateIncidentStatusFunction` | Cognito Authorizer protected, audit trail appender |
| `CloudWatch Log Groups` | Amazon CloudWatch | `/aws/lambda/drishti-*` | 14-day retention (prevents unbounded storage fees) |
| `DrishtiMonthlyCostBudget` | AWS Budgets | `drishti-monthly-spend-dev` | $10.00/mo cap, alerts at 80% ($8) and 100% ($10) |

---

## 3. Realistic AWS Cost Protection & Pricing Analysis

**Important Cost Disclaimer**: While development and hackathon scale typically incurs **$0.00 to <$2.00/month**, cloud resources should never be assumed "free forever without limits". 

### A. Free Tier vs. Ongoing Billing Matrix
| Service | Free Tier Allowance | Duration | Post-Free Tier / Overage Rate |
|---|---|---|---|
| **AWS Lambda** | 1,000,000 requests/mo + 3.2M sec compute | **Always Free** | $0.20 per 1M requests; $0.0000166667 / GB-sec |
| **Amazon DynamoDB** | 25 GB storage + 25 WCU + 25 RCU | **Always Free** | $0.25 / GB-month; $1.25 per 1M write units |
| **Amazon Cognito** | 50,000 Monthly Active Users (MAUs) | **Always Free** | $0.0055 per MAU above 50,000 |
| **Amazon S3** | 5 GB standard storage + 2,000 PUTs + 20,000 GETs | **12 Months Free** | ~$0.023 / GB-month; $0.005 per 1,000 PUTs |
| **Amazon API Gateway** | 1,000,000 REST API calls/mo | **12 Months Free** | ~$3.50 per million calls |
| **Amazon CloudWatch** | 5 GB ingestion + 5 GB archive logs | **Always Free** | $0.50 / GB ingestion; $0.03 / GB storage |
| **AWS Budgets** | First 2 action-enabled budgets free | **Always Free** | $0.02 / day for additional budgets |

### B. Resources That May Continue Incurring Charges If Idle
1. **Accumulated S3 Storage**: If photographs are uploaded continuously without expiration.
   *Mitigation*: DRISHTI includes lifecycle transition to Infrequent Access at 90 days and 1-day abort for incomplete uploads.
2. **DynamoDB Point-In-Time Recovery (PITR)**: Charged at ~$0.20 per GB-month for backup storage once table size exceeds free tier.
3. **CloudWatch Logs**: Left unmanaged, Lambda logs accumulate indefinitely.
   *Mitigation*: DRISHTI sets strict `RetentionInDays: 14` across all 6 Lambda log groups.
4. **AWS Budgets Alerting**: DRISHTI automatically configures an `AWS::Budgets::Budget` resource with a hard $10.00/month threshold sending email alerts at 80% and 100% of budget.

---

## 4. Deployment Instructions

### Step 1: Build the Serverless Application
Open a terminal in the project root:
```bash
sam build -t backend/template.yaml
```

### Step 2: Deploy to AWS
Execute guided deployment:
```bash
sam deploy --guided --template-file .aws-sam/build/template.yaml --stack-name drishti-dev
```

You will be prompted for:
- **Stack Name**: `drishti-dev`
- **AWS Region**: `ap-south-1` (Mumbai) or your chosen region
- **Parameter Environment**: `dev`
- **Parameter AllowedOrigin**: `*` (or your frontend domain URL)
- **Parameter MonthlyBudgetLimitUSD**: `10.00`
- **Parameter BudgetNotificationEmail**: `your-email@domain.com`
- **Confirm changes before deploy**: `Y`
- **Allow SAM CLI IAM role creation**: `Y`
- **Disable rollback**: `N`
- **Save arguments to configuration file**: `Y`

### Step 3: Capture CloudFormation Outputs & Update Frontend `.env`
Upon completion, the SAM CLI outputs the created resource parameters:
```env
VITE_USE_AWS_BACKEND=true
VITE_AWS_API_ENDPOINT=https://<api-id>.execute-api.<region>.amazonaws.com/dev
VITE_AWS_COGNITO_USER_POOL_ID=<user-pool-id>
VITE_AWS_COGNITO_CLIENT_ID=<client-id>
VITE_AWS_REGION=ap-south-1
```

---

## 5. Teardown / Deletion Instructions

To completely destroy all created resources and prevent any future AWS charges:
```bash
sam delete --stack-name drishti-dev
```
*Note: If photographs remain in the S3 evidence bucket, empty the bucket before deleting the stack via AWS CLI:*
```bash
aws s3 rm s3://<evidence-bucket-name> --recursive
sam delete --stack-name drishti-dev
```
