# 🛡️ VaultGuard SaaS

### Security-First Multi-Tenant API Key Management Platform

\<p align="center">   \<strong>Built with Security • Designed for Scalability • Engineered for Reliability\</strong> \</p>

\<p align="center">   \<a href="[https://code-rir-saas-platform.vercel.app/](https://code-rir-saas-platform.vercel.app/)">\<strong>🚀 Live Demo\</strong>\</a> •   \<a href="[https://github.com/YOUR_USERNAME/vaultguard-secure-saas](https://github.com/YOUR_USERNAME/vaultguard-secure-saas)">\<strong>📂 Source Code\</strong>\</a> •   \<a href="[https://robyetulislam.vercel.app/](https://robyetulislam.vercel.app/)">\<strong>👨‍💻 Portfolio\</strong>\</a> \</p>

---

## 📌 Overview

**VaultGuard SaaS** is a security-first, multi-tenant Software-as-a-Service (SaaS) platform designed to provide secure API key management, authentication, access control, and real-time security monitoring.

Architected and developed by **Robyetul Islam**, the platform implements industry-standard security practices inspired by the **OWASP Top 10** to protect user accounts, sensitive credentials, and API resources.

The system features cryptographically hashed API keys, an external API authentication gateway, Role-Based Access Control (RBAC), CSRF protection, subscription-based resource limits, and comprehensive security audit logging.

