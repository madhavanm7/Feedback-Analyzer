# Feedback Analyzer — Project Management SaaS
## Technical Architecture & Build Plan

> **Status:** Planning phase only. No implementation code written yet.
> **Role:** Senior SaaS Architect
> **Product:** Multi-tenant Project Management SaaS (Login, Projects, Tasks, Assignment & Priority, Kanban Board, Dashboard Stats)

---

## 1. Product Vision & Scope

**Core value proposition:** A centralized workspace where organizations create projects, break them into tasks, assign owners, set priorities, visualize work on a Kanban board, and track progress through dashboard statistics.

**Out of scope (v1):** Time tracking, file attachments, Gantt charts, invoicing, AI features, mobile apps, third-party integrations (Slack/Jira/GitHub).

---

## 2. Recommended Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | React + Vite + Tailwind CSS | Fast dev, component ecosystem, utility-first styling |
| State | TanStack Query (React Query) + Zustand | Server state cache + lightweight client state |
| Forms | React Hook Form + Zod | Type-safe validation |
| Drag-and-drop | @dnd-kit or react-beautiful-dnd | Kanban board interactions |
| Charts | Recharts | Dashboard statistics visualization |
| Backend | Spring Boot 3.x (Java 17) or Node.js + TypeScript | REST API, JWT auth, multi-tenant DB |
| Database | PostgreSQL 15+ | Relational integrity, JSONB for settings, multi-tenant row-level security |
| Cache | Redis | Session/rate limiting (optional v1) |
| Auth | JWT (access + refresh) + Bcrypt/Argon2 | Stateless auth suitable for SaaS |
| API Docs | OpenAPI / Swagger | Contract-first documentation |
| DevOps | Docker, Docker Compose, GitHub Actions | Local parity, CI/CD |

---

## 3. Database Schema (PostgreSQL)

### 3.1 Multi-tenancy strategy
**Schema-per-tenant or shared-schema with `tenant_id`?**
Recommendation: **Shared schema with `tenant_id` column on every core table** (simplest for v1, easy to migrate to schema-per-tenant later). Row-level security (RLS) policies enforced at the database level.

### 3.2 Tables

#### `tenants` (organizations)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| name | varchar(255) | Org display name |
| slug | varchar(100) unique | URL identifier |
| plan | varchar(50) | free/starter/pro/enterprise |
| settings | JSONB | branding, default columns, notification prefs |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| email | varchar(255) unique | Login identifier |
| password_hash | varchar(255) | Bcrypt/Argon2 |
| full_name | varchar(255) | |
| avatar_url | varchar(500) | |
| role | varchar(50) | system_admin / user |
| is_active | boolean | default true |
| email_verified | boolean | default false |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `user_tenants` (membership join table)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| user_id | UUID FK → users | |
| tenant_id | UUID FK → tenants | |
| role | varchar(50) | owner / admin / member / viewer |
| joined_at | timestamptz | |
| unique(user_id, tenant_id) | | |

#### `projects`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| tenant_id | UUID FK → tenants | RLS scoped |
| name | varchar(255) | |
| description | text | |
| status | varchar(50) | active / archived / completed |
| owner_id | UUID FK → users | |
| due_date | date | nullable |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `tasks`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| project_id | UUID FK → projects | |
| title | varchar(255) | |
| description | text | |
| status | varchar(50) | todo / in_progress / review / done |
| priority | varchar(20) | low / medium / high / urgent |
| assignee_id | UUID FK → users | nullable |
| reporter_id | UUID FK → users | |
| due_date | date | nullable |
| position | integer | Kanban column sort order |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `task_assignees` (optional, for multiple assignees)
| Column | Type | Notes |
|--------|------|-------|
| task_id | UUID FK → tasks | |
| user_id | UUID FK → users | |
| assigned_at | timestamptz | |

#### `comments` (activity on tasks)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| task_id | UUID FK → tasks | |
| user_id | UUID FK → users | |
| content | text | |
| created_at | timestamptz | |

#### `audit_logs` (who changed what)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| tenant_id | UUID FK → tenants | |
| actor_id | UUID FK → users | |
| entity_type | varchar(50) | project / task / user |
| entity_id | UUID | |
| action | varchar(50) | create / update / delete |
| metadata | JSONB | before/after snapshot |
| created_at | timestamptz | |

