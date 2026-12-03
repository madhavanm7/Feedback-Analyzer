# Feedback Analyzer — Database Design and Implementation Instructions

## 1. Database Objective

Design the MySQL database for **Feedback Analyzer**, a multi-tenant SaaS platform where different businesses configure their own customer feedback forms, generate QR codes, collect customer submissions, and view analytics.

The database must support businesses with different questions and attributes without requiring a schema change whenever a business adds a new question.

Use **MySQL 8.x** as the primary persistent store. Use DBeaver for database inspection and Flyway for version-controlled schema migrations.

**Important:** MySQL is the source of truth. CSV and Excel files are import/export formats only. Do not use one Excel file per business as the primary storage system.

## 2. Core Database Design Principles

1. Use a shared database and shared schema for the initial multi-tenant architecture.
2. Associate every business-owned record with its owning business, directly or through a verifiable parent relationship.
3. Enforce tenant isolation in backend queries and services; database relationships alone do not authorize access.
4. Use primary keys, foreign keys, unique constraints, check constraints where supported, and indexes.
5. Normalize core relational data.
6. Use transactions for operations that create a submission and multiple responses.
7. Preserve historical feedback when forms or questions are edited.
8. Avoid destructive cascading deletes of submitted feedback.
9. Use UTC for stored timestamps and document how the application converts them for display.
10. Use Flyway migrations; do not rely on Hibernate `ddl-auto=update` in production.

## 3. Proposed Entity Relationship Overview

```text
BUSINESS
   |
   |----< BUSINESS_USER >---- USER
   |
   |----< FEEDBACK_FORM
              |
              |----< FORM_ATTRIBUTE
              |
              |----< QR_CODE
              |
              |----< FEEDBACK_SUBMISSION
                          |
                          |----< FEEDBACK_RESPONSE >---- FORM_ATTRIBUTE
```

Interpretation:

- One business can have multiple users.
- One user may be associated with one or more businesses through `BUSINESS_USER`, if the product later allows this.
- One business can have multiple feedback forms.
- One form has multiple configurable attributes.
- One form can have multiple QR codes over time.
- One form receives multiple submissions.
- One submission contains multiple responses.
- Each response refers to the attribute/question it answers.

## 4. Tables and Suggested Columns

The following is the initial logical schema. Review data types, naming, nullability, and constraints before creating migrations. Use consistent naming throughout the implementation.

### 4.1 `business`

Stores organization details.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `business_id` | BIGINT | Primary key, generated |
| `business_name` | VARCHAR(150) | Required |
| `business_type` | VARCHAR(80) | Optional category |
| `email` | VARCHAR(254) | Required; define uniqueness policy |
| `phone` | VARCHAR(30) | Optional |
| `address` | TEXT | Optional |
| `description` | TEXT | Optional |
| `status` | VARCHAR(20) | Required; e.g. ACTIVE, SUSPENDED |
| `created_at` | DATETIME(6) | Required |
| `updated_at` | DATETIME(6) | Required |

Do not assume that business email must be globally unique unless the product requirement confirms it. The login user's email should have its own uniqueness rule.

### 4.2 `app_user`

Stores people who can authenticate to the platform.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `user_id` | BIGINT | Primary key, generated |
| `full_name` | VARCHAR(150) | Required |
| `email` | VARCHAR(254) | Required, unique |
| `password_hash` | VARCHAR(255) | Required; BCrypt hash only |
| `phone` | VARCHAR(30) | Optional |
| `account_status` | VARCHAR(20) | Required |
| `created_at` | DATETIME(6) | Required |
| `updated_at` | DATETIME(6) | Required |

Never store plaintext passwords. Avoid naming the column simply `password` if that could obscure the fact that it contains a hash.

### 4.3 `business_user`

Maps users to businesses and defines their membership role.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `business_user_id` | BIGINT | Primary key |
| `business_id` | BIGINT | FK to `business` |
| `user_id` | BIGINT | FK to `app_user` |
| `role` | VARCHAR(30) | OWNER or STAFF initially |
| `created_at` | DATETIME(6) | Required |

Constraints:
- Unique (`business_id`, `user_id`).
- Index `business_id` and `user_id`.
- Add appropriate foreign keys.
- Ensure the application maintains the rule that a business has a valid owner.
- Do not allow public registration to assign platform-admin privileges.

