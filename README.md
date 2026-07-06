# User Management API

A production-style **RESTful User Management API** built with **Node.js, Express, and MongoDB**, following the **MVC architecture**. Implements JWT-based authentication with refresh tokens, role-based access control (RBAC), input validation, and standard API security practices.

## Features

- **Authentication** — Register/login with hashed passwords (bcrypt), short-lived JWT access tokens + long-lived HTTP-only refresh token cookies
- **Token rotation & revocation** — `tokenVersion` field invalidates all outstanding refresh tokens on password change or logout
- **Role-Based Access Control** — `user` and `admin` roles enforced via middleware; admins get a separate set of user-management endpoints
- **Validation** — Request-level validation with `express-validator` (email format, password strength, field length limits)
- **Security hardening** — `helmet` (secure headers), `express-mongo-sanitize` (NoSQL injection protection), `express-rate-limit` (brute-force protection on auth routes), scoped CORS
- **Admin dashboard endpoints** — Paginated user listing with search (name/email) and role filtering
- **Centralized error handling** — Consistent JSON error responses; handles Mongoose validation errors, duplicate keys, and invalid ObjectIds
- **Soft delete** — Users can deactivate their own account; admins can permanently delete others
- **Clean MVC structure** — Clear separation of models, controllers, routes, and middleware

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JSON Web Tokens (access + refresh) |
| Validation | express-validator |
| Security | helmet, express-rate-limit, express-mongo-sanitize |

## Project Structure

```
user-management-api/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   └── userController.js      # Business logic for all user operations
├── middlewares/
│   ├── authMiddleware.js       # JWT verification + role-based authorization
│   ├── errorMiddleware.js      # Centralized error handling
│   └── validators.js           # Request validation rules
├── models/
│   └── user.js                 # Mongoose schema with password hashing
├── routes/
│   └── userRoutes.js           # API route definitions
├── utils/
│   ├── generateTokens.js       # Access/refresh token generation
│   └── seedAdmin.js            # Script to create an initial admin
├── server.js                   # App entry point
├── .env.example
└── package.json
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas connection string

### Installation

```bash
git clone <your-repo-url>
cd user-management-api
npm install
cp .env.example .env      # then fill in your own values
npm run seed               # optional: creates an initial admin account
npm run dev                 # starts with nodemon on http://localhost:5000
```

## API Endpoints

### Public
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users/register` | Create a new account |
| POST | `/api/users/login` | Log in, returns access token + refresh cookie |
| POST | `/api/users/refresh` | Get a new access token using the refresh cookie |

### Authenticated (any logged-in user)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users/logout` | Clear refresh token cookie |
| GET | `/api/users/profile` | Get own profile |
| PUT | `/api/users/profile` | Update own profile (name/phone/bio) |
| PUT | `/api/users/change-password` | Change password (invalidates all sessions) |
| DELETE | `/api/users/account` | Deactivate own account |

### Admin only
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users?page=&limit=&search=&role=` | List all users, paginated + searchable |
| GET | `/api/users/:id` | Get any user by ID |
| PUT | `/api/users/:id` | Update a user's role or active status |
| DELETE | `/api/users/:id` | Permanently delete a user |

All authenticated requests require:
```
Authorization: Bearer <accessToken>
```

## Example Request

**Register**
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Shiva Sharma","email":"shiva@example.com","password":"SecurePass123"}'
```

**Login**
```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"shiva@example.com","password":"SecurePass123"}'
```

## Security Notes
- Passwords are never returned in API responses (`select: false` on the schema field)
- Refresh tokens are stored in `httpOnly` cookies, not accessible to client-side JS
- Rate limiting is scoped specifically to `/register` and `/login` to blunt brute-force attempts
- Admins cannot delete their own account through the admin-delete endpoint (prevents accidental lockout)

## Possible Extensions
- Email verification & password-reset-via-email flow
- Refresh token stored server-side (Redis) for instant single-session revocation
- Dockerfile + docker-compose for one-command local setup
- Deployment to Render/Railway + MongoDB Atlas, with a live demo link and Postman collection linked here

## License
MIT