### 3.3 Indexes
- `tenant_id` + `status` on `projects`
- `project_id` + `status` + `position` on `tasks`
- `assignee_id` on `tasks`
- `email` on `users` (unique)
- `slug` on `tenants` (unique)

---

## 4. API Endpoints (REST)

### 4.1 Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Create user account | Public |
| POST | `/api/v1/auth/login` | Email/password → access + refresh tokens | Public |
| POST | `/api/v1/auth/refresh` | Rotate access token | Refresh token |
| POST | `/api/v1/auth/logout` | Revoke refresh token | Auth |
| GET | `/api/v1/auth/me` | Current user profile | Auth |

### 4.2 Tenants / Organizations
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/organizations` | List orgs user belongs to | Auth |
| POST | `/api/v1/organizations` | Create new organization | Auth |
| GET | `/api/v1/organizations/{id}` | Get org details | Auth + member |
| PUT | `/api/v1/organizations/{id}` | Update org settings | Auth + owner/admin |
| DELETE | `/api/v1/organizations/{id}` | Soft-delete organization | Auth + owner |

### 4.3 Organization Members
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/organizations/{id}/members` | List members with roles | Auth + member |
| POST | `/api/v1/organizations/{id}/members` | Invite/add member | Auth + owner/admin |
| PUT | `/api/v1/organizations/{id}/members/{userId}` | Change member role | Auth + owner/admin |
| DELETE | `/api/v1/organizations/{id}/members/{userId}` | Remove member | Auth + owner/admin |

### 4.4 Projects
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/projects` | List projects (filter: tenant, status, search) | Auth + member |
| POST | `/api/v1/projects` | Create project | Auth + member |
| GET | `/api/v1/projects/{id}` | Get project with summary stats | Auth + member |
| PUT | `/api/v1/projects/{id}` | Update project | Auth + owner/admin |
| DELETE | `/api/v1/projects/{id}` | Archive/delete project | Auth + owner/admin |

### 4.5 Tasks
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/tasks` | List tasks (filter: project, status, priority, assignee, search, sort) | Auth + member |
| POST | `/api/v1/tasks` | Create task | Auth + member |
| GET | `/api/v1/tasks/{id}` | Get task details | Auth + member |
| PUT | `/api/v1/tasks/{id}` | Full task update | Auth + owner/assignee |
| PATCH | `/api/v1/tasks/{id}` | Partial update (status, priority, assignee, due_date) | Auth + member |
| DELETE | `/api/v1/tasks/{id}` | Delete task | Auth + owner/admin |
| POST | `/api/v1/tasks/{id}/assignees` | Add assignee | Auth + member |
| DELETE | `/api/v1/tasks/{id}/assignees/{userId}` | Remove assignee | Auth + member |
| PATCH | `/api/v1/tasks/{id}/position` | Reorder within kanban column (drag-drop) | Auth + member |

