# Feedback Analyzer — Backend Development Instructions

## 1. Project Overview

Build **Feedback Analyzer**, a multi-tenant SaaS application that allows businesses to collect customer feedback through configurable forms and QR codes, then view feedback and performance analytics.

A business owner should be able to:
1. Register and create a business account.
2. Configure feedback forms and custom questions.
3. Generate a QR code for a form.
4. Let customers scan the QR code and submit feedback without creating an account.
5. View, filter, analyze, and export feedback.
6. Identify strengths, underperforming areas, recurring complaints, and improvement opportunities.

The initial release should be a **modular monolith**, not microservices.

## 2. Required Technology Stack

- Java 25
- Spring Boot 4.x (use mutually compatible stable dependencies)
- Maven
- Spring Web
- Spring Data JPA / Hibernate
- Spring Security
- JWT-based authentication
- MySQL 8.x
- Jakarta Bean Validation
- Flyway database migrations
- ZXing for QR code generation
- Springdoc OpenAPI / Swagger
- JUnit 5 and Mockito
- DBeaver for database inspection
- Postman for API testing

Do not replace Java/Spring Boot or MySQL. Do not add Redis, Kafka, microservices, or other infrastructure unless a demonstrated requirement justifies it and the project owner approves it.

## 3. Existing Repository First

Before changing files:

1. Inspect the existing repository and current Git state.
2. Inspect `pom.xml`, application configuration, packages, entities, repositories, and existing migrations.
3. Identify what already works and what is incomplete.
4. Do not overwrite working code blindly.
5. Report the current state and propose the first implementation steps.
6. Preserve the existing package root where possible. The intended package root is `com.feedbackanalyzer.feedbackanalyzer`.

The working project has previously been located at:

`D:\\Projects\\Feedback Analyzer\\backend\\feedback-analyzer`

Do not assume this path is available in the agent's environment; inspect the current workspace.

## 4. Architecture and Package Structure

Use a layered architecture and keep responsibilities separate.

```text
com.feedbackanalyzer.feedbackanalyzer
├── config
├── controller
├── dto
│   ├── request
│   └── response
├── entity
├── enums
├── exception
├── mapper
├── repository
├── security
├── service
│   └── impl
├── analytics
└── util
```

Responsibilities:

- `controller`: HTTP request handling and response mapping only.
- `dto`: API request and response contracts.
- `entity`: JPA persistence models.
- `repository`: database access.
- `service`: business rules and orchestration.
- `security`: JWT processing, authentication, authorization, and tenant context.
- `mapper`: entity/DTO conversions.
- `analytics`: statistical and text-analysis logic.
- `config`: application configuration.
- `exception`: custom exceptions and centralized error handling.
- `util`: genuinely reusable helpers.

Do not put business logic in controllers. Do not expose JPA entities directly from APIs. Use constructor injection and clear Java naming conventions. Use Lombok only where it improves readability.

## 5. Roles and Access

### Platform administrator
- Manage business accounts.
- Activate or deactivate businesses.
- View platform-level operational information.
- Have cross-tenant access only through explicitly protected administrator operations.

### Business owner
- Manage their business profile.
- Configure forms and attributes.
- Generate and manage QR codes.
- View and export their business's feedback.
- View analytics.
- Manage staff access.

### Business staff
- Receive explicitly assigned permissions, such as viewing feedback or analytics.
- Must not gain owner or platform-administrator privileges.

### Customer
- Does not need an account.
- Opens a public form through its QR/public URL.
- Submits feedback.
- Receives a confirmation.
- Cannot access business management or analytics endpoints.

Never accept privileged roles directly from a public registration request. A business registration flow should create the business, create the owner user, and associate them transactionally.

## 6. Multi-Tenant Security

Use a shared MySQL database and shared schema with a `business_id` tenant key on business-owned data.

Critical rules:

- Derive the authenticated user's business membership from the authenticated principal/security context.
- Never trust a `businessId` supplied by the frontend as proof of authorization.
- Verify tenant ownership for every read, update, and delete operation involving business-owned records.
- Ensure repository queries are tenant-scoped where appropriate.
- Public form access must resolve the form using a sufficiently random public token.
- Public submissions must be associated with the business and form resolved by that token.
- Platform administrator access must use separate, explicit authorization rules.
- Add integration tests proving that one business cannot access another business's records.

A UUID or similarly non-guessable public identifier is preferred for public form links. Do not expose sequential database IDs in public URLs.

## 7. Authentication and Security

Implement:

- Business owner registration.
- Login.
- BCrypt password hashing.
- JWT access-token creation and validation.
- Role-based endpoint authorization.
- Account-status checks.
- Consistent unauthorized and forbidden responses.
- A documented token expiry and refresh/logout strategy.

Security requirements:

- Never store plaintext passwords.
- Never return password hashes or security-sensitive fields.
- Validate all incoming request data on the server.
- Prevent mass assignment by using request DTOs.
- Configure CORS for approved frontend origins.
- Keep secrets and database credentials in environment variables.
- Do not commit secrets to Git.
- Apply reasonable rate limits and request-size limits to public submission endpoints.
- Avoid exposing stack traces, SQL messages, or internal exception details to clients.
- Treat customer feedback as untrusted user-generated content.