If staff permissions become granular, introduce a separate permission model rather than adding many unrelated boolean columns.

### 4.4 `feedback_form`

Stores a business's form configuration.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `form_id` | BIGINT | Primary key |
| `business_id` | BIGINT | FK to `business` |
| `form_name` | VARCHAR(150) | Required |
| `form_description` | TEXT | Optional |
| `public_token` | VARCHAR(100) | Required, unique, cryptographically random |
| `status` | VARCHAR(20) | DRAFT, ACTIVE, INACTIVE |
| `created_at` | DATETIME(6) | Required |
| `updated_at` | DATETIME(6) | Required |

Indexes:
- `business_id`
- Unique `public_token`
- (`business_id`, `status`)

Use a non-guessable public token for the customer-facing URL. Do not use the sequential `form_id` as the public token.

### 4.5 `form_attribute`

Stores each configurable question or field in a form.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `attribute_id` | BIGINT | Primary key |
| `form_id` | BIGINT | FK to `feedback_form` |
| `attribute_key` | VARCHAR(100) | Stable machine-readable key |
| `attribute_label` | VARCHAR(200) | Customer-facing question/label |
| `attribute_type` | VARCHAR(30) | TEXT, RATING, etc. |
| `is_required` | BOOLEAN | Required flag |
| `display_order` | INT | Controls presentation order |
| `options_json` | JSON | Optional choices/configuration |
| `validation_json` | JSON | Optional type-specific constraints |
| `is_active` | BOOLEAN | Whether new submissions may answer it |
| `created_at` | DATETIME(6) | Required |
| `updated_at` | DATETIME(6) | Required |

Supported initial types:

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

Examples of `options_json`:

For a single-choice question:

```json
{
  "options": ["Excellent", "Good", "Average", "Poor"]
}
```

For a rating question:

```json
{
  "min": 1,
  "max": 5,
  "step": 1
}
```

For a number question, `validation_json` may define minimum and maximum values. Validate JSON shape and semantics in the backend; a JSON column does not replace application validation.

Constraints and indexes:
- Unique (`form_id`, `attribute_key`).
- Index (`form_id`, `is_active`, `display_order`).
- Foreign key to `feedback_form`.

### 4.6 `qr_code`

Stores QR code metadata.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `qr_id` | BIGINT | Primary key |
| `form_id` | BIGINT | FK to `feedback_form` |
| `qr_name` | VARCHAR(120) | Optional display name |
| `storage_key` | VARCHAR(500) | File/object storage reference |
| `public_url` | VARCHAR(1000) | URL encoded in the QR code |
| `status` | VARCHAR(20) | ACTIVE or INACTIVE |
| `created_at` | DATETIME(6) | Required |
| `updated_at` | DATETIME(6) | Required |

Store the image in file/object storage and keep its storage reference in the database. Do not store large binary image data in the relational database for the initial implementation unless there is a specific reason.

A form may have multiple QR codes, for example one for each counter or branch location. If QR-specific analytics are needed later, add a safe source identifier to submissions.

### 4.7 `feedback_submission`

Stores one customer's completed form submission.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `submission_id` | BIGINT | Primary key |
| `form_id` | BIGINT | FK to `feedback_form` |
| `business_id` | BIGINT | FK to `business`; useful for tenant-scoped queries |
| `submission_reference` | VARCHAR(80) | Required, unique public-facing reference |
| `submitted_at` | DATETIME(6) | Required |
| `submission_source` | VARCHAR(30) | e.g. QR, WEB, IMPORT |
| `status` | VARCHAR(20) | e.g. SUBMITTED, FLAGGED |
| `created_at` | DATETIME(6) | Required |

The `business_id` duplicates ownership information available through the form relationship, but can make tenant-scoped queries and indexing more efficient. If retained, enforce consistency in the application and, where practical, with database constraints or a schema design that prevents mismatched form/business pairs.

Indexes:
- (`business_id`, `submitted_at`)
- (`form_id`, `submitted_at`)
- Unique `submission_reference`

Do not store every question's answer as a separate column in this table.

### 4.8 `feedback_response`

Stores an answer to one configured form attribute.

| Column | Suggested type | Rules / purpose |
|---|---|---|
| `response_id` | BIGINT | Primary key |
| `submission_id` | BIGINT | FK to `feedback_submission` |
| `attribute_id` | BIGINT | FK to `form_attribute` |
| `response_value` | JSON or TEXT | Stores the submitted value |
| `created_at` | DATETIME(6) | Required |

Recommended approach:
- Use a JSON column if the implementation needs to represent strings, numbers, dates, booleans, and arrays consistently.
- Alternatively, use a TEXT column with a documented serialization format. Do not mix formats unpredictably.
- For `MULTIPLE_CHOICE`, store a JSON array of selected options.
- Validate the value against the attribute's type and configuration before insertion.

Constraints:
- Unique (`submission_id`, `attribute_id`) to prevent duplicate answers to one attribute in one submission.
- Index `submission_id`.
- Index `attribute_id`.
- Add foreign keys.

For analytics, consider extracting commonly aggregated rating values into query-friendly structures or using carefully designed SQL expressions. Do not prematurely duplicate every response into extra columns.

## 5. Historical Form Configuration

Historical feedback must remain interpretable even when a business edits or removes a question.

Do not physically delete an attribute that has already been answered.

For the initial version:
- Deactivate attributes instead of deleting them when they have historical responses.
- Keep the original attribute label and type available for historical interpretation.
- Prevent inactive attributes from appearing in newly rendered public forms.
- Ensure historical response views can still display the question label that applied when the response was submitted.

A stronger versioned design may introduce:
- `form_version`
- `form_attribute_version`
- A version reference on each submission

Choose one strategy and implement it consistently. Do not silently change the meaning of historical responses when an attribute label or type is edited.

## 6. Relationships and Delete Behaviour

Recommended relationship behaviour:

- Business → business users: restrict or carefully manage deletion.
- Business → forms: deactivate/archive rather than cascade-delete submitted history.
- Form → attributes: deactivate historical attributes.
- Form → submissions: preserve submissions.
- Submission → responses: a submission and its responses may be deleted together only under an explicit retention/deletion policy.
- Attribute → responses: preserve attributes referenced by historical responses.

Avoid broad `ON DELETE CASCADE` rules that could erase customer feedback accidentally. Define an explicit business/account deletion and data-retention policy before implementing destructive operations.

## 7. Tenant Isolation and Database Querying

The database schema supports tenant isolation, but the backend must enforce it.

For every business-facing operation:
- Resolve the current user's business membership from the authenticated context.
- Scope queries by the resolved `business_id`.
- Verify that a form, QR code, submission, or attribute belongs to that business before modifying it.
- Never treat an ID received from the frontend as authorization.

For example, a feedback query should be conceptually scoped as:

```sql
SELECT *
FROM feedback_submission
WHERE business_id = :authenticatedBusinessId
ORDER BY submitted_at DESC;
```

Do not fetch a record by its ID first and assume it is safe to return.

Public customer submission is the exception to authenticated business context: resolve the active form using its public token, then derive the business from that form.

## 8. Indexing Strategy

Create indexes based on actual query patterns. Initial candidates:

| Table | Index |
|---|---|
| `app_user` | Unique `email` |
| `business_user` | (`business_id`, `user_id`) unique; separate lookup indexes as needed |
| `feedback_form` | `business_id`, unique `public_token`, (`business_id`, `status`) |
| `form_attribute` | (`form_id`, `is_active`, `display_order`), unique (`form_id`, `attribute_key`) |
| `qr_code` | `form_id`, `status` |
| `feedback_submission` | (`business_id`, `submitted_at`), (`form_id`, `submitted_at`), unique `submission_reference` |
| `feedback_response` | `submission_id`, `attribute_id`, unique (`submission_id`, `attribute_id`) |

Do not add indexes indiscriminately. Indexes improve reads but increase storage and write costs. Review query plans for analytics and reporting queries as data grows.

## 9. Transaction Boundaries

Use database transactions for operations that must succeed or fail as a unit.

Examples:
- Business registration: create business, user, and owner membership.
- Feedback submission: create submission and all response rows.
- Form configuration updates: update form/attributes consistently.
- QR metadata creation: ensure metadata is not committed if required QR generation/storage fails.

