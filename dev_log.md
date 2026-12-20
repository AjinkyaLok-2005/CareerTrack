# CareerTrack — Development Log

## Overview

CareerTrack was developed using Code0, Codex, OpenRouter,
v0, ChatGPT and manual implementation.

This document records major development activities,
AI assistance, technical decisions, challenges and
independent verification.

## Activity 1 — Environment Setup and Architecture

### Work Completed

- Configured Node.js, npm, Git and VS Code.
- Created and cloned the GitHub repository.
- Installed MongoDB Community Server and MongoDB Compass.
- Configured Code0 with Codex and OpenRouter.
- Installed the Postman VS Code extension.

### Code0 Assistance

Code0 assisted with requirements analysis, database schema
design, REST API contracts, authentication architecture
and project organization.

### Technical Decisions

- MERN stack with JavaScript throughout.
- Separate frontend and backend directories.
- Local MongoDB instead of MongoDB Atlas.
- JWT authentication using HTTP-only cookies.
- Limited application scope focused on personal job tracking.

### Verification and Outcome

Verified installed tools, MongoDB connectivity and
repository configuration. Finalized the project requirements
and architecture.

## Activity 2 — AI Agent Troubleshooting and Documentation

### Challenges

Code0 encountered intermittent Windows sandbox errors,
including:

```text
helper_unknown_error: setup refresh had errors
```

Changing sandbox configurations did not permanently
resolve the issue.

### Corrective Actions

- Used OpenRouter as an alternative agent.
- Verified repository access through a temporary file.
- Divided larger tasks into smaller implementation tasks.
- Manually corrected inconsistent generated documentation.

### Outcome

Established project context, architecture and development
documentation. Continued using Code0 where execution
was successful.

## Activity 3 — Frontend Generation and Cleanup

### AI Assistance

Generated the initial frontend using v0 with a detailed
prompt covering application requirements, pages, data
models, mock services and responsive design.

The generated preview failed with a syntax error.

Code0, using Codex, inspected the downloaded source code
and identified conflicting Next.js and Vite configurations.

### Changes Implemented

- Removed unnecessary Next.js and TypeScript dependencies.
- Configured standalone React and Vite.
- Corrected package scripts and Tailwind configuration.
- Preserved the existing interface and React components.

### Independent Verification

- Successfully installed frontend dependencies.
- npm reported zero vulnerabilities during installation.
- Started the Vite development server.
- Verified login, dashboard and application interfaces.
- Verified the mock dashboard with 12 applications.
- Inspected application creation, viewing and editing modals.
- Successfully executed the initial production build.

Build result:

- Vite v8.4.4
- 1,956 modules transformed
- Build completed in 829 ms

### Outcome

The frontend ran successfully as a standalone React
and Vite application.

## Activity 4 — Backend Setup and Database Models

### AI Assistance

Code0 assisted with Express configuration, MongoDB
connectivity and database model implementation.

Backend dependency installation was completed manually
after agent execution issues.

### Work Completed

- Initialized the Node.js and Express backend.
- Configured Mongoose and environment variables.
- Implemented the User and Application models.
- Added required field, date, URL and status validation.
- Configured automatic timestamps and application ownership.
- Implemented the backend health endpoint.

### Independent Verification

- Reviewed generated database schemas.
- Confirmed successful MongoDB connectivity.
- Started the backend on port 5000.
- Tested GET /api/health using Postman.

Observed response:

```json
{
  "status": "ok",
  "service": "careertrack-backend"
}
```

### Outcome

The backend foundation and database models were implemented.

## Activity 5 — Authentication and Security

### Code0 Assistance

Code0 generated an authentication implementation plan,
which was reviewed and approved before execution.

The Codex-backed agent implemented authentication routes,
middleware, automated tests and security review tasks.

### Work Completed

- Registration, login, logout and session restoration.
- bcryptjs password hashing.
- JWT authentication with 24-hour expiration.
- HTTP-only cookies.
- Trusted-origin validation.
- Authentication middleware and protected API routes.

### Independent Verification

PowerShell execution restrictions prevented Code0 from
running the automated tests directly.

Tests were executed manually using:

```powershell
npm.cmd test -- tests/auth.test.js
```

Results:

- Test files: 1 passed.
- Tests: 8 passed.
- Failed tests: 0.

Tests cover authentication workflows, invalid credentials,
invalid tokens, trusted-origin validation and error handling.

Database operations are mocked in these authentication tests.

### Outcome

Authentication was implemented and all eight automated
authentication tests passed.

## Activity 6 — Application APIs and Branch Recovery

### Challenge

Code0 created a new feature branch from the initial main
branch rather than the branch containing completed work.

### Corrective Action

Inspected the Git branches and recovered the implementation
using a fast-forward merge:

```bash
git merge --ff-only code0/careertrack-authentication
```

Due to repeated agent execution issues and time constraints,
the remaining implementation was completed manually with
ChatGPT assistance.

### Work Completed

- Application creation, retrieval, editing and deletion.
- Case-insensitive company and job role search.
- Application status filtering.
- User-specific database queries.
- Dashboard statistics and recent applications.
- Input validation and centralized error handling.

### Independent Verification

- Backend JavaScript syntax checks passed.
- Authentication tests were rerun after route integration.
- Updated one test expectation to match the revised
  error response contract.
- All eight authentication tests passed again.
- Backend startup and MongoDB connectivity were confirmed.

### Outcome

Application CRUD and dashboard APIs were implemented.

## Activity 7 — Frontend-Backend Integration

### AI Assistance

ChatGPT assisted with reviewing the existing mock services
and preparing the actual API integration code.

### Work Completed

- Created a shared Fetch API request utility.
- Replaced mock authentication with backend authentication.
- Connected application services to REST APIs.
- Connected dashboard statistics to the backend.
- Configured the Vite development proxy.
- Enabled authentication cookie handling.
- Removed demonstration credentials and disclaimers.
- Improved API error handling.

The existing frontend design, routing and components
were preserved.

### Outcome

The core MERN application implementation was completed.
Integrated functional verification is tracked below.

## Activity 8 — Testing and Submission

### Verification Results

| Test | Result |
|---|---|
| MongoDB connectivity | Passed |
| Backend health endpoint | Passed |
| Authentication automated tests | 8/8 Passed |
| Initial frontend production build | Passed |
| Backend syntax checks | Passed |
| Integrated frontend production build | Pending |
| Registration and login | Pending |
| Application CRUD | Pending |
| Search and status filtering | Pending |
| Dashboard statistics | Pending |
| Database persistence | Pending |
| Cross-user data isolation | Pending |
| Automated CRUD and dashboard tests | Pending |
| Final screenshots | Pending |

### Documentation

- README with project overview and setup instructions.
- Architecture documentation.
- Project context and implementation details.
- Development log with AI assistance and verification.
- Environment variable template.

## Known Limitations

- Login rate limiting is not implemented.
- Logout does not revoke previously copied JWTs before
  their expiration.
- Production deployment is outside the assessment scope.
- Local MongoDB is required for the documented setup.

## Development Summary

Code0 contributed to architecture planning, frontend
configuration cleanup, backend foundation, database models
and authentication implementation.

v0 generated the initial frontend interface.

ChatGPT assisted with troubleshooting, documentation,
application APIs and frontend-backend integration.

AI-generated changes were reviewed and independently
verified where possible. Unperformed tests are not
represented as successful.

The project demonstrates full-stack MERN development,
REST API integration, authentication, database management
and AI-assisted software development.