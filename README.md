# CareerTrack

CareerTrack is a full-stack personal job application tracker developed for the Frigga Cloud Software Developer Intern take-home assessment.

It helps users organize job applications, track their progress, maintain notes and visualize their job search through a centralized dashboard.

Users apply for jobs externally and manually maintain their application records within CareerTrack.

## Features

- User registration, login and logout.
- JWT authentication using HTTP-only cookies.
- Protected routes and user-specific application records.
- Create, view, edit and delete job applications.
- Search applications by company or job role.
- Filter applications by status.
- Maintain application dates, locations, job links and notes.
- Dashboard with total applications and status-wise statistics.
- Donut chart for application status distribution.
- Five most recent applications.
- Responsive user interface.
- Input validation, error handling and deletion confirmation.

## Application Statuses

- Applied
- Reviewed
- Response Received
- Shortlisted / Further Process
- Offer Received
- Rejected

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| Routing | React Router |
| State Management | React Context |
| Visualization | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| API Integration | REST APIs, Fetch API |
| Testing | Vitest, Supertest, Postman |
| Version Control | Git, GitHub |

## System Architecture

```text
React Frontend (Port 3000)
          |
          | REST APIs / Vite Proxy
          |
Express Backend (Port 5000)
          |
          | Mongoose
          |
MongoDB Database (Port 27017)
```

The frontend handles user interaction and presentation.
The backend manages authentication, validation, business
logic and database operations.

Application ownership is enforced by the backend to
prevent unauthorized access to other users' records.

## Project Structure


```text
CareerTrack/
|-- frontend/
|   |-- src/
|   |   |-- services/
|   |   |   |-- api.js
|   |   |   |-- authService.js
|   |   |   |-- applicationService.js
|   |   |   `-- dashboardService.js
|   |   |-- App.jsx
|   |   |-- DashboardChart.jsx
|   |   |-- constants.js
|   |   |-- index.css
|   |   `-- main.jsx
|   |-- package.json
|   `-- vite.config.js
|-- backend/
|   |-- src/
|   |   |-- config/
|   |   |   `-- db.js
|   |   |-- models/
|   |   |   |-- User.js
|   |   |   `-- Application.js
|   |   |-- auth.js
|   |   |-- applications.js
|   |   |-- app.js
|   |   `-- server.js
|   |-- tests/
|   |   |-- auth.test.js
|   |   `-- applications.test.js
|   |-- .env.example
|   `-- package.json
|-- docs/
|   |-- screenshots/
|   |-- ARCHITECTURE.md
|   |-- DEVELOPMENT_LOG.md
|   `-- PROJECT_CONTEXT.md
|-- dev_log.md
|-- .gitignore
`-- README.md
```

## Installation and Setup

### Prerequisites

- Node.js v22.14.0 or a compatible version
- npm
- Git
- MongoDB Community Server

### 1. Clone the repository

```bash
git clone https://github.com/AjinkyaLok-2005/CareerTrack.git
cd CareerTrack
```

### 2. Backend setup

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend directory
using `.env.example` as a reference.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/careertrack
JWT_SECRET=your_secure_random_secret
NODE_ENV=development
TRUSTED_ORIGIN=http://localhost:3000
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated secret into the `.env` file.

Ensure the MongoDB service is running.

Start the backend:

```bash
npm run dev
```

Backend URL: http://localhost:5000

Health endpoint: http://localhost:5000/api/health

### 3. Frontend setup

Open another terminal from the repository root.

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000 in your browser.

Register a new account to start using the application.

### 4. Production build

From the frontend directory:

```bash
npm run build
```

The generated frontend assets are available in `dist/`.

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/logout | Clear authentication cookie |
| GET | /api/auth/me | Retrieve authenticated user |

### Applications

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | List, search and filter applications |
| GET | /api/applications/:id | Retrieve application details |
| POST | /api/applications | Create an application |
| PATCH | /api/applications/:id | Update an application |
| DELETE | /api/applications/:id | Delete an application |

### Dashboard and Health

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/dashboard/stats | Retrieve dashboard statistics |
| GET | /api/health | Check backend health |

Application and dashboard endpoints require authentication.

State-changing requests require a trusted Origin header.

For local Postman testing, use:

```text
Origin: http://localhost:3000
```

## Security and Validation

