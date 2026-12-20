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

### Initial Submission

- Completed the core MERN application implementation.
- Prepared project documentation and setup instructions.
- Consolidated the implementation into the main branch.
- Pushed the project to the public GitHub repository.
- Submitted the repository URL for the assessment.

Final integrated testing and documentation improvements
were performed after the initial submission.

### Automated Backend Testing

Executed the complete backend test suite using:

```powershell
npm.cmd test
```

The initial execution returned:

- Passed tests: 14
- Failed tests: 1

The failing test identified an ownership validation
mismatch. Client-supplied userId fields were ignored
instead of being explicitly rejected.

### Corrective Action

With ChatGPT assistance, reviewed the application
validation logic and added explicit rejection of
client-supplied ownership fields.

The fix applies to both application creation and
update requests.

Reran the complete test suite without modifying
the test expectations.

### Final Automated Test Results

| Test Suite | Passed | Failed |
|---|---:|---:|
| Authentication | 8 | 0 |
| Application Management and Dashboard | 7 | 0 |
| Total | 15 | 0 |

- Test files passed: 2/2
- Test pass rate: 100%
- Execution duration: 4.33 seconds

Application tests use an isolated MongoDB test database
that is automatically removed after execution.

### Integrated Frontend Build

Executed:

```powershell
npm.cmd run build
```

Results:

- Vite v8.4.4
- 1,956 modules transformed
- Build completed in 984 ms
- Production build successful

### End-to-End Functional Verification

Manually tested the integrated frontend, backend
and MongoDB database through the browser.

| Test | Result |
|---|---|
| MongoDB connectivity | Passed |
| Backend health endpoint | Passed |
| Backend syntax checks | Passed |
| Integrated frontend production build | Passed |
| User registration | Passed |
| User login and logout | Passed |
| Session persistence | Passed |
| Protected route access | Passed |
| Application creation | Passed |
| Application details | Passed |
| Application editing | Passed |
| Application deletion | Passed |
| Company and job role search | Passed |
| Status filtering | Passed |
| Combined search and filtering | Passed |
| Dashboard statistics | Passed |
| Donut chart visualization | Passed |
| Recent applications | Passed |
| Database persistence | Passed |
| Cross-user data isolation | Passed |
| Automated authentication tests | 8/8 Passed |
| Automated application and dashboard tests | 7/7 Passed |

User isolation was independently verified using two
separate accounts with different application records.

### Screenshots

Captured seven screenshots from the integrated application:

- Login page
- Registration page
- Dashboard
- My Applications page
- Add Application modal
- Edit Application modal
- Application Details modal

Screenshots are stored in docs/screenshots/ and
referenced in README.md.

### Documentation

- Updated README with verified testing results.
- Maintained architecture and project context documentation.
- Documented the ownership validation fix.
- Recorded AI assistance and independent verification.
- Added final application screenshots.

### Outcome

All 15 automated backend tests passed, the integrated
frontend build succeeded and the planned manual
end-to-end workflows were verified successfully.

The application was fully tested within the defined
functional scope.



## Development Summary

Code0 contributed to architecture planning, frontend
configuration cleanup, backend foundation, database models
and authentication implementation.

v0 generated the initial frontend interface.

ChatGPT assisted with troubleshooting, documentation,
application APIs, frontend-backend integration and
validation debugging.

AI-generated changes were reviewed and independently
verified through automated tests, production builds,
API testing and manual browser testing.

Final verification results:

- 15/15 automated backend tests passed.
- Integrated frontend production build passed.
- Planned end-to-end functional workflows verified.
- User isolation and database persistence verified.
- Seven application screenshots captured.

The final integrated verification and ownership validation
improvement were completed after the initial submission.

The project demonstrates full-stack MERN development,
REST API integration, authentication, database management,
software testing and AI-assisted software development.
