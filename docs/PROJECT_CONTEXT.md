# CareerTrack — Project Context

## Project Overview

CareerTrack is a MERN stack personal job application tracker
developed for the Frigga Cloud Software Developer Intern assessment.

Users apply for jobs externally and manually track their
applications within CareerTrack.

## Core Features

- User registration, login and logout.
- Protected routes and user-specific application records.
- Application creation, viewing, editing and deletion.
- Search by company or job role.
- Application status filtering.
- Application notes, dates, locations and job links.
- Dashboard with total applications, status counts,
  donut chart and five recent applications.

## Application Statuses

- Applied
- Reviewed
- Response Received
- Shortlisted / Further Process
- Offer Received
- Rejected

Default status: Applied.

All valid status transitions are allowed.

## Technology Stack

- Frontend: React, Vite, JavaScript, Tailwind CSS.
- Routing: React Router.
- State management: React Context.
- Visualization: Recharts and Lucide React.
- Backend: Node.js and Express.
- Database: MongoDB and Mongoose.
- Authentication: JWT, bcryptjs and HTTP-only cookies.
- Integration: REST APIs, Fetch API and Vite proxy.
- Testing: Vitest, Supertest and Postman.
- Version control: Git and GitHub.

## Database Models

### User

- _id
- name
- email
- passwordHash
- createdAt
- updatedAt

### Application

- _id
- userId
- company
- jobRole
- location
- applicationDate
- status
- jobLink
- notes
- createdAt
- updatedAt

API responses use id instead of _id.

Application dates use YYYY-MM-DD format.

## Authentication and Security

- JWT authentication with 24-hour expiration.
- HTTP-only cookies with SameSite=Lax.
- Secure cookies in HTTPS production environments.
- Trusted-origin validation for state-changing requests.
- Password hashing using bcryptjs.
- Backend-enforced application ownership.
- Password hashes and tokens excluded from response bodies.
- Input validation and centralized error handling.

## Implementation Status

All core application components have been implemented:

- React frontend.
- Express backend.
- MongoDB database integration.
- User and Application models.
- Authentication and authorization.
- Application CRUD APIs.
- Search and filtering APIs.
- Dashboard statistics API.
- Frontend-backend integration.

Detailed verification results are maintained in
README.md and DEVELOPMENT_LOG.md.

## Development Environment

- Operating system: Windows
- Editor: VS Code
- Node.js: v22.14.0
- npm: v11.2.0
- MongoDB: v8.2.2

Frontend:
http://localhost:3000

Backend:
http://localhost:5000

MongoDB:
mongodb://127.0.0.1:27017/careertrack

Trusted origin:
http://localhost:3000

## Technical Decisions

- JavaScript throughout the application.
- Separate frontend and backend directories.
- Local MongoDB instead of MongoDB Atlas.
- Native Fetch API for backend communication.
- JWT authentication using HTTP-only cookies.
- Limited scope focused on personal application tracking.
- AI-assisted development with independent verification.

## AI Development Tools

- Code0: Architecture, frontend cleanup, backend setup,
  database models and authentication.
- Codex and OpenRouter: Agents used through Code0.
- v0: Initial frontend generation.
- ChatGPT: Troubleshooting, documentation, application
  APIs and frontend-backend integration.

## Known Limitations

- Local MongoDB is required for the documented setup.
- Login rate limiting is not implemented.
- Immediate JWT revocation is not implemented.
- Production deployment is outside the assessment scope.

## Development Guidelines

- Preserve the existing frontend design.
- Avoid unnecessary dependencies and features.
- Validate inputs and enforce data isolation.
- Keep sensitive configuration in ignored .env files.
- Use a separate database for database integration tests.
- Document actual verification results.

## Documentation

- README.md: Project overview and setup instructions.
- ARCHITECTURE.md: Technical architecture and API contracts.
- DEVELOPMENT_LOG.md: Development activities and verification.
- screenshots/: Application screenshots.