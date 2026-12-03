# Feedback Analyzer — Business Rules and Domain Logic

## 1. Purpose of This Document

This document defines the product rules and domain behaviour for **Feedback Analyzer**.

It is intended to be provided to an AI coding agent as the business-rule reference while developing the backend, database, and later the frontend.

The agent must treat these rules as the source of truth for product behaviour. Technical implementation details may be proposed by the agent, but the agent must not silently change the business meaning of a rule.

If a requirement is ambiguous or a proposed implementation would change customer/business behaviour, the agent must explain the issue and request clarification before implementing it.

---

## 2. Product Concept

Feedback Analyzer is a multi-tenant SaaS platform that businesses can rent to collect and analyze customer feedback.

The central workflow is:

1. A business registers on Feedback Analyzer.
2. The business configures its own feedback form.
3. The platform generates a QR code linked to that form.
4. The business displays the QR code at its premises or shares its public link.
5. A customer scans the QR code and submits feedback without creating a Feedback Analyzer account.
6. Feedback Analyzer stores the submission under the correct business and form.
7. The business views feedback and analytics for a selected period.
8. The platform highlights areas performing well, areas needing improvement, and areas underperforming.

The product is not merely a feedback collection form. Its main value is converting collected feedback into understandable business insights and helping organizations identify where action is required.

---

## 3. Main Actors

### 3.1 Platform Administrator

The platform administrator manages the SaaS platform itself.

Permitted responsibilities:
- View and manage registered business accounts.
- Activate, suspend, or deactivate business accounts.
- Monitor platform-level usage.
- Manage subscription plans when billing is introduced.
- Handle platform-level support and administration.

The platform administrator is different from a business owner.

### 3.2 Business Owner

The business owner is the customer who rents/uses Feedback Analyzer for their organization.

The owner can:
- Register and log in.
- Create and update the business profile.
- Configure feedback forms.
- Add, edit, reorder, activate, and deactivate questions.
- Generate and manage QR codes.
- View customer submissions belonging to their business.
- Filter feedback by date and supported criteria.
- View analytics and reports.
- Export feedback data.
- Add staff users if staff access is implemented.

A business owner must never access another business's private information.

### 3.3 Business Staff

Staff members are optional users invited or created by a business owner.

Their access must be limited to permissions assigned by the owner. For example:
- View feedback.
- View analytics.
- Export reports, if permitted.

Staff must not automatically receive owner privileges.

### 3.4 Customer

A customer is the person giving feedback to a business.

Customer rules:
- A customer does not need to register with Feedback Analyzer.
- A customer does not need to log in.
- A customer accesses the form through a QR code or public form link.
- A customer sees only the public form intended for that business.
- A customer can submit the fields requested by that form.
- A customer receives a submission confirmation.
- A customer cannot view other customers' submissions or business analytics.

Do not force customer account creation in the initial product workflow.

---

## 4. Multi-Business and Data Ownership Rules

Feedback Analyzer serves multiple independent businesses.

Examples:
- A restaurant uses Feedback Analyzer to collect food and service feedback.
- A hospital uses it to collect feedback about consultation, waiting time, and staff behaviour.
- A college uses it to collect feedback about teaching and infrastructure.

Rules:
1. Every business has its own profile and business workspace.
2. Every feedback form belongs to exactly one business.
3. Every form attribute belongs to exactly one form.
4. Every QR code belongs to a form.
5. Every feedback submission belongs to the form through which it was submitted and to that form's business.
6. Every response belongs to one submission and one attribute of that submission's form.
7. Business users may access only records belonging to businesses in which they have authorized membership.
8. A business must not see another business's forms, customers, responses, QR metadata, or analytics.
9. The backend must derive the active business context from authenticated membership, not blindly trust a business ID sent by the frontend.
10. Public submission must derive the business from the public form token, not from a business ID supplied by the customer.

If a user belongs to more than one business in a future version, the user must explicitly select an authorized business context. This must not allow arbitrary tenant switching.

---

## 5. Business Registration and Account Rules

1. A person can register a business account using the supported registration flow.
2. Successful registration creates the business record, user record, and owner membership as one logical operation.
3. The registering user becomes the owner of that business.
4. Email addresses used for platform login must follow the platform's uniqueness policy.
5. Passwords must be securely hashed; plaintext passwords must never be stored.
6. A public registration request must not allow the user to choose the platform-administrator role.
7. Suspended or inactive business accounts must not be able to use protected business features.
8. Account deletion or closure must follow a deliberate retention policy; it must not accidentally erase historical feedback.
9. Business profile details and login credentials are separate concepts. Updating a business contact email must not silently change a user's login email unless explicitly designed to do so.

---

## 6. Configurable Feedback Form Rules

This is a core product capability.

### 6.1 Every business controls its own questions

There must not be one fixed set of questions for all businesses.

Examples:

**Restaurant**
- Customer name (optional or required as configured).
- Food quality.
- Service quality.
- Cleanliness.
- Overall experience.
- Suggestions.

**Hospital**
- Patient name (optional or required as configured).
- Consultation experience.
- Waiting time.
- Staff behaviour.
- Cleanliness.
- Suggestions.

**Educational institution**
- Student name (optional or required as configured).
- Teaching quality.
- Faculty support.
- Infrastructure.
- Learning experience.
- Suggestions.

These are examples only. Do not automatically add every example question to every new business.

### 6.2 Attribute configuration

For each question, an authorized business user can configure:
- Display label/question.
- Stable internal key.
- Input type.
- Required or optional.
- Display order.
- Available choices, where applicable.
- Validation rules, where applicable.
- Active or inactive status.

Initial supported input types:
- Text.
- Multiline text.
- Number.
- Email.
- Phone.
- Single choice.
- Multiple choice.
- Rating.
- Date.
- Yes/No.

The frontend must render the correct input based on the form configuration returned by the backend.

### 6.3 Attribute validation

The backend must validate each response using the attribute's configured type and constraints.

Examples:
- A rating must be within its configured minimum and maximum.
- A single-choice answer must match one configured option.
- Every multiple-choice selection must be in the configured option list.
- A required attribute must have a valid answer.
- An inactive attribute cannot receive a new response.
- An unknown attribute cannot be submitted.
- Duplicate answers for the same attribute in one submission must be rejected.

Do not trust browser-side validation alone.

### 6.4 Optional customer identity fields

Customer name, phone, email, and address may be configured as form attributes.

Rules:
- These fields are not universally mandatory.
- A business decides whether to include them and whether they are required.
- Do not collect personal information unless the business has configured a legitimate need for it.
- Do not assume every feedback submission must identify the customer.
- Protect personal information and restrict its access to authorized business users.
- Avoid placing personal information in public URLs, QR payloads, application logs, or analytics labels.

---

## 7. Form Changes and Historical Feedback

Businesses may need to change their questions over time.

Rules:
1. A business may add new questions to an active form.
2. A business may update labels and configuration for future submissions.
3. A business may reorder questions.
4. A business may deactivate questions.
5. Deactivating a question must prevent it from appearing on new public forms.
6. Existing submissions and responses must remain available.
7. Historical reports must not silently reinterpret an old answer using a new question meaning.
8. A question that has historical responses should normally be deactivated/archived rather than physically deleted.
9. If a question's meaning or type changes materially, use a versioning strategy so historical submissions retain the configuration that applied at submission time.

The agent must propose and implement a consistent historical form strategy before building form editing.

---

## 8. QR Code Rules

1. An authorized business user can generate a QR code for an active feedback form.
2. The QR code must lead to that form's public customer-facing URL.
3. Customers do not need to log in after scanning.
4. The QR payload must not expose internal database IDs, credentials, or private business data.
5. The public identifier must be difficult to guess.
6. A business may need multiple QR codes for the same form, such as different counters, rooms, branches, or display locations.
7. Deactivating a QR code must prevent its intended use if the product chooses QR-specific revocation. The underlying form's public URL and other QR codes may remain active.
8. Deactivating a form must prevent new submissions through all QR codes and public links associated with that form.
9. QR images may be downloaded or printed by authorized business users.
10. Existing feedback submitted through a QR code must remain available even if that QR code is later deactivated.

