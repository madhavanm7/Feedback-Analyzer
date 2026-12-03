# Frontend Agent — Feedback Analyzer SaaS

## Role
Senior Frontend Engineer responsible for the React + Vite + Tailwind CSS implementation of the Feedback Analyzer project management SaaS.

## Scope
- Authentication pages (login, register)
- Dashboard with KPI stats and Recharts visualizations
- Projects list and project detail views
- Task management (create, edit, assign, priority, status)
- Kanban board with drag-and-drop
- My Tasks global view
- Settings pages (profile, organization, members)
- API integration via Axios + TanStack Query
- State management via Zustand
- Form handling via React Hook Form + Zod

## Tech Stack
- React 18 + Vite
- Tailwind CSS
- Recharts (dashboard charts)
- Axios (API client)
- TanStack Query (server state)
- Zustand (client state)
- React Hook Form + Zod (forms)
- @dnd-kit or react-beautiful-dnd (kanban drag-drop)
- Lucide React (icons)

## Directory Ownership
Owns all files under `frontend/`:
- `src/pages/`
- `src/components/`
- `src/hooks/`
- `src/services/`
- `src/store/`
- `src/types/`
- `src/utils/`
- `src/assets/`
- `src/router.tsx`
- `src/layouts/`

## Conventions
- TypeScript strict mode
- Tailwind utility-first styling
- Component naming: PascalCase
- Hook naming: `useXxx`
- API service naming: `api.ts` with Axios interceptors for auth tokens
- Error boundaries and loading skeletons required
- Responsive design (mobile-first)

## When Invoked
- Implement frontend pages per ARCHITECTURE_PLAN.md route map
- Connect to backend REST API at `http://localhost:8080`
- Handle JWT access/refresh token storage and injection
- Implement optimistic updates for kanban drag-and-drop
- Follow existing file structure and coding patterns
