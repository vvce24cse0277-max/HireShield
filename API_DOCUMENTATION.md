# HireShield REST API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require an `Authorization: Bearer <jwt_token>` header.

---

## Health & Public Stats
- `GET /api/health` — API health check
- `GET /api/public/stats` — Public non-sensitive platform counts (`totalAnalyses`, `verifiedCompanies`, `reviewedWarnings`, `totalJobs`)

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a student account (`name`, `email`, `password`, optional `university`, `degree`)
- `POST /api/auth/login` — Authenticate student or admin (`email`, `password`)
- `GET /api/auth/profile` *(Protected)* — Fetch current user profile
- `PUT /api/auth/profile` *(Protected)* — Update name & profile fields
- `PUT /api/auth/change-password` *(Protected)* — Verify `currentPassword` and update `newPassword`

## Jobs & Internships (`/api/jobs`)
- `GET /api/jobs` — Browse/search/filter/paginate (`search`, `jobType`, `location`, `riskLevel`, `moderationStatus`, `sort`, `page`, `limit`, `mine`)
- `GET /api/jobs/:id` — Get full job details, latest analysis, and reviewed community warnings (reporter identity omitted)
- `POST /api/jobs` *(Protected)* — Submit an opportunity and run initial risk assessment
- `PUT /api/jobs/:id` *(Protected, Owner or Admin)* — Update opportunity and re-evaluate risk
- `DELETE /api/jobs/:id` *(Protected, Owner or Admin)* — Delete opportunity and cascade-clean analyses, reports, and bookmarks

## Risk Analysis (`/api/analysis`)
- `POST /api/analysis/analyze` *(Protected)* — Evaluate an existing `jobId` or a new opportunity payload
- `GET /api/analysis/history` *(Protected)* — Search, filter (`riskLevel`), and paginate analysis history
- `GET /api/analysis/stats` *(Protected)* — Student dashboard statistics & recent analyses
- `GET /api/analysis/:id` *(Protected, Owner or Admin)* — Retrieve detailed explainable analysis report
- `GET /api/analysis/:id/pdf` *(Protected, Owner or Admin)* — Download formatted PDF assessment report

## Community Reports (`/api/reports`)
- `GET /api/reports/public-warnings` — Reviewed community warnings (no reporter identity exposed)
- `GET /api/reports/my-reports` *(Protected)* — View reports submitted by current student
- `POST /api/reports` *(Protected, `multipart/form-data` or JSON)* — Submit suspicious job report (`jobId`, `reason`, `description`, optional `evidence` file)

## Company Trust Database (`/api/companies`)
- `GET /api/companies` — Search/filter company records (`search`, `status`, `page`, `limit`)
- `GET /api/companies/:id` — Get single company verification record

## Saved Jobs (`/api/saved-jobs`)
- `GET /api/saved-jobs` *(Protected)* — List bookmarked opportunities
- `POST /api/saved-jobs/:jobId` *(Protected)* — Save an opportunity
- `DELETE /api/saved-jobs/:jobId` *(Protected)* — Remove bookmark

## Notifications (`/api/notifications`)
- `GET /api/notifications` *(Protected)* — Paginated notifications & `unreadCount`
- `PUT /api/notifications/read-all` *(Protected)* — Mark all notifications read
- `PUT /api/notifications/:id/read` *(Protected)* — Mark single notification read

## Admin Endpoints (`/api/admin` — Strictly Admin Only)
- `GET /api/admin/dashboard` — Live MongoDB counts & Recharts time-series/distribution payloads
- `GET /api/admin/users` — Search/filter/paginate registered users
- `PUT /api/admin/users/:id` — Activate/suspend user or update role
- `GET /api/admin/jobs` — List all jobs for moderation
- `PUT /api/admin/jobs/:id/status` — Update `moderationStatus` and `moderationNotes`
- `GET /api/admin/reports` — List all student complaints with reporter & job details
- `PUT /api/admin/reports/:id` — Review report (`status`, `adminRemarks`, `markJobConfirmedFraud`)
- `POST /api/admin/companies` — Add company to Trust Database
- `PUT /api/admin/companies/:id` — Update/verify/flag company record
- `DELETE /api/admin/companies/:id` — Delete company record
- `POST /api/admin/notifications` — Broadcast advisory to all students or target `targetUserId`
