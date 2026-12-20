# CareerTrack — System Architecture

## 1. Architecture Overview

CareerTrack follows a three-layer MERN stack architecture.

```text
Presentation Layer
React + Vite + Tailwind CSS
          |
          | REST APIs / Fetch API
          | Vite Development Proxy
          |
Application Layer
Node.js + Express.js
          |
          | Mongoose ODM
          |
Data Layer
MongoDB
```

The frontend handles user interaction and visualization.
The backend handles authentication, authorization, validation,
business logic and database operations.

## 2. Frontend Architecture

### Technologies

- React
- Vite
- JavaScript and JSX
- Tailwind CSS
- React Router
- React Context
- Recharts
- Lucide React

### Application Pages

| Page | Route | Access |
|---|---|---|
| Login | /login | Public |
| Register | /register | Public |
| Dashboard | /dashboard | Protected |
| My Applications | /applications | Protected |

### Frontend Services

| File | Responsibility |
|---|---|
| api.js | Shared HTTP request and error handling |
| authService.js | Authentication and session restoration |
| applicationService.js | Application CRUD, search and filtering |
| dashboardService.js | Dashboard statistics |

React Context maintains authenticated user state.

Protected routes prevent unauthenticated users from
accessing the dashboard and application management pages.

Application creation, viewing, editing and deletion
are handled through modal interfaces.

## 3. Backend Architecture

### Technologies

- Node.js
- Express.js
- Mongoose
- bcryptjs
- jsonwebtoken
- cookie-parser
- dotenv

### Backend Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   └── Application.js
│   ├── auth.js
│   ├── applications.js
│   ├── app.js
│   └── server.js
├── tests/
├── .env.example
└── package.json
```

### Responsibilities

| File | Responsibility |
|---|---|
| db.js | MongoDB connection |
| User.js | User schema and validation |
| Application.js | Application schema and validation |
| auth.js | Authentication routes and middleware |
| applications.js | Application and dashboard APIs |
| app.js | Express configuration and error handling |
| server.js | Database connection and server startup |

## 4. Database Design

MongoDB stores users and application records in
separate collections.

### User Model

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique user identifier |
| name | String | Required user name |
| email | String | Required, normalized and unique |
| passwordHash | String | Hashed password |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Modification timestamp |

Password hashes are excluded from public API responses.

### Application Model

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique application identifier |
| userId | ObjectId | Reference to application owner |
| company | String | Required company name |
| jobRole | String | Required job role |
| location | String | Optional location |
| applicationDate | Date | Application date, defaults to today |
| status | String | Approved application status |
| jobLink | String | Optional HTTP or HTTPS URL |
| notes | String | Optional application notes |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Modification timestamp |

### Database Relationship

```text
User
  |
  | One-to-Many
  |
Application
```

Each user can maintain multiple application records.

Each application belongs to exactly one user.

Application ownership is derived from the authenticated
user rather than a client-supplied user identifier.

## 5. Application Statuses

The following six statuses are supported:

- Applied
- Reviewed
- Response Received
- Shortlisted / Further Process
- Offer Received
- Rejected

The default status is Applied.

Users can change an application to any valid status.

## 6. REST API Design

### Authentication Endpoints

| Method | Endpoint | Authentication Required |
|---|---|---|
| POST | /api/auth/register | No |
| POST | /api/auth/login | No |
| POST | /api/auth/logout | No |
| GET | /api/auth/me | Yes |

### Application Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | List applications |
| GET | /api/applications/:id | Retrieve an application |
| POST | /api/applications | Create an application |
| PATCH | /api/applications/:id | Update an application |
| DELETE | /api/applications/:id | Delete an application |

All application endpoints require authentication.

### Dashboard and Health Endpoints

| Method | Endpoint | Authentication Required |
|---|---|---|
| GET | /api/dashboard/stats | Yes |
| GET | /api/health | No |

### Search and Filtering

The application listing endpoint supports optional
query parameters:

```text
GET /api/applications?search=developer&status=Applied
```

Search is case-insensitive and matches company names
or job roles.

Search and status filters can be combined.

Applications are sorted by creation date, newest first.

## 7. API Response Formats

### Authentication Response

Registration, login and session restoration return:

```json
{
  "user": {
    "id": "user_id",
    "name": "Example User",
    "email": "user@example.com"
  }
}
```

Logout returns HTTP 204 without a response body.

### Application Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

The data field contains an application object, an array
of applications or null, depending on the operation.

### Dashboard Response

```json
{
  "success": true,
  "data": {
    "totalApplications": 3,
    "statusCounts": {
      "Applied": 1,
      "Reviewed": 1,
      "Response Received": 0,
      "Shortlisted / Further Process": 0,
      "Offer Received": 1,
      "Rejected": 0
    },
    "recentApplications": []
  }
}
```

The dashboard returns counts for all six statuses
and up to five recently created applications.

### Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "company": "Company name is required"
  }
}
```