If a QR image is stored outside MySQL, account for the fact that filesystem/object storage and database transactions are not one atomic transaction. Implement cleanup or retry handling for partial failures.

## 10. Flyway Migration Plan

Use ordered, immutable migration files, for example:

```text
src/main/resources/db/migration/
├── V1__create_business_and_user_tables.sql
├── V2__create_business_user_table.sql
├── V3__create_feedback_form_tables.sql
├── V4__create_qr_code_table.sql
├── V5__create_feedback_submission_tables.sql
└── V6__add_indexes_and_constraints.sql
```

Adjust migration boundaries to suit the existing repository.

Rules:
- Never edit an already-applied migration in a shared or persistent environment.
- Create a new migration to modify an existing schema.
- Test migrations against a clean database.
- Test upgrades against a database containing representative existing data.
- Do not use Hibernate schema auto-update as a substitute for migrations in production.
- Back up data before risky schema changes.

## 11. Database Configuration

Use environment variables for credentials. Example placeholders:

```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false

spring.flyway.enabled=true
```

The actual JDBC URL should specify the correct database, timezone, and connection settings for the environment. Do not commit real passwords or secrets.

Use a local development database such as `feedback_analyzer`. Create the database/user through a documented local setup process.

## 12. Data Integrity and Validation

Implement validation at both the application and database levels where appropriate.

Examples:
- Required columns use `NOT NULL`.
- User email is unique.
- Public form token is unique.
- Attribute key is unique within a form.
- A submission cannot contain duplicate responses for one attribute.
- Foreign keys prevent orphan records.
- Rating values must fall within the configured minimum and maximum.
- Choice responses must match configured options.
- Required attributes must be present in a submission.

Database constraints are a safety net; dynamic business rules must also be validated in the service layer.

## 13. Sample Data and Verification

Create development-only seed data or SQL scripts for at least:

- One restaurant business.
- One hospital or educational business.
- One owner user per business.
- One active form per business.
- Different attributes for each form.
- A few submissions and responses.

Use fake data only. Never include real customer personal information in seed scripts.

Verify in DBeaver:
1. Tables and columns exist as expected.
2. Primary and foreign keys are correct.
3. Unique constraints work.
4. A business can have multiple forms.
5. A form can have multiple attributes.
6. A submission can have multiple responses.
7. Historical responses remain understandable after an attribute is deactivated.
8. Tenant-scoped queries return only the intended business's records.

## 14. Database Testing Requirements

Test at least:

- Duplicate user email is rejected.
- Duplicate public token is rejected.
- Duplicate attribute key within a form is rejected.
- Duplicate response for one submission/attribute is rejected.
- Foreign keys prevent orphaned records.
- A submission and all its responses roll back together on failure.
- Business/form ownership remains consistent.
- Date filters use the intended timezone boundaries.
- Queries use expected indexes for common access patterns.

Use MySQL-compatible integration tests for MySQL-specific JSON, constraints, and query behaviour.

## 15. Future Extensions — Do Not Build Prematurely

Keep the schema extensible for:

- Subscription plans and billing.
- Payment transactions.
- Audit logs.
- Fine-grained staff permissions.
- Notifications.
- Branch/location management.
- Multiple QR codes per branch.
- Import jobs and import history.
- Report snapshots.
- AI/NLP analysis results.

Do not add these tables in the initial release unless a core workflow requires them.

## 16. Required Database Deliverables

The agent must produce:

1. An ER diagram or Mermaid ER diagram.
2. Flyway SQL migration files.
3. JPA entity relationship mapping.
4. A data dictionary describing tables and columns.
5. Index and constraint documentation.
6. Development seed data using fictional records.
7. A README section explaining database setup.
8. Integration tests for persistence and data integrity.

## 17. First Instruction to the Agent

**Do not create or modify the database immediately.**

First inspect the existing backend repository, existing entity classes, application configuration, and Flyway migrations. Compare the current implementation with this database design. Report:

- Existing tables/entities.
- Missing tables/entities.
- Incorrect or incomplete relationships.
- Potential data-loss risks.
- Required migrations in execution order.
- Any design decisions that need approval.

After review, implement the schema incrementally using Flyway. Do not drop tables or existing data without explicit approval.
