## 1. Required Database Skills

The database developer must understand and apply:

- Relational database design, normalization, ER diagrams, and cardinality.
- MySQL DDL/DML, joins, constraints, indexes, transactions, and aggregation.
- Multi-tenant data modelling and tenant isolation.
- Dynamic form/question and response modelling.
- Historical data preservation and schema evolution.
- Spring Data JPA entity and relationship mapping.
- Flyway database migrations.
- Query optimization and `EXPLAIN`.
- Data validation, integrity, and concurrency.
- Database security, privacy, backup, and restore.
- Automated database integration testing.
- Database documentation and change communication.

Keep the initial architecture simple and relational. Do not introduce NoSQL, Kafka, microservices, sharding, or other infrastructure without a demonstrated requirement.

## 2. Understand the Product

Feedback Analyzer is a multi-tenant platform:

1. A business registers and creates its business profile.
2. An authorized user creates a feedback form.
3. The business configures its own questions/attributes.
4. The platform generates a QR code/public link.
5. A customer scans the QR code and submits feedback without creating an account.
6. The backend stores the submission and its answers.
7. Authorized users view feedback and analytics for a selected period.

Different businesses need different questions. A restaurant may ask about food quality and cleanliness; a hospital may ask about waiting time and staff behaviour.

**Critical design rule:** Never create fixed columns such as `food_quality`, `cleanliness`, or `staff_behaviour` in the main feedback table. Questions must be configurable and represented as data.

## 3. Core Database Principles

- Use relational modelling, primary keys, foreign keys, and appropriate constraints.
- Give every business-owned record a clear tenant ownership path.
- Enforce integrity in both backend validation and the database.
- Use suitable data types, nullability, defaults, and indexes.
- Preserve historical feedback when forms or questions change.
- Use versioned migrations for every schema change.
- Store timestamps using a documented timezone convention (prefer UTC instants).
- Keep MySQL as the source of truth. CSV/Excel is for import/export, not primary storage.
- Avoid storing dashboard calculations permanently unless measured performance needs justify it.
- Never expose sequential internal IDs as public QR access tokens.

## 4. Core Domain Entities

Use the approved Database Design Instructions as the final schema reference. The initial domain normally includes:

| Table | Responsibility |
|---|---|
| `business` | Business/tenant profile |
| `app_user` | User identity and authentication account |
| `business_user` | User-to-business membership and business-level role |
| `feedback_form` | A business's feedback form |
| `form_attribute` | Configurable questions/fields in a form |
| `qr_code` | QR/public-link metadata |
| `feedback_submission` | One customer's submitted feedback |
| `feedback_response` | An answer to one form attribute |

Expected relationships:

- A business has many forms.
- A business has users through `business_user`.
- A form has many attributes.
- A form receives many submissions.
- A submission has many responses.
- Each response refers to the attribute it answers.

Do not add tables merely because they might be useful someday. Check the current schema and repository before proposing changes.

## 5. Dynamic Forms and Responses

This is a core database responsibility.

### Form attributes

An attribute should support the metadata needed to render and validate a question, such as:

- Attribute ID and owning form ID.
- Stable key/code and display label.
- Attribute type: text, rating, number, date, single choice, multiple choice, etc.
- Required/optional status.
- Display order and active/inactive status.
- Validation configuration.
- Choice options or rating-scale configuration when applicable.
- Creation and update timestamps.

Do not assume every field is a rating. Do not assume all businesses use the same attributes.

### Responses

Each response must reference both its submission and the form attribute it answers.

Choose and document a representation that supports the approved attribute types. Options include typed value columns (text, numeric, date, boolean) or a carefully validated JSON value. Numeric ratings must remain queryable as numeric values; do not store every value as an untyped string.

A response must never refer to an attribute belonging to an unrelated form.

### Historical integrity

A business may edit its form after customers have submitted feedback. Old answers must remain understandable.

Use a deliberate strategy, such as form/attribute versioning or retaining old attributes as inactive. Preserve the question label/type/scale needed to interpret historical responses. Do not physically delete attributes referenced by existing responses.

## 6. Multi-Tenant Isolation

Business A must never read, update, delete, or export Business B's users, forms, QR codes, submissions, responses, or analytics.

Requirements:

1. Tenant-owned records must have an explicit, reliable ownership path.
2. Add `business_id` directly to frequently queried records where justified by the approved schema.
3. Validate ownership when creating or updating child records.
4. Scope every tenant query using the authenticated user's authorized business context.
5. Never trust a `business_id` supplied by the browser or public request.
6. Frontend filtering is not security.
7. Test cross-business read, update, delete, and export attempts.
8. Ensure joins and analytics cannot mix businesses.

If `business_id` is duplicated for query efficiency, document the reason and enforce consistency with the parent relationship. A submission must not point to a form owned by another business.

## 7. Keys, Constraints, Naming, and Data Types

### Keys and constraints

- Select one consistent primary-key strategy (for example, BIGINT identity or UUID) and use it consistently.
- Define foreign keys for genuine relationships.
- Decide `ON DELETE` behaviour carefully. Prefer restrictive deletion or soft deletion where history matters.
- Use `NOT NULL`, `UNIQUE`, suitable `CHECK` constraints, and foreign keys as appropriate.
- A public form token must be unique, random, and non-guessable.
- Enforce appropriate uniqueness for account identifiers and membership pairs.
- Enforce valid rating ranges and response-to-form relationships.

### Naming conventions

Use `snake_case` consistently. Use clear names such as `business_id`, `is_active`, `is_required`, `created_at`, `updated_at`, and `submitted_at`. Use one consistent primary-key naming convention.

### Data types

- IDs: consistent integer or UUID types.
- Names and labels: suitable `VARCHAR`.
- Long comments: `TEXT` or suitable text type.
- Ratings and quantities: numeric types, not text.
- Currency, if introduced: `DECIMAL`, not floating point.
- Date-only values: `DATE`.
- Timestamps: documented UTC convention.
- JSON: only for genuinely flexible structures, not as a replacement for important relational links.

Avoid arbitrary oversized columns and dates stored as strings.

## 8. Indexing and Query Optimization

Index based on real query patterns, not every column. Likely query patterns include:

- Find a user by normalized login identifier.
- Find forms belonging to a business.
- Find active attributes for a form in display order.
- Find submissions for a business/form in a date range.
- Find responses for a submission.
- Aggregate numeric ratings by attribute and date range.

Potential indexes to evaluate:

- Unique index on the selected login identifier.
- Membership indexes on `business_user(user_id, business_id)` and/or the unique membership pair.
- `feedback_form(business_id, status)`.
- `form_attribute(form_id, is_active, display_order)`.
- `feedback_submission(business_id, submitted_at)`.
- `feedback_submission(form_id, submitted_at)`.
- `feedback_response(submission_id)`.
- `feedback_response(form_attribute_id)`.

These are candidates, not mandatory blind additions. Check existing indexes and use actual `WHERE`, `JOIN`, and `ORDER BY` patterns to choose composite index order. Use `EXPLAIN` for important or slow queries. Avoid JPA N+1 queries, paginate large lists, and fetch only required data.

## 9. Transactions and Consistency

Saving one customer submission is one logical operation:

1. Insert the `feedback_submission`.
2. Insert all associated `feedback_response` rows.

These writes must happen in one transaction. If validation or persistence of a required response fails, roll back the entire submission. Do not leave partial submissions.

Use suitable transaction boundaries for form creation with attributes and form-version updates. Use Spring transaction support at the service/use-case boundary. Understand rollback, isolation, and concurrent updates. Consider optimistic locking (`@Version`) for concurrently edited records where appropriate.

## 10. Flyway Migration Management

Use Flyway for schema evolution.

Example naming:

- `V1__create_business_and_user_tables.sql`
- `V2__create_business_membership_tables.sql`
- `V3__create_feedback_forms_and_attributes.sql`
- `V4__create_submissions_and_responses.sql`

Rules:

1. Every schema change gets a versioned migration.
2. Never edit an already-applied migration in a shared/deployed environment; add a new migration.
3. Review SQL before applying it.
4. Test migrations against a clean database and, where practical, an existing prior version.
5. Do not use Hibernate schema auto-update as the production migration strategy.
6. Keep migration files in source control.
7. Plan data migration and recovery before dropping or renaming columns.
8. Never reset a database containing valuable feedback without explicit user approval and a backup.

## 11. Spring Data JPA / Hibernate Skills

- Map persistent domain entities deliberately using `@Entity`, `@Table`, `@Id`, and consistent ID generation.
- Map relationships with appropriate `@ManyToOne`, `@OneToMany`, and `@OneToOne`.
- Use explicit `@JoinColumn` where it improves clarity.
- Avoid unnecessary bidirectional relationships.
- Be careful with cascade and orphan-removal settings; historical submissions must not disappear when a form is edited or deactivated.
- Avoid Lombok `@Data` on JPA entities if generated `toString`, `equals`, or `hashCode` can traverse lazy relationships or recurse.
- Use DTOs for API requests/responses; do not expose entities directly.
- Avoid serializing lazy entity graphs from controllers.
- Use lazy relationships by default where appropriate, then fetch intentionally.
- Use pagination for feedback lists.
- Use projections/aggregate queries for analytics rather than loading all responses into Java memory.
- Put `@Transactional` at appropriate service boundaries.
- Keep JPA mappings consistent with Flyway-managed schema. Annotations do not replace migrations.

## 12. Validation and Data Quality

Validate at service/API level:

- Required values are present.
- Submitted answer type matches the attribute type.
- Ratings/numbers satisfy configured limits.
- Choice answers match configured options.
- Text length follows configured limits.
- Required attributes are answered.
- Public token resolves to an active form.
- Form accepts submissions at submission time.
- Every response attribute belongs to the resolved form.
- Submission and response counts follow product limits.

Also enforce appropriate database foreign keys, uniqueness, nullability, and numeric constraints. Never rely only on browser-side validation.

## 13. Privacy and Security

Feedback may contain personal information. Apply data minimization:

- Collect only details the business needs.
- Name, phone, email, and address must not be mandatory for every form by default.
- Never store passwords in plain text; authentication must use a secure password-hashing mechanism in the backend.
- Never log passwords, secrets, tokens, or unnecessary personal data.
- Restrict database credentials by environment and least privilege.
- Keep production credentials out of source control.
- Use parameterized queries/JPA binding; never concatenate untrusted input into SQL.
- Protect public endpoints with non-guessable tokens and coordinate with API-level rate limiting.
- Do not expose customer personal details through public QR endpoints.
- Define retention/deletion rules after product and applicable legal requirements are reviewed.
- Protect backups as carefully as the live database.

Do not claim legal compliance without a proper review.

## 14. Analytics-Oriented Storage

The database must support:

- Total submissions in a selected period.
- Average rating by attribute.
- Rating distribution.
- Submission trends over time.
- Strong-performing and underperforming attributes.
- Text feedback retrieval and basic summaries.

Rules:

1. Preserve raw answers accurately.
2. Store submission timestamps for date filtering.
3. Keep ratings numeric and tied to their correct attribute and scale.
4. Filter every query by authorized business and selected date range.
5. Do not compare incompatible rating scales without normalization.
6. Show sample size with averages and classifications.
7. Treat low sample sizes as limited evidence.
8. Do not call keyword frequency “sentiment analysis.”
9. Initially calculate metrics using indexed SQL queries. Add caches or summary tables only after measuring a real bottleneck.

## 15. CSV / Excel Import and Export

MySQL remains the primary data store.

- Validate headers, row formats, types, and required values before import.
- Return understandable row-level errors.
- Use transactions or a documented batch strategy.
- Define duplicate detection where required.
- Keep import/export scoped to the authorized business.
- Escape exported values safely, including spreadsheet-formula-like values.
- Do not use a shared spreadsheet as the live database.
- Preserve source/platform metadata for future external review imports.
- Do not scrape external platforms or assume API access is permitted without reviewing official API terms.

## 16. Required Database Tests

Use an isolated test database. Never run destructive tests against real user data.

Test at least:

### Schema and migrations
- A clean database can be built from all migrations.
- Migrations run in order.
- Foreign keys and unique constraints work.
- Invalid data is rejected.

### Relationships
- A business can have multiple forms.
- A form can have multiple attributes and submissions.
- A submission can have multiple responses.
- A response cannot refer to an attribute from another form.

### Tenant isolation
- Business A cannot read Business B's submissions.
- Business A cannot export Business B's data.
- Manipulated business/form IDs do not bypass authorization.
- Analytics do not mix tenant data.