Field-level errors are included where applicable.

Some authentication errors return only a message field.

### HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful request without response body |
| 400 | Invalid request or validation failure |
| 401 | Authentication required or invalid credentials |
| 403 | Untrusted request origin |
| 404 | Resource not found |
| 409 | Duplicate email |
| 500 | Internal server error |

## 8. Authentication Workflow

### Registration

1. User submits name, email and password.
2. Backend validates the submitted information.
3. Password is hashed using bcryptjs.
4. User record is stored in MongoDB.
5. Frontend redirects the user to login.

### Login

1. User submits email and password.
2. Backend retrieves the matching user.
3. Password is verified against the stored hash.
4. Backend generates a JWT with 24-hour expiration.
5. JWT is stored in an HTTP-only cookie.
6. Frontend updates authentication state.
7. User is redirected to the dashboard.

### Protected Requests

1. Browser sends the authentication cookie.
2. Middleware verifies the JWT.
3. Backend retrieves the authenticated user.
4. Database operations are restricted to that user's records.
5. Backend returns the requested data.

### Logout

The backend clears the authentication cookie.
The frontend clears authentication state and redirects
the user to login.

## 9. Security and Validation

### Security Measures

- Password hashing using bcryptjs.
- JWT signature and expiration verification.
- HTTP-only authentication cookies.
- SameSite=Lax cookie configuration.
- Secure cookies in HTTPS production environments.
- Trusted-origin validation for state-changing requests.
- Backend-enforced application ownership.
- Sensitive configuration stored in environment variables.
- Password hashes and JWTs excluded from response bodies.

### Input Validation

- Required name, email and password.
- Valid email format.
- Minimum password length of eight characters.
- Maximum password size of 72 bytes.
- Required company and job role.
- Valid application date.
- Approved application status.
- Valid HTTP or HTTPS job link.
- Valid MongoDB resource identifiers.
- Allowed-field filtering for application updates.

Unauthorized access to another user's application
returns HTTP 404.

## 10. Frontend-Backend Integration

The frontend uses native Fetch API requests with
authentication credentials enabled.

The Vite development proxy forwards requests from:

```text
http://localhost:3000/api
```

To:

```text
http://127.0.0.1:5000/api
```

This allows the frontend and backend to communicate
through a consistent browser-facing origin.

## 11. Environment Configuration

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | JWT signing secret |
| NODE_ENV | Application environment |
| TRUSTED_ORIGIN | Approved frontend origin |

Local development configuration:

- Frontend port: 3000
- Backend port: 5000
- MongoDB port: 27017
- Database name: careertrack
- Trusted origin: http://localhost:3000

Sensitive values are stored in an ignored .env file.

The repository provides .env.example as a configuration
template.

## 12. Testing Strategy

### Automated Testing

Vitest and Supertest are used for backend testing.

Authentication tests cover:

- Registration and login.
- Session restoration and logout.
- Invalid credentials and authentication tokens.
- Trusted-origin validation.
- Invalid request handling.
- Database error handling.

### Functional Testing

Postman and browser testing are used to verify:

- Authentication workflows.
- Application CRUD operations.
- Search and filtering.
- Dashboard statistics.
- Database persistence.
- Cross-user data isolation.

Actual verification results are maintained in
README.md and DEVELOPMENT_LOG.md.

## 13. Known Limitations

- Local MongoDB is required for the documented setup.
- Login rate limiting is not implemented.
- JWTs are not immediately revoked on logout.
- Production hosting and reverse proxy configuration
  are outside the current assessment scope.

## 14. Design Decisions

- MERN stack selected to meet assessment requirements.
- JavaScript used consistently across frontend and backend.
- Local MongoDB selected due to Atlas free-tier constraints.
- React Context selected instead of additional state libraries.
- Native Fetch API selected to minimize dependencies.
- HTTP-only cookies selected for JWT storage.
- Separate frontend and backend directories improve
  maintainability and separation of responsibilities.
- Application scope limited to personal job tracking.