If QR-specific source tracking is implemented, store a safe QR/source reference with the submission. Do not infer a source when it is not available.

---

## 9. Public Customer Submission Rules

A customer submission must follow this sequence:

1. Customer opens the public form URL.
2. Backend resolves the public token.
3. Backend verifies that the form and business are active and accepting feedback.
4. Backend returns the current active form configuration.
5. Customer fills in the form.
6. Customer submits answers.
7. Backend validates the payload against the form's current configuration.
8. Backend creates one submission record.
9. Backend stores each answer against its corresponding form attribute.
10. Backend commits the submission and all responses as one transaction.
11. Backend returns a confirmation and non-sensitive submission reference.

Additional rules:
- Customer authentication is not required.
- The customer cannot choose the target business by submitting a business ID.
- The customer cannot submit answers for attributes from another form.
- The customer cannot submit to an inactive form.
- Required fields must be present and valid.
- Unknown, inactive, or duplicate attributes must be rejected.
- The server must apply reasonable rate limits and abuse controls.
- Do not expose other submissions in the public response.
- A failed submission must not leave a partial submission with missing responses.

The product owner may later decide whether customers can edit or withdraw a submission. Do not implement editing or deletion by customers unless explicitly approved.

---

## 10. Feedback Data and Storage Rules

1. MySQL is the primary source of truth.
2. Store each submission as a submission record.
3. Store each answer as a response linked to its submission and form attribute.
4. Do not create a new database column for every business-specific question.
5. Store the submission timestamp.
6. Store a source such as QR or web only when known.
7. Store customer identity details only when the form asks for them.
8. Preserve historical records according to the data-retention policy.
9. Use pagination for feedback lists.
10. Use server-side filtering and sorting.
11. Do not load every submission into application memory to generate normal dashboard views.
12. CSV and Excel are export/import formats, not replacements for relational storage.

---

## 11. Feedback Dashboard Rules

The business dashboard should show information only for the currently authorized business.

Initial dashboard information:
- Total submissions for the selected period.
- Overall rating summary where rating questions exist.
- Attribute-wise average ratings.
- Highest-performing attributes.
- Attributes needing improvement.
- Underperforming attributes.
- Recent feedback.
- Feedback volume over time.
- Common customer suggestions or issues where text analysis is available.

Dashboard behaviour:
- The owner can select a reporting period.
- The default reporting period must be clearly defined by the product implementation.
- Every chart or metric must use the same selected date range unless explicitly labelled otherwise.
- Empty periods must show a clear no-data state, not misleading zero ratings.
- Metrics must be based on valid submissions and relevant attributes.
- Different businesses may have different form attributes, so the dashboard must be data-driven.

Do not assume that every form contains a rating question. If no rating attributes exist, rating-specific dashboard widgets should be hidden or shown as unavailable rather than displaying fabricated values.

---

## 12. Analytics and Performance Classification Rules

The primary analytical purpose is to identify which business areas are performing well and which require improvement.

### 12.1 Rating calculations

For each rating attribute:
- Calculate the average using valid numeric responses only.
- Calculate the number of responses used in the average.
- Calculate rating distribution.
- Make the rating scale visible in reports.
- Do not combine ratings from incompatible scales without normalization.

For an overall score:
- Clearly document which attributes contribute.
- Do not silently average unrelated rating questions if their meanings or scales differ.
- Show sample size alongside averages where possible.

### 12.2 Initial performance categories

For a five-point rating scale, use these initial default thresholds:

| Average score | Classification |
|---|---|
| 4.0 to 5.0 | Performing Well |
| 3.0 to below 4.0 | Needs Improvement |
| Below 3.0 | Underperforming |

These thresholds are initial product defaults and should be configurable in the future.

For other rating scales, derive or configure appropriate thresholds. Do not apply five-point thresholds blindly to a ten-point or other scale.

### 12.3 Confidence and sample size

Averages based on very few responses can be misleading.

Rules:
- Display the number of responses supporting each metric.
- Define a minimum sample-size policy before presenting strong performance conclusions.
- If the sample size is below the configured minimum, label the result as limited data or insufficient responses.
- Do not imply statistical certainty from a small sample.
- Do not compare periods with substantially different sample sizes without showing the counts.

### 12.4 Time-based comparisons

Support:
- Today.
- Last 7 days.
- Last 30 days.
- Last 3 months.
- Custom date range.

Compare equivalent periods where possible. Show the period boundaries and response counts. Handle timezone boundaries consistently.

### 12.5 Text feedback insights

Initially, the platform may:
- Count frequently occurring terms.
- Identify repeated phrases.
- Group basic keyword matches.
- Surface representative feedback excerpts to authorized users.

Rules:
- Keyword frequency is not the same as sentiment analysis.
- Do not claim that a customer is angry, happy, or dissatisfied unless the implemented method supports that conclusion.
- Do not invent themes or summarize text that does not support the conclusion.
- Preserve access controls for text feedback and personal data.
- Keep future AI/NLP analysis as an optional extension.

---

## 13. Reports and Export Rules

Business users may export feedback data for their own business.

Initial export:
- CSV.

Possible later export:
- Excel.
- PDF analytical report.

Rules:
- Exports must respect the authenticated business context.
- Exports must respect selected date and form filters.
- Include submission date and relevant question/answer information.
- Do not include password hashes, internal security tokens, or unrelated tenant data.
- Handle dynamic questions so exported columns or rows reflect the selected form's attributes.
- For large exports, use streaming or batch processing.
- Apply appropriate access control to exports containing customer personal information.

---

## 14. Staff Access Rules

If staff accounts are included:

1. A business owner creates or invites staff.
2. Staff membership is associated with the owner's business.
3. Staff permissions are explicit.
4. Staff can access only their assigned business.
5. Staff cannot change owner membership or platform settings.
6. Staff cannot grant themselves additional permissions.
7. Removing staff access must prevent future authenticated access.
8. Actions that affect business configuration should be restricted to the owner unless permission is explicitly granted.

Keep the first release's permission model simple. Do not build a complex enterprise permission engine without a real requirement.

---

## 15. Account Status and Form Status Rules

Use clear, validated states rather than arbitrary strings.

Suggested business states:
- `ACTIVE`
- `SUSPENDED`
- `INACTIVE`

Suggested form states:
- `DRAFT`
- `ACTIVE`
- `INACTIVE`

Suggested QR states:
- `ACTIVE`
- `INACTIVE`

Suggested submission states:
- `SUBMITTED`
- `FLAGGED` (only if moderation/flagging is implemented)

Rules:
- A suspended business cannot use protected business features.
- A draft or inactive form cannot accept public submissions.
- An inactive QR code must follow the QR revocation policy.
- A submission that was validly accepted must not disappear merely because the business or form later becomes inactive.

---

## 16. Privacy, Consent, and Retention

The platform may process customer names, phone numbers, email addresses, and free-text feedback if a business configures those fields.

Rules:
- Collect only fields the business needs.
- Make optional fields optional.
- Clearly communicate the purpose of collection on the customer-facing form where appropriate.
- Do not expose personal details in analytics summaries unnecessarily.
- Restrict access to identifiable feedback to authorized business users.
- Avoid logging full feedback payloads or personal information.
- Define retention, deletion, and export behaviour before production launch.
- Ensure that any deletion request or business closure process does not accidentally destroy unrelated tenant data.

The agent must not invent a legal compliance guarantee. Flag privacy, consent, and retention decisions that require product-owner or legal review.

---

## 17. Import and External Review Platform Rules

The initial core workflow is QR-based feedback collection.

CSV import may be added as a separate feature to analyze feedback that a business already has.