### Submission and transaction
- Valid submission saves all responses.
- An invalid response rolls back the complete operation.
- Inactive/invalid public forms reject submissions.
- Required attributes are enforced.
- Repeated submissions follow the documented product rule.

### Historical data and performance
- Deactivating an attribute does not break old submissions.
- Editing a form does not change the meaning of past answers.
- Feedback lists are paginated.
- Date-range and analytics queries use appropriate indexes.
- Analytics do not load the entire dataset into application memory.

## 17. Backup and Recovery

Before deployment, document:

- What is backed up and how frequently.
- Backup retention and storage location.
- Who can access backups.
- Restore procedure and verification.
- How migrations are applied after restoration.

A backup is not proven until a restore has been tested. Never commit database backups to a public repository. Confirm the target database before running destructive restore commands.

## 18. Documentation Deliverables

Keep these artefacts updated:

1. ER diagram with entities, keys, and cardinalities.
2. Data dictionary with columns, types, nullability, keys, and purpose.
3. Migration history.
4. Important indexes and the queries they support.
5. Tenant-isolation explanation.
6. Historical form/attribute strategy.
7. Analytics query notes.
8. Backup and restore instructions.
9. Known limitations and future schema considerations.

## 19. Required Development Workflow

For every database task, follow this sequence:

### Step 1 — Understand
Read the relevant business rule and current database documentation. Identify the feature and affected records. Ask for clarification if a requirement is ambiguous; do not silently invent rules.

### Step 2 — Inspect
Inspect the repository, existing migrations, entities, repositories, and current schema. Check the Git branch and working tree. Do not overwrite or recreate existing files without inspection.

### Step 3 — Design
Explain the proposed tables/columns/relationships, tenant ownership, historical-data impact, constraints, and expected query patterns.

### Step 4 — Review
Check keys, foreign keys, data types, nullability, uniqueness, indexes, dynamic attributes, historical meaning, and cross-tenant safety. Avoid unnecessary duplication and complexity.

### Step 5 — Implement
Create a Flyway migration. Update corresponding JPA entities/repositories/services and validation. Keep changes incremental and focused.

### Step 6 — Test
Run migrations on a clean test database. Run relevant backend tests. Test valid/invalid data, tenant isolation, rollback, historical behaviour, and important query plans.

### Step 7 — Document and Report
Report:
- What changed.
- Tables, columns, and relationships affected.
- Migration files added.
- Backend components affected.
- Tests actually executed and their results.
- Assumptions, risks, and pending decisions.
- Any manual steps required from the project owner.

Never claim a test passed unless it was actually run and verified.

## 20. Rules for the AI Coding Agent

- Read all project instruction documents before changing the database.
- Treat business rules as requirements.
- Do not redesign the entire schema without explaining the reason and obtaining approval for major changes.
- Never delete tables, columns, or records merely to remove an error.
- Never reset a database without explicit approval and a clear data-loss warning.
- Do not put secrets or real customer data in source code, migrations, logs, or test fixtures.
- Do not use production data in local tests.
- Do not create fixed columns for business-specific questions.
- Do not allow public customers to query private submissions or analytics.
- Never trust client-supplied tenant IDs.
- Preserve attributes referenced by historical submissions.
- Do not use Excel as the live database.
- Do not add advanced infrastructure without a demonstrated need.
- Prefer maintainable SQL and JPA mappings the project owner can understand.
- Explain important design decisions in clear language.
- Work in small, reviewable phases and keep the application runnable.

## 21. Definition of Done

A database task is complete only when:

- It matches documented business rules.
- Tenant isolation is preserved and tested.
- Keys, constraints, and data types are correct.
- A versioned Flyway migration is committed.
- JPA mappings agree with the schema.
- Validation and transaction behaviour are implemented.
- Relevant tests pass.
- Historical feedback remains interpretable.
- Important queries are reasonably efficient for the current scale.
- Documentation is updated.
- The agent reports exactly what changed and what was tested.

---

## Final Instruction

Build Feedback Analyzer's database as a secure, maintainable, multi-tenant relational system. Prioritize data integrity, configurable feedback forms, historical accuracy, and tenant isolation before optimization or advanced infrastructure. Keep MySQL as the source of truth, and make every database decision traceable to a real product requirement.