### 4.6 Dashboard & Stats
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/dashboard/stats` | KPI: total tasks, by status, by priority, overdue, completion rate | Auth + member |
| GET | `/api/v1/dashboard/activity` | Recent activity feed across projects | Auth + member |
| GET | `/api/v1/dashboard/projects` | Project progress overview | Auth + member |

---

## 5. Frontend Pages & Route Map

| Route | Page | Purpose | Key Components |
|-------|------|---------|----------------|
| `/login` | Login | Email/password sign-in | LoginForm, SocialLogin (future) |
| `/register` | Register | Account creation + org setup | RegisterForm, OrgNameInput |
| `/` | Dashboard (redirect) | Org selector + KPI cards + recent activity | StatCards, ActivityFeed, ProjectList |
| `/dashboard` | Dashboard | High-level stats & project overview | Recharts charts, TaskDistribution, PriorityBreakdown |
| `/projects` | Projects | List all projects, create new | ProjectCard, CreateProjectButton, SearchBar |
| `/projects/:id` | Project Detail | Project info + task list | TaskTable, FilterChips, AddTaskButton |
| `/projects/:id/kanban` | Kanban Board | Drag-drop board by status | KanbanBoard, KanbanColumn, TaskCard, AddTaskModal |
| `/tasks` | My Tasks | Global task view assigned to user | TaskList, Filters (status, priority, project) |
| `/settings/profile` | Profile Settings | Personal info, password, avatar | ProfileForm, ChangePassword |
| `/settings/organization` | Org Settings | Org name, slug, plan, branding | OrgForm, PlanBadge |
| `/settings/members` | Members | Invite, edit roles, remove members | MemberTable, InviteDialog, RoleSelector |

### Layouts
- `AuthLayout` — centered, no nav (login/register)
- `AppLayout` — sidebar navigation, topbar with org switcher, user profile dropdown
- `KanbanLayout` — full-width board, minimal chrome

---

## 6. Frontend Folder Structure

```
feedback-analyzer/
├── frontend/
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   ├── tsconfig.json
│   ├── public/
│   │   └── vite.svg
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── router.tsx               # Route definitions
│       ├── layouts/
│       │   ├── AuthLayout.tsx
│       │   └── AppLayout.tsx
│       ├── pages/
│       │   ├── Login.tsx
│       │   ├── Register.tsx
│       │   ├── Dashboard.tsx
│       │   ├── Projects.tsx
│       │   ├── ProjectDetail.tsx
│       │   ├── KanbanBoard.tsx
│       │   ├── Tasks.tsx
│       │   ├── ProfileSettings.tsx
│       │   ├── OrgSettings.tsx
│       │   └── Members.tsx
│       ├── components/
│       │   ├── common/              # Button, Input, Card, Modal, Badge, Spinner
│       │   ├── layout/              # Sidebar, Topbar, OrgSwitcher
│       │   ├── dashboard/           # StatCard, ActivityFeed, TaskChart
│       │   ├── kanban/              # KanbanBoard, KanbanColumn, TaskCard, DragHandle
│       │   ├── projects/            # ProjectCard, ProjectForm
│       │   └── tasks/               # TaskForm, TaskFilter, TaskList
│       ├── hooks/
│       │   ├── useAuth.ts
│       │   ├── useProjects.ts
│       │   ├── useTasks.ts
│       │   └── useKanban.ts
│       ├── services/
│       │   ├── api.ts               # Axios instance + interceptors
│       │   ├── auth.ts
│       │   ├── projects.ts
│       │   ├── tasks.ts
│       │   └── dashboard.ts
│       ├── store/
│       │   └── authStore.ts         # Zustand auth state
│       ├── types/
│       │   └── index.ts             # TS interfaces: User, Project, Task, Tenant
│       ├── utils/
│       │   ├── formatDate.ts
│       │   ├── cn.ts
│       │   └── validation.ts        # Zod schemas
│       └── assets/
│           └── icons/
```

---

## 7. Backend Folder Structure (Java / Spring Boot example)

```
backend/
├── pom.xml / build.gradle
├── src/main/java/com/feedbackanalyzer/
│   ├── FeedbackAnalyzerApplication.java
│   ├── config/                      # Security, Swagger, CORS, RLS
│   ├── controller/                  # REST controllers
│   │   ├── AuthController.java
│   │   ├── OrganizationController.java
│   │   ├── MemberController.java
│   │   ├── ProjectController.java
│   │   ├── TaskController.java
│   │   └── DashboardController.java
│   ├── service/                     # Business logic
│   │   ├── AuthService.java
│   │   ├── ProjectService.java
│   │   ├── TaskService.java
│   │   └── DashboardService.java
│   ├── repository/                  # Spring Data JPA repositories
│   │   ├── UserRepository.java
│   │   ├── TenantRepository.java
│   │   ├── ProjectRepository.java
│   │   └── TaskRepository.java
│   ├── entity/                      # JPA entities
│   │   ├── Tenant.java
│   │   ├── User.java
│   │   ├── UserTenant.java
│   │   ├── Project.java
│   │   ├── Task.java
│   │   ├── TaskAssignee.java
│   │   ├── Comment.java
│   │   └── AuditLog.java
│   ├── dto/                         # Request/Response DTOs
│   │   ├── request/
│   │   └── response/
│   ├── security/                    # JWT filter, provider, user details
│   │   ├── JwtAuthFilter.java
│   │   ├── JwtProvider.java
│   │   └── CustomUserDetails.java
│   ├── exception/                   # Global exception handler, custom exceptions
│   └── util/                        # Password encoder, mapper helpers
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/                # Flyway / Liquibase SQL migrations
└── src/test/
    ├── unit/
    └── integration/