## 8. Core Backend Features and APIs

Use `/api` as the API prefix. The following routes are proposed contracts; refine naming consistently if the existing project already has a convention.

### 8.1 Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

Registration must create the business, owner user, and membership in one transaction. Logout/token invalidation must match the chosen JWT strategy; do not claim that deleting a client-side token invalidates a copied token.

### 8.2 Business management

```http
GET    /api/business/profile
PUT    /api/business/profile
GET    /api/business/users
POST   /api/business/users
PUT    /api/business/users/{userId}
DELETE /api/business/users/{userId}
```

Only authorized members of the relevant business may use these endpoints. Staff permissions must be enforced server-side.

### 8.3 Feedback form management

```http
POST   /api/forms
GET    /api/forms
GET    /api/forms/{formId}
PUT    /api/forms/{formId}
DELETE /api/forms/{formId}
```

A business may eventually have multiple forms. Each form belongs to one business.

### 8.4 Dynamic attribute management

```http
POST   /api/forms/{formId}/attributes
GET    /api/forms/{formId}/attributes
PUT    /api/forms/{formId}/attributes/{attributeId}
DELETE /api/forms/{formId}/attributes/{attributeId}
PATCH  /api/forms/{formId}/attributes/reorder
```

Support these initial attribute types:

- `TEXT`
- `TEXTAREA`
- `NUMBER`
- `EMAIL`
- `PHONE`
- `SINGLE_CHOICE`
- `MULTIPLE_CHOICE`
- `RATING`
- `DATE`
- `YES_NO`

Each attribute should support a label, stable key, type, required flag, display order, active status, and optional choices/configuration.

Examples of configurable questions:

- Restaurant: food quality, service quality, cleanliness, overall experience.
- Hospital: consultation, waiting time, staff behaviour, cleanliness.
- College: teaching quality, infrastructure, faculty support.

Do not hardcode business-specific questions in Java classes or fixed database columns. Validate attribute configuration according to its type. Enforce unique keys within a form.

### 8.5 Public feedback form and submission

```http
GET  /api/public/forms/{publicToken}
POST /api/public/forms/{publicToken}/submissions
```

Public form retrieval should return only what the customer needs:

- Business display name.
- Form title and description.
- Active questions.
- Input types.
- Required flags.
- Choices and rating constraints.

Submission processing must:

1. Resolve the form by public token.
2. Confirm that the form is active and accepting submissions.
3. Load the active attribute definitions.
4. Validate submitted attributes against the form.
5. Reject unknown, inactive, or duplicate attribute responses.
6. Check required fields.
7. Validate each response according to the attribute type and configured constraints.
8. Create the submission and its responses transactionally.
9. Return a public submission reference and confirmation.

Do not rely on frontend validation. Consider idempotency protection to reduce accidental duplicate submissions.

### 8.6 QR code management

Use ZXing to generate QR codes containing the public form URL.

```http
POST   /api/forms/{formId}/qr
GET    /api/forms/{formId}/qr
GET    /api/qr/{qrId}
DELETE /api/qr/{qrId}
```

Requirements:

- Verify form ownership before generating or managing a QR code.
- Store QR metadata and a storage reference.
- Keep file storage behind an abstraction so local storage can later be replaced with cloud object storage.
- Do not encode internal database IDs or secrets in the QR payload.
- Support deactivation or regeneration without breaking historical submissions.

### 8.7 Feedback retrieval and export

```http
GET /api/feedback
GET /api/feedback/{submissionId}
GET /api/feedback/form/{formId}
GET /api/feedback/export
```

Support pagination, sorting, and filters such as date range, form, rating, and source. Apply tenant filtering before returning results. Use database pagination rather than loading all feedback into memory.

Provide CSV export initially. Excel export can be added later. MySQL remains the source of truth; CSV and Excel are import/export formats, not the primary database.

## 9. Analytics Engine

Implement basic, explainable analytics before integrating external AI services.

### Rating analytics
- Total submissions.
- Overall average rating.
- Average rating per attribute.
- Rating distribution.
- Highest- and lowest-rated attributes.
- Positive, neutral, and negative proportions where applicable.

### Performance classification
Provide initial configurable thresholds for rating attributes. For a five-point scale, an example is:

- 4.0–5.0: Performing Well.
- 3.0–3.9: Needs Improvement.
- Below 3.0: Underperforming.

These are starting defaults, not universal definitions. Respect each attribute's configured rating scale and document how scores are calculated. Do not classify non-rating fields as ratings.

### Time-based analytics
Support:
- Today.
- Last 7 days.
- Last 30 days.
- Last 3 months.
- Custom date range.

Calculate submission volume, rating trends, attribute performance changes, and period comparisons. Define timezone handling consistently.

### Text insights
Initially support transparent keyword frequency and simple rule-based grouping of text responses. Do not claim that keyword counts are sentiment analysis. Keep the implementation replaceable so NLP/AI capabilities can be added later.

Proposed endpoints:

```http
GET /api/analytics/overview
GET /api/analytics/ratings
GET /api/analytics/attributes
GET /api/analytics/trends
GET /api/analytics/text-insights
GET /api/analytics/comparison
```

All analytics must be scoped to the authenticated business and support relevant date filters.

## 10. API Response and Error Standards

Use a consistent success response, for example:

```json
{
  "success": true,
  "message": "Feedback submitted successfully",
  "data": {
    "submissionReference": "FB-2026-001"
  }
}
```

Use a consistent error response, for example:

```json
{
  "success": false,
  "message": "Invalid feedback submission",
  "errors": [
    {
      "field": "rating",
      "message": "Rating is outside the permitted range"
    }
  ]
}
```

Use appropriate HTTP status codes. Implement centralized exception handling with `@RestControllerAdvice`. Do not expose internal exception details.

Document endpoints using OpenAPI/Swagger.

## 11. Development Phases

Implement incrementally. Do not generate the entire application in one operation.

### Phase 1 — Project setup
- Inspect the repository.
- Verify Java, Maven, and Spring Boot configuration.
- Configure MySQL connectivity.
- Configure JPA and Flyway.
- Establish package structure.
- Add global exception handling.
- Verify application startup and a database connection.

**Exit criteria:** Application starts and connects to MySQL; initial migration succeeds.

### Phase 2 — Authentication and business management
- Implement user, business, and membership models.
- Implement registration and login.
- Configure BCrypt and JWT.
- Implement roles and authorization.
- Test business isolation.

**Exit criteria:** A business owner can register and log in; protected endpoints enforce roles and tenant boundaries.

### Phase 3 — Dynamic forms
- Implement forms and attributes.
- Implement CRUD and ordering.
- Validate attribute types and options.
- Preserve historical form configuration.

**Exit criteria:** A business can create a form with custom questions and retrieve its public configuration.

### Phase 4 — QR codes
- Integrate ZXing.
- Generate public URLs and QR images.
- Store metadata.
- Implement retrieval and deactivation.

**Exit criteria:** An authorized owner can generate and retrieve a working QR code for their form.

### Phase 5 — Customer submissions
- Implement public form retrieval.
- Implement server-side dynamic validation.
- Save submissions and responses transactionally.
- Add abuse controls and confirmation.

**Exit criteria:** A customer can submit feedback without an account and the correct business can retrieve it.

### Phase 6 — Feedback management
- Implement paginated retrieval and filters.
- Implement CSV export.

**Exit criteria:** A business can retrieve and export only its own feedback.

### Phase 7 — Analytics
- Implement rating calculations.
- Implement performance classification.
- Implement date-based trends and comparisons.
- Implement basic keyword-frequency insights.

**Exit criteria:** Analytics results are correct for known test datasets and remain tenant-isolated.

### Phase 8 — Hardening and integration
- Complete integration tests.
- Review security and tenant isolation.
- Optimize queries and indexes.
- Complete Swagger documentation.
- Prepare deployment configuration and operational logging.

**Exit criteria:** All core workflows pass automated tests and can be integrated with the frontend.

## 12. Testing Requirements

Use JUnit 5 and Mockito for unit tests and integration tests for persistence and security.

At minimum, test:

**Authentication**
- Successful registration and login.
- Duplicate email rejection.
- Invalid password rejection.
- Unauthorized access.
- Role restrictions.

**Tenant isolation**
- Business A cannot view or modify Business B's forms.
- Business A cannot retrieve Business B's feedback.
- Staff cannot perform owner-only operations.
- Public form tokens resolve only the intended active form.

**Forms**
- Create, update, deactivate, and retrieve forms.
- Add supported attribute types.
- Reject invalid options and duplicate keys.
- Reorder attributes.
- Preserve historical response meaning after form changes.

**Submissions**
- Valid submission.
- Missing required field.
- Invalid rating or choice.
- Unknown or inactive attribute.
- Inactive form.
- Duplicate submission protection.
- Transaction rollback on persistence failure.

**QR and analytics**
- QR generation and access control.
- Correct averages and distributions.
- Correct date filtering.
- Empty dataset handling.
- Period comparison.
- Tenant isolation.

Use MySQL-compatible integration tests for database-specific behavior; do not rely exclusively on an in-memory database.

## 13. Agent Working Rules

1. Work phase by phase and wait for review at each phase boundary.
2. Before editing, inspect the current implementation and explain the proposed changes.
3. Explain important classes, relationships, API contracts, and decisions in beginner-friendly terms.
4. Do not make unapproved framework, database, or architecture changes.
5. Do not delete or recreate existing data to make migrations pass.
6. Use Flyway for schema changes and keep migrations versioned.
7. Compile and run relevant tests after each feature.
8. Test APIs with Postman and inspect persisted records with DBeaver.
9. Keep README, API documentation, database documentation, and progress notes updated.
10. Do not mark a feature complete unless it builds and its relevant tests pass.

## 14. First Instruction to the Agent

**Start with Phase 1 only.** Inspect the existing repository, report its current structure and configuration, identify missing or incorrect pieces, and propose the smallest safe set of changes. Do not modify files until the inspection and plan are presented. After approval, implement Phase 1, run the application and tests, and report the exact files changed and verification results.