Rules for a future import feature:
- Do not mix imported feedback with QR submissions without preserving the source.
- Validate file type, size, headers, and row contents.
- Allow mapping source columns to form attributes or analysis fields.
- Report invalid rows and import errors.
- Prevent accidental duplicate imports where feasible.
- Store import-job metadata and the original source information where appropriate.

Google Reviews or other third-party platform integrations are not part of the initial mandatory workflow. Do not scrape platforms or promise integrations without checking the provider's official API, terms, permissions, and technical feasibility.

---

## 18. Subscription and SaaS Rental Rules

The business model is that organizations rent/use the platform.

For the initial release:
- Keep the domain model ready for future subscriptions.
- Do not build payment processing unless explicitly included in the approved scope.
- Do not block core development on a payment gateway.
- Do not invent plan prices, limits, or billing cycles.

Future subscription rules may define:
- Plan and billing period.
- Maximum forms.
- Maximum submissions.
- Number of staff users.
- Analytics/export features.
- Trial period.
- Renewal, expiry, and suspension behaviour.

These values must be configurable product decisions, not hardcoded assumptions.

---

## 19. Non-Functional Business Expectations

The product should be:

- **Tenant-safe:** each business's data remains isolated.
- **Configurable:** businesses can create different feedback questions.
- **Reliable:** accepted submissions are not partially stored.
- **Understandable:** analytics explain what each score means.
- **Scalable:** feedback lists and reports use pagination and efficient queries.
- **Maintainable:** business rules live in services/domain logic, not controllers.
- **Auditable:** important configuration and access changes can be logged in a future audit feature.
- **Extensible:** new question types and analytics can be added without redesigning the whole system.

---

## 20. Out of Scope for the Initial Release

Unless the product owner explicitly approves them, do not implement these as mandatory first-release features:

- AI-generated recommendations.
- Advanced sentiment analysis.
- Automatic Google Reviews scraping/import.
- Payment gateway and subscription billing.
- Microservices.
- Kafka or event streaming.
- Mobile applications.
- Customer accounts and customer login.
- Customer-to-business messaging.
- Complex staff permission hierarchies.
- Predictive analytics.

Build the reliable feedback collection and core analytics workflow first.

---

## 21. Acceptance Criteria — End-to-End Business Workflow

The initial product is considered functionally complete only when the following scenario works:

1. Business A registers and becomes its own tenant.
2. Business A creates a feedback form.
3. Business A configures its own questions and input types.
4. Business A generates a QR code for that form.
5. A customer scans the QR code without logging in.
6. The customer sees only Business A's public form.
7. The customer submits valid responses.
8. The backend validates and stores the submission and all answers.
9. Business A logs in and sees the submission.
10. Business A views analytics for a selected date range.
11. The system identifies performance categories only where valid rating data and sufficient responses exist.
12. Business A exports its feedback.
13. Business B registers and creates a different form with different questions.
14. Business B sees only its own feedback and analytics.
15. Business A cannot access Business B's data by changing IDs or API requests.
16. Deactivating a question or form does not erase historical submissions.
17. Invalid or incomplete submissions are rejected without leaving partial records.

---

## 22. Instructions to the AI Coding Agent

Before implementation:

1. Read this document completely.
2. Read the backend development instructions and database design instructions.
3. Inspect the existing repository and current database/migrations.
4. Identify conflicts between the current implementation and these business rules.
5. List any decisions that need clarification.
6. Propose a phased implementation plan.

During implementation:

- Treat this document as the business-behaviour reference.
- Keep business logic in service/domain layers.
- Enforce tenant ownership on every business operation.
- Validate public submissions against the active form configuration.
- Preserve historical feedback.
- Do not invent subscription, billing, or AI behaviour.
- Do not silently change product rules.
- Explain important decisions and trade-offs in clear language.
- Implement and test one phase at a time.

**First task:** inspect the existing project and produce a business-rule-to-implementation mapping. Do not start implementing all features at once. Identify which rules are already supported, which are missing, and which require a product-owner decision.