```

---

## 8. Build Phases (12-Week Roadmap)

### Phase 1 — Foundation & Authentication (Weeks 1–2)
**Goal:** Secure identity layer and project scaffolding.

- Set up monorepo/repo structure, Docker Compose (PostgreSQL + backend + frontend)
- Database: `tenants`, `users`, `user_tenants` tables + migrations
- Backend: JWT auth service, register/login/refresh/logout, password hashing
- Middleware: auth filter/interceptor, role-based access control (RBAC)
- Frontend: Login, Register pages; auth state management; protected route wrapper
- Deliverable: User can create account, log in, and access protected routes

### Phase 2 — Organizations & Projects (Weeks 3–4)
**Goal:** Multi-tenant workspace and project CRUD.

- Database: `projects` table; RLS policies on `tenant_id`
- Backend: organization CRUD, project CRUD, member invite/role assignment
- Frontend: Organization selector, Projects list, Project detail, Create project form
- Deliverable: Org owner can create projects and invite members

### Phase 3 — Tasks & Assignment (Weeks 5–6)
**Goal:** Task lifecycle with priority and ownership.

- Database: `tasks`, `task_assignees`, `comments` tables
- Backend: task CRUD, status/priority/assignee updates, task-level permissions
- Frontend: Task list page, task detail, create/edit task form, assignee & priority selectors
- Deliverable: Users can create tasks, assign owners, set priority, change status

### Phase 4 — Kanban Board (Weeks 7–8)
**Goal:** Visual workflow management.

- Backend: task reorder endpoint (`position` update), column status enum
- Frontend: KanbanBoard page with drag-and-drop columns (Todo, In Progress, Review, Done), task cards, add-task modal
- Deliverable: Users can drag tasks across status columns; board persists order

### Phase 5 — Dashboard & Stats (Weeks 9–10)
**Goal:** Executive visibility into work.

- Database/Backend: aggregation endpoints for task counts by status/priority, overdue tasks, completion rate, recent activity
- Frontend: Dashboard page with KPI stat cards, Recharts charts (status distribution, priority breakdown), activity feed, project progress list
- Deliverable: Managers see project health at a glance

### Phase 6 — Settings, Polish & Launch Prep (Weeks 11–12)
**Goal:** Production readiness.

- Backend: global exception handling, OpenAPI/Swagger docs, input validation, audit logs, rate limiting
- Frontend: profile/org/members settings pages, empty states, loading skeletons, error boundaries, responsive mobile layout
- DevOps: CI pipeline (lint, test, build), Docker images, deploy to staging
- QA: End-to-end test of login → project → task → kanban → dashboard flow
- Deliverable: Staging-ready SaaS MVP

---

## 9. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Security | JWT short expiry (15 min) + refresh token rotation; bcrypt hashing; RLS at DB layer; CORS restricted to frontend domain |
| Performance | API p95 < 200ms; paginated task lists (default 20/page); optimistic UI updates for kanban drag-drop |
| Reliability | Database transactions for task create/update; retry logic for transient DB errors |
| Scalability | Stateless backend (horizontal scaling ready); Redis for sessions/rate limiting (v2) |
| Accessibility | WCAG 2.1 AA contrast, keyboard-navigable kanban, ARIA labels on drag handles |

---

## 10. Next Steps (Before Coding)

1. Confirm database choice (PostgreSQL vs MySQL) and hosting strategy.
2. Confirm backend language (Spring Boot Java vs Node/TypeScript vs Python) — aligns with existing AGENT.md stack or new decision.
3. Review and sign off on API contracts (OpenAPI spec) between frontend and backend teams.
4. Set up repo, CI pipeline, and local Docker Compose environment.
5. Begin Phase 1 implementation.

---

*Prepared by: Senior SaaS Architect | Feedback Analyzer Project Management SaaS*  
*Document version: 1.0 (Planning — No code written)*
