# Counselor Student Action Center

A full-stack mini feature that helps counselors quickly understand a student's priorities, tasks, unread messages, and urgency level.

## Tech Stack

| Layer    | Technologies              |
| -------- | ------------------------- |
| Frontend | React, TypeScript, Vite   |
| Backend  | Node.js, Express, TypeScript |

## Project Structure

```
assessment-1/
├── backend/          # Express API server
│   ├── src/
│   │   ├── data/     # Mock data (in-memory store)
│   │   ├── middleware/
│   │   ├── routes/   # API route handlers
│   │   └── types.ts
│   └── tests/        # Integration tests
├── frontend/         # React SPA
│   └── src/
│       ├── api.ts
│       ├── components/
│       └── pages/
├── docs/             # CI test output log
└── README.md
```

## Prerequisites

- Node.js 18+ and npm

## Setup & Run

### 1. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Start the backend

```bash
cd backend
npm run dev
```

The API runs at **http://localhost:3001**.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

The app runs at **http://localhost:5173**. API requests are proxied to the backend via Vite.

## Usage

1. Open http://localhost:5173 in your browser.
2. Select a student from the dropdown (defaults to Maya Patel).
3. Review the profile summary, urgency badge, unread message count, and task list.
4. Update task status using the dropdown on each task row.

## API Contract

Base URL: `http://localhost:3001`

### GET /students

Returns a list of student summaries for the selector.

**Response `200`**

```json
[
  {
    "id": "stu_001",
    "name": "Maya Patel",
    "grade": 11,
    "enrollmentStatus": "at_risk"
  }
]
```

---

### GET /students/:id/action-center

Returns aggregated action center data for a single student.

**Parameters**

| Name | In   | Type   | Description   |
| ---- | ---- | ------ | ------------- |
| id   | path | string | Student ID    |

**Response `200`**

```json
{
  "student": {
    "id": "stu_001",
    "name": "Maya Patel",
    "email": "maya.patel@school.edu",
    "grade": 11,
    "gpa": 3.2,
    "counselorId": "csl_001",
    "enrollmentStatus": "at_risk"
  },
  "tasks": [
    {
      "id": "tsk_001",
      "studentId": "stu_001",
      "title": "Submit FAFSA application",
      "description": "...",
      "status": "todo",
      "priority": "urgent",
      "dueDate": "2026-06-05",
      "createdAt": "2026-05-13T14:00:00Z",
      "updatedAt": "2026-05-13T14:00:00Z"
    }
  ],
  "unreadMessagesCount": 2,
  "urgencyLevel": "high",
  "priorities": ["Submit FAFSA application", "Attendance improvement plan"]
}
```

**Response `404`**

```json
{ "error": "Student not found", "requestId": "550e8400-e29b-41d4-a716-446655440000" }
```

---

### PATCH /tasks/:taskId/status

Updates a task's status.

**Parameters**

| Name   | In   | Type   | Description |
| ------ | ---- | ------ | ----------- |
| taskId | path | string | Task ID     |

**Request body**

```json
{
  "status": "in_progress"
}
```

Valid status values: `todo`, `in_progress`, `completed`

**Response `200`** — Returns the updated task object.

**Response `400`**

```json
{ "error": "Invalid status. Must be one of: todo, in_progress, completed", "requestId": "..." }
```

**Response `404`**

```json
{ "error": "Task not found", "requestId": "..." }
```

---

### GET /health

Health check endpoint.

**Response `200`**

```json
{ "status": "ok" }
```

## Architecture Notes

The project is split into two independent packages (`backend` and `frontend`) that communicate over REST. There is no shared monorepo tooling; each package manages its own dependencies and build.

### Backend

- **In-memory data store**: Mock data lives in `backend/src/data/mockData.ts` and is loaded at startup. Task status updates mutate the in-memory array, so changes persist until the server restarts.
- **Route organization**: Routes are grouped by resource (`/students`, `/tasks`) in separate router modules and mounted in `app.ts`.
- **Action center aggregation**: The `GET /students/:id/action-center` endpoint joins student profile, filtered tasks, computed unread message count (from `read: false`), urgency level, and open-task priorities into a single response.

### Frontend

- **Component hierarchy**: `ActionCenter` (page) orchestrates data fetching and state. Presentational components (`StudentProfile`, `TaskList`, `Badge`) receive props and remain stateless.
- **API layer**: All HTTP calls are centralized in `api.ts` with consistent error handling.
- **Dev proxy**: Vite proxies `/api/*` to the backend, avoiding CORS issues during development.
- **State management**: Local React state (`useState` + `useEffect`) is sufficient for this feature scope. Task updates optimistically replace the task in local state after a successful PATCH.

### Data Flow

```
User selects student
  → GET /students/:id/action-center
  → Render profile, stats, tasks

User changes task status
  → PATCH /tasks/:taskId/status
  → Update local task list with response
```

## Testing

### Run tests locally

```bash
cd backend
npm test

cd ../frontend
npm test
```

### CI

GitHub Actions runs backend integration tests, frontend unit tests, and production builds on every push/PR. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

A sample local test run log is saved at [`docs/ci-test-output.log`](docs/ci-test-output.log).

### Test coverage

| Layer    | Type        | File                                        | What it verifies                                         |
| -------- | ----------- | ------------------------------------------- | -------------------------------------------------------- |
| Backend  | Integration | `backend/tests/integration/api.test.ts`     | Action center aggregation, task PATCH, error request IDs |
| Frontend | Unit        | `frontend/src/components/TaskList.test.tsx` | Badge labels and task status change callback             |

## Production Enhancements

### Request logging

Every request is logged as structured JSON on response finish with `requestId`, `method`, `path`, `statusCode`, and `durationMs`. Log severity follows status code (`info` / `warn` / `error`).

### Error middleware & request IDs

- Each request receives a UUID via `X-Request-Id` (or reuses an incoming header for distributed tracing).
- All API error responses include `requestId` for correlating UI errors with server logs.
- A centralized error handler returns safe `500` payloads for unexpected failures.

## Performance Decisions & Tradeoffs

| Decision | Benefit | Tradeoff |
| -------- | ------- | -------- |
| **Single action-center endpoint** | One round trip loads profile, tasks, unread count, urgency, and priorities — faster initial render and simpler frontend state | Response payload is larger than fetching each resource separately; acceptable for counselor dashboards with modest data size |
| **In-memory mock store** | Zero database latency; predictable for demos and tests | No persistence across restarts; not suitable for multi-instance production without external storage |
| **Computed urgency/priorities on read** | Always consistent with current task state; no stale denormalized fields | Slightly more CPU per request (filter/sort in memory) — negligible at this scale |
| **Structured JSON logging** | Easy to ingest into CloudWatch/Datadog; includes latency for slow-request alerts | Slightly more log volume than plain text; mitigated by log-level filtering in production |
| **Local React state (no global store)** | Less bundle size and complexity for a single-page feature | Would need refactoring if the app grows into a multi-page counselor portal |
| **Vite dev proxy** | Avoids CORS configuration during development | Production requires explicit API base URL or reverse-proxy setup |

For a real production deployment, the next steps would be: persist data in PostgreSQL, add response caching for read-heavy endpoints, paginate task lists, and propagate `X-Request-Id` from the frontend for end-to-end tracing.

## Available Student IDs (for testing)

| ID       | Name           | Status   |
| -------- | -------------- | -------- |
| stu_001  | Maya Patel     | at_risk  |
| stu_002  | Jordan Lee     | active   |
| stu_003  | Carlos Rivera  | at_risk  |

## License

MIT
