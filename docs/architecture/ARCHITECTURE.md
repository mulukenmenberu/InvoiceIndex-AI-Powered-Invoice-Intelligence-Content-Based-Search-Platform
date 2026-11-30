# Architecture Documentation: InvoiceIndex

**Application Name:** InvoiceIndex — AI-Powered Invoice Intelligence & Content-Based Search Platform

---

## 1. System Overview

InvoiceIndex is a production-oriented, cloud-native document intelligence application designed for automated invoice ingestion, AI optical extraction, and sub-second content-based search across all invoice fields, line items, and taxes.

### High-Level Architecture Flow

```mermaid
graph TD
    Client["Client / User Browser (React App on CloudFront + S3)"]
    CF["Amazon CloudFront CDN"]
    S3Web["Amazon S3 (Frontend Static Hosting)"]
    APIGW["Amazon API Gateway (REST API)"]
    S3Raw["Amazon S3 (Invoice Documents Bucket: PDF, JPG, PNG)"]
    DDB["Amazon DynamoDB (Invoices & Users Tables)"]
    Bedrock["Amazon Bedrock (Multimodal LLM / Claude Vision OCR)"]
    
    subgraph Compute ["Serverless Compute (AWS Lambda)"]
        AuthLambda["Auth Lambda (Signup, Login, JWT Token Gen)"]
        UploadLambda["Upload Invoice Lambda (Generates Presigned S3 PUT URL)"]
        ProcessLambda["Process Invoice Lambda (S3 Event-Triggered OCR & Parsing)"]
        SearchLambda["Search Invoices Lambda (Scan / GSI Query on Extracted Fields)"]
        InvoiceDetailLambda["Get / Delete Invoice Lambda (Presigned S3 GET URL)"]
    end

    %% Web Delivery
    Client -->|HTTPS Request| CF
    CF -->|Fetch Assets| S3Web

    %% Authentication & API
    Client -->|1. Register / Login| APIGW
    APIGW -->|Route /auth/*| AuthLambda
    AuthLambda -->|Verify Password / Store User| DDB
    AuthLambda -->|Return JWT Token| Client

    %% Upload Flow
    Client -->|2. Request Presigned Upload URL| APIGW
    APIGW -->|Bearer Token Authorized| UploadLambda
    UploadLambda -->|Generate Presigned S3 PUT URL| Client
    Client -->|3. Direct Binary Upload PDF/PNG/JPG| S3Raw

    %% Processing Flow
    S3Raw -->|4. s3:ObjectCreated Event| ProcessLambda
    ProcessLambda -->|5. Multi-modal Extraction Request| Bedrock
    Bedrock -->|6. Extracted JSON (Line Items, VAT, Totals)| ProcessLambda
    ProcessLambda -->|7. Persist Extracted Document Data| DDB

    %% Search & Retrieval Flow
    Client -->|8. Query 'EC2', '20% VAT', 'Dell'| APIGW
    APIGW -->|Route /invoices/search| SearchLambda
    SearchLambda -->|Query / Scan Extracted Metadata| DDB
    SearchLambda -->|Return Results with Presigned Image URL| Client
    Client -->|9. Render Extracted Data & View Scanned Invoice| S3Raw
```

---

## 2. Core Functional Workflows

### A. User Registration & Authentication (Custom Lambda Auth — No Cognito)
1. **User Sign-up / Login:** The React client sends user credentials over HTTPS to API Gateway (`/api/v1/auth/signup` or `/api/v1/auth/login`).
2. **Auth Lambda:** Validates input, hashes passwords using bcrypt/Argon2, and stores or queries user records in DynamoDB (`invoiceindex-users`).
3. **Session Management:** Issues stateless HMAC-SHA256 JWT tokens. Subsequent API Gateway requests use a Lambda Authorizer or function-level JWT verification.

### B. Document Upload via S3 Presigned URLs
1. **Upload Request:** Authenticated client sends invoice metadata (filename, content type: `application/pdf`, `image/png`, `image/jpeg`) to `POST /api/v1/invoices/upload`.
2. **Presigned URL Generation:** `UploadInvoiceLambda` generates an S3 Presigned `PUT` URL with a time-limited expiration (e.g., 15 minutes) and server-side KMS encryption enforced.
3. **Direct Upload:** Client uploads the raw PDF or image file directly to the private S3 bucket (`invoices/raw/{userId}/{invoiceId}.pdf`), bypassing API Gateway payload limits.

### C. Asynchronous AI Extraction (S3 Event Trigger + Bedrock)
1. **S3 Event Trigger:** The creation of an object in the S3 raw prefix emits an `s3:ObjectCreated:*` notification that directly triggers `ProcessInvoiceLambda`.
2. **Bedrock Multi-modal OCR & Parsing:** `ProcessInvoiceLambda` retrieves the document binary from S3 and invokes Amazon Bedrock using foundation vision models (e.g., Claude 3.5 Sonnet / Haiku).
3. **Structured Extraction:** Bedrock extracts:
   - Vendor details (Name, Address, Tax/VAT ID)
   - Invoice numbers, Issue Dates, Due Dates
   - Line items (SKU, Description, Quantity, Unit Price, Amount)
   - Tax breakdowns (Standard VAT, Reduced rates, Reverse charges)
   - Totals and Currency
4. **Persistence:** The parsed data is structured in JSON and saved in DynamoDB (`invoiceindex-invoices`) along with optical confidence scores and processing status (`PROCESSED`).

### D. Full Content-Based Search & Secure Document Preview
1. **Universal Search:** Client queries `GET /api/v1/invoices/search?q={searchTerm}` through API Gateway.
2. **Search Lambda:** Executes filtered queries or DynamoDB scans across indexed token fields (vendor, line item descriptions, invoice IDs, tax amounts).
3. **Presigned View URL:** For matching records, Lambda generates a temporary S3 Presigned `GET` URL allowing the React frontend to display the original invoice image or PDF directly in a secure modal/preview without making the S3 bucket public.

---

## 3. Storage & Database Schema (DynamoDB)

### Primary Table: `invoiceindex-invoices`
- **Partition Key (`PK`):** `USER#{userId}`
- **Sort Key (`SK`):** `INVOICE#{invoiceId}`
- **Attributes:**
  - `invoiceNumber`: string
  - `vendorName`: string
  - `issueDate`: string (ISO 8601)
  - `dueDate`: string (ISO 8601)
  - `currency`: string (e.g. `USD`, `EUR`)
  - `subtotal`: number
  - `taxAmount`: number
  - `totalAmount`: number
  - `status`: string (`UPLOADED` | `PROCESSING` | `PROCESSED` | `FAILED`)
  - `confidenceScore`: number
  - `s3Key`: string
  - `lineItems`: list of maps `[{ description, quantity, unitPrice, amount }]`
  - `searchTokens`: string set (normalized tokens for keyword searching)
- **Global Secondary Index (GSI1):**
  - `GSI1PK`: `STATUS#{status}`
  - `GSI1SK`: `DATE#{issueDate}`

### Users Table: `invoiceindex-users`
- **Partition Key (`PK`):** `USER#{userId}`
- **Sort Key (`SK`):** `PROFILE`
- **Attributes:** `email`, `passwordHash`, `createdAt`, `planTier`