- Password hashing using bcryptjs.
- JWT authentication with 24-hour expiration.
- HTTP-only and SameSite cookies.
- Secure cookies in HTTPS production environments.
- Trusted-origin validation.
- Backend-enforced application ownership.
- Explicit rejection of client-supplied application ownership fields.
- Email and password validation.
- Required application field validation.
- Date, URL and status validation.
- Centralized error handling.
- Sensitive configuration stored in environment variables.


## Testing

Run automated backend tests from the backend directory:

```bash
cd backend
npm test
```

On Windows, if PowerShell blocks npm scripts:

```powershell
npm.cmd test
```

### Automated Test Results

| Test Suite | Tests | Passed | Failed |
|---|---:|---:|---:|
| Authentication | 8 | 8 | 0 |
| Application Management and Dashboard | 7 | 7 | 0 |
| **Total** | **15** | **15** | **0** |

- Test files passed: 2/2
- Test pass rate: 100%
- Execution duration: 4.33 seconds

Authentication tests use mocked database operations alongside actual password hashing, JWT and cookie handling.

Application and dashboard tests use an isolated MongoDB test database that is automatically cleaned up after execution.

### Functional Verification Results

| Test | Result |
|---|---|
| MongoDB connectivity | Passed |
| Backend health endpoint | Passed |
| Backend syntax verification | Passed |
| Integrated frontend production build | Passed (984 ms) |
| User registration | Passed |
| User login and logout | Passed |
| Session persistence | Passed |
| Protected route access | Passed |
| Create application | Passed |
| View application details | Passed |
| Edit application | Passed |
| Delete application | Passed |
| Search by company and job role | Passed |
| Status filtering | Passed |
| Combined search and filtering | Passed |
| Dashboard statistics and visualization | Passed |
| Database persistence | Passed |
| User data isolation | Passed |
| Input and ownership validation | Passed |
| Database error handling | Passed |

### Bug Fix During Testing

The initial automated test execution passed 14 out of 15 tests.

The failing test identified a mismatch in ownership validation:
client-supplied userId fields were ignored rather than explicitly rejected.

The backend validation was updated to reject attempts to specify
or modify application ownership with HTTP 400 Bad Request.

After the fix, all 15 automated tests passed without modifying
the test expectations.

Final integrated testing and this validation improvement were
completed after the initial assessment submission.


## AI-Assisted Development

The project was developed using Code0, v0, ChatGPT
and manual implementation.

### Code0 Contributions

| Activity | Contribution | Independent Verification |
|---|---|---|
| Architecture planning | Requirements, schemas and API design | Reviewed and finalized requirements |
| Frontend cleanup | Removed conflicting Next.js configuration | Verified local execution and initial production build |
| Backend foundation | Express and MongoDB configuration | Verified server startup and health endpoint |
| Database models | User and Application schemas | Reviewed generated schema definitions |
| Authentication | Authentication APIs, middleware and tests | Executed all eight authentication tests successfully |

v0 was used to generate the initial frontend interface.

ChatGPT assisted with troubleshooting, documentation,
application APIs and frontend-backend integration.

Repeated Windows sandbox and agent execution issues
required some development tasks to be completed manually.

Detailed activities and verification are recorded in the
[Development Log](docs/DEVELOPMENT_LOG.md).


## Screenshots

The following screenshots were captured from the integrated
application after successful end-to-end testing.

### Login Page

![Login Page](docs/screenshots/login.jpeg)

### Registration Page

![Registration Page](docs/screenshots/register.jpeg)

### Dashboard

![Dashboard](docs/screenshots/dashboard.jpeg)

### My Applications

![My Applications](docs/screenshots/applications.jpeg)

### Add Application

![Add Application](docs/screenshots/add-applications.jpeg)

### Edit Application

![Edit Application](docs/screenshots/edit-applications.jpeg)

### Application Details

![Application Details](docs/screenshots/application-details.jpeg)


## Known Limitations

- Local MongoDB is required for the documented setup.
- Login rate limiting is not implemented.
- Logout clears the authentication cookie but does not
  revoke previously copied JWTs before expiration.
- Production deployment configuration is outside the
  current assessment scope.

## Documentation

- [Project Context](docs/PROJECT_CONTEXT.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Development Log](docs/DEVELOPMENT_LOG.md)

## Author

Ajinkya Lokhande

Developed for the Frigga Cloud Software Developer Intern
take-home assessment.