🔗 **Live Application:** [https://code-rir-saas-platform.vercel.app/](https://code-rir-saas-platform.vercel.app/)

---

## ✨ Key Features

### 🔐 Authentication & Account Security

- Secure user registration and login.
- Argon2id password hashing with automatic salting.
- JWT-based authentication using HttpOnly cookies.
- Secure cookie configuration (Secure, SameSite).
- Double-Submit Cookie CSRF protection.
- Automatic account lockout after repeated failed login attempts.
- Multi-layer authentication rate limiting.

### 🔑 Cryptographic API Key Management

- Generate high-entropy API keys with `sk_live_` prefixes.
- Store only irreversible SHA-256 hashes in MongoDB.
- Display raw API secrets only once during creation.
- Monitor API key usage and request statistics.
- Track `usageCount` and `lastUsedAt`.
- Revoke API keys securely.
- Generate integration examples for cURL, JavaScript, and Python.

### 🌐 External API Authentication Gateway

- Dedicated `POST /api/v1/gateway/verify` endpoint.
- Machine-to-machine authentication using `x-api-key` headers.
- Secure API key hash verification.
- Request usage tracking and analytics.

### 👥 Multi-Tenant Architecture & RBAC

- User-specific workspace isolation.
- Role-Based Access Control (Admin/User).
- Server-side authorization middleware.
- Object-level ownership verification.
- IDOR prevention through ownership checks.
- Administrator self-lockout protection.

### 💳 Subscription & Quota Management

Server-side resource enforcement based on subscription tiers.

| Subscription | Maximum API Keys |
| ------------ | ---------------: |
| Free         |                2 |
| Pro          |               10 |
| Enterprise   |               50 |

### 📊 Security Audit Logging

- Authentication and logout events.
- Failed login attempts.
- API key creation and revocation.
- Subscription changes.
- Client IP addresses and timestamps.
- User-specific security activity history.

### 🛠️ Admin Control Panel

- View and manage registered users.
- Manage user roles.
- Suspend and manage accounts.
- Restricted access through administrator authorization.

---

## 🛡️ Security Architecture

VaultGuard follows a defense-in-depth security approach.

| Security Layer             | Implementation                                |
| -------------------------- | --------------------------------------------- |
| Password Security          | Argon2id (64 MB, 3 iterations)                |
| Authentication             | JWT + HttpOnly Cookies                        |
| CSRF Protection            | Double-Submit Cookie + Timing-Safe Comparison |
| API Key Security           | SHA-256 Hashing                               |
| Input Validation           | Zod Schema Validation                         |
| NoSQL Injection Protection | Mongoose `sanitizeFilter`                     |
| HTTP Security              | Helmet                                        |
| Request Protection         | Express Rate Limiting                         |
| Account Protection         | Automatic Login Lockout                       |
| Authorization              | RBAC + Ownership Checks                       |
| Payload Protection         | 10 KB JSON Limit                              |

**Security principles:**

- Never store plaintext passwords or API secrets.
- Never expose authentication tokens through browser localStorage.
- Validate and sanitize incoming request data.
- Enforce authorization on the backend.
- Verify resource ownership before performing sensitive operations.
- Apply rate limits to sensitive endpoints.

---

## 🛠️ Technology Stack

**Frontend**

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide Icons

**Backend**

- Node.js
- Express 5
- TypeScript
- Zod
- Argon2
- JSON Web Token

**Database & Infrastructure**

- MongoDB Atlas
- Mongoose ODM
- Vercel

---

## 📡 API Documentation

Base URL:

`/api/v1`

| Method | Endpoint                | Access               | Description                    |
| ------ | ----------------------- | -------------------- | ------------------------------ |
| GET    | `/csrf-token`           | Public               | Issues CSRF token              |
| POST   | `/auth/register`        | Public + Rate Limit  | Registers a new user           |
| POST   | `/auth/login`           | Public + Rate Limit  | Authenticates user             |
| POST   | `/auth/logout`          | Authenticated + CSRF | Logs out user                  |
| GET    | `/auth/me`              | Authenticated        | Retrieves current profile      |
| PATCH  | `/users/plan`           | Authenticated + CSRF | Updates subscription           |
| GET    | `/workspace/keys`       | Authenticated        | Lists API keys                 |
| POST   | `/workspace/keys`       | Authenticated + CSRF | Generates API key              |
| DELETE | `/workspace/keys/:id`   | Authenticated + CSRF | Revokes API key                |
| GET    | `/workspace/audit-logs` | Authenticated        | Retrieves audit logs           |
| POST   | `/gateway/verify`       | API Key              | Verifies external API requests |
| GET    | `/admin/users`          | Admin Only           | Lists platform users           |

---

## 🚀 Getting Started

Follow these instructions to run VaultGuard locally.

### Prerequisites

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/vaultguard-secure-saas.git

cd vaultguard-secure-saas
```

### 2. Backend Configuration

```bash
cd backend

npm install
```

Create a `.env` file using `.env.example`.

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_64_char_cryptographic_secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Configuration

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

### 4. Access the Application

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:5000](http://localhost:5000)

---

## 🧪 Security Testing

VaultGuard includes an automated security test suite.

With the backend running, execute:

```bash
cd backend

npx tsx tests/security.test.ts
```

The security suite is intended to validate critical authentication, authorization, and API protection workflows.

---

## 📂 Project Structure

```text
vaultguard-secure-saas/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── contexts/
│   │   └── App.tsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.ts
│   ├── tests/
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## ⚙️ Environment Variables

### Backend

| Variable         | Description                         |
| ---------------- | ----------------------------------- |
| `NODE_ENV`       | Application environment             |
| `PORT`           | Backend server port                 |
| `MONGODB_URI`    | MongoDB connection string           |
| `JWT_SECRET`     | Cryptographically secure JWT secret |
| `JWT_EXPIRES_IN` | JWT expiration duration             |
| `CORS_ORIGIN`    | Allowed frontend origin             |

### Frontend

| Variable            | Description          |
| ------------------- | -------------------- |
| `VITE_API_BASE_URL` | Backend API base URL |

**Important:** Never commit `.env` files, database credentials, JWT secrets, or private API keys to GitHub.

---

## 🎯 Engineering Goals

VaultGuard was developed to demonstrate practical knowledge of:

- Secure full-stack application development.
- Backend architecture and API design.
- Authentication and authorization systems.
- Cryptographic credential management.
- Multi-tenant SaaS architecture.
- Database security and data isolation.
- OWASP-inspired application security.
- Automated security testing.
- Production-oriented software engineering.

---

## 👨‍💻 Author

**Robyetul Islam**

Full-Stack Developer | AI & Machine Learning Enthusiast | Software Quality Assurance

- **Portfolio:** [https://robyetul-islam.vercel.app/](https://robyetul-islam.vercel.app/)
- **GitHub:** [https://github.com/RIR-Is-Everywhere](https://github.com/RIR-Is-Everywhere)
- **LinkedIn:** [https://www.linkedin.com/in/robyetul-islam/](https://www.linkedin.com/in/robyetul-islam/)

---

## 📄 License

© 2026 Robyetul Islam. All rights reserved.

---

\<p align="center">
&#x20; \<strong>Built with ❤️ by Code_RIR\</strong>
&#x20; \<br/>
&#x20; \<sub>Engineering secure digital experiences, one line of code at a time.\</sub>
\</p>
