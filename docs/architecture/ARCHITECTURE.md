# Architecture Documentation: InvoiceIndex

**Application Name:** InvoiceIndex — AI-Powered Invoice Intelligence & Content-Based Search Platform

---

## 1. System Overview

InvoiceIndex is a production-oriented, cloud-native document intelligence application designed for automated invoice ingestion, AI optical extraction, and sub-second content-based search across all invoice fields, line items, and taxes.

The architecture emphasizes simplicity, security, and developer clarity:
- **Serverless execution:** Zero persistent EC2/container instances. Every handler runs on AWS Lambda.
- **Direct S3 streaming:** Multi-megabyte PDFs and images bypass API Gateway payload limits through S3 presigned `PUT` URLs.
- **Multi-modal AI with Bedrock:** Native Claude Vision models extract tables, line items, and VAT rates without brittle regular expressions or template configs.
- **Custom Lambda Authentication:** Fast, lightweight HMAC-SHA256 JWT auth backed by DynamoDB (eliminating AWS Cognito complexity).

---

## 2. Cloud Architecture Diagram

The system connects four decoupled architectural layers:

![InvoiceIndex Cloud Architecture](invoiceindex-architecture.gif)

---

## 3. End-to-End Execution Flow

| Step | Layer | Action & Responsibility |
| :---: | :--- | :--- |
| **1** | **Client Layer** | Browser requests the React SPA over HTTPS via **Amazon CloudFront** CDN, backed by an **Amazon S3** static website bucket. |
| **2** | **Authentication** | Client signs up or logs in via `POST /auth/login`. **API Gateway** calls **Auth Lambda**, which hashes passwords, verifies records in **Amazon DynamoDB** (`Users table`), and returns a signed JWT. |
| **3** | **Invoice Upload** | Client calls `POST /invoices/upload`. **Upload Lambda** returns an S3 presigned `PUT` URL. The browser streams the raw PDF/PNG/JPG directly to the private **Amazon S3** (`Invoices bucket`). |
| **4** | **AI Extraction** | The S3 `ObjectCreated` event automatically triggers the **Process Invoice Lambda**. The Lambda calls **Amazon Bedrock (Claude Vision)**, which reads the document, extracts line items, VAT, and totals, and saves the structured JSON into **Amazon DynamoDB** (`Invoices table`). |
| **5** | **Search & Preview** | User queries any keyword (vendor name, line-item SKU, VAT rate). **Search Lambda** queries DynamoDB and returns matched metadata along with an S3 presigned `GET` URL for instant document preview. |

---

## 4. Deep-Dive Component Specifications

### 4.1 Client Layer
- **Framework:** React 18 with TypeScript, Tailwind CSS, and Vite.
- **Hosting:** Amazon S3 static web bucket with public access blocked; all web traffic routes through an **Amazon CloudFront** distribution with Origin Access Control (OAC) and HTTPS enforcement.
- **Features:**
  - Modern desktop & mobile responsive landing page.
  - Interactive OCR and content search sandbox.
  - Split-screen invoice viewer using temporary presigned URLs.

### 4.2 Serverless Compute (AWS Lambda)
- **Runtime:** Python 3.12+ with AWS Lambda Powertools for structured logging and tracing.
- **Lambda Functions:**
  1. `auth`: Handles user registration, password hashing (bcrypt), and JWT generation without AWS Cognito.
  2. `upload_invoice`: Issues secure, time-limited presigned S3 `PUT` URLs.
  3. `process_invoice`: Asynchronously triggered on `s3:ObjectCreated:*`. Streams the file to Bedrock, parses JSON, and updates DynamoDB status.
  4. `search_invoices`: Implements full-content search queries and scans across extracted invoice fields.
  5. `get_invoice` / `delete_invoice`: Provides individual invoice retrieval, presigned `GET` generation, and cleanup.

### 4.3 AI Engine (Amazon Bedrock)
- **Foundation Model:** Anthropic Claude 3.5 Sonnet / Haiku (via AWS Bedrock Converse / InvokeModel API).
- **Processing Capabilities:**
  - Multi-column document layout understanding.
  - Image auto-deskewing and noise filtering on mobile camera captures.
  - Structured entity extraction: vendor name, vendor VAT/tax registration, line-item descriptions, quantities, unit costs, tax rates, currency, subtotal, and total amount.

### 4.4 Storage & Database (DynamoDB & S3)
- **Private S3 Invoices Bucket:**
  - SSE-KMS encryption enabled by default.
  - All public access strictly blocked.
  - Lifecycle policies for archival and temporary uploads.
- **Amazon DynamoDB Tables:**
  - `invoiceindex-users`: Stores `userId` (PK), `email`, `passwordHash`, `createdAt`, `planTier`.
  - `invoiceindex-invoices`: Primary table partitioned by `USER#{userId}` with sort key `INVOICE#{invoiceId}`. Stores extracted line items, metadata, status (`UPLOADED`, `PROCESSING`, `PROCESSED`), and tokenized search terms.

---

## 5. Security Architecture

1. **Least Privilege IAM:** Execution roles for Lambda functions are strictly scoped to required S3 prefixes, DynamoDB tables, and Bedrock model IDs.
2. **No Long-Lived Public URLs:** Invoice files are never exposed publicly. Access is only granted via time-limited presigned URLs (15-minute expiration).
3. **Zero Secrets in Frontend:** No AWS credentials, Bedrock keys, or private tokens exist in client-side code.
4. **Encryption Everywhere:** TLS 1.3 in transit via CloudFront & API Gateway; AWS KMS encryption at rest across S3 and DynamoDB.
