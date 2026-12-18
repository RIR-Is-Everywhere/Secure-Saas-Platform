🛡️ VaultGuard SaaS — Security-First Full-Stack Platform





VaultGuard SaaS is a production-grade, security-first multi-tenant Software-as-a-Service (SaaS) platform engineered by Robyetul Islam. Built from the ground up following OWASP Top 10 security best practices, it provides cryptographic API key management, an external x-api-key verification gateway, role-based access control (RBAC), and real-time security audit logging.

👨‍💻 Author & Branding

• Architected & Developed by: Robyetul Islam
• Portfolio: https://robyetul-islam.vercel.app/
• Live Demo: (Add your Vercel URL after deployment)

🔐 Core Security Architecture (OWASP Top 10 Hardened)

• Memory-Hard Password Hashing: Passwords are hashed using Argon2id (64MB memory cost, 3 iterations) with automatic salting; sensitive fields (password, passwordResetToken) are strictly excluded from default queries (select: false).
• XSS-Proof Session Management: Authentication JWTs are delivered exclusively via HttpOnly, Secure, and SameSite cookies rather than localStorage or sessionStorage.
• Stateless CSRF Mitigation: Custom Double-Submit Cookie middleware verifying the csrf_token cookie against the X-CSRF-Token request header using constant-time crypto.timingSafeEqual comparisons.
• SHA-256 API Key Vault & Gateway: Generates high-entropy API keys (sk_live_...), displays the raw secret only once upon creation, and stores strictly irreversible SHA-256 hashes in MongoDB.
• Injection & Payload Hardening: Strict schema validation using Zod on all endpoints, global Mongoose sanitizeFilter to block NoSQL injection operators ($ne, $gt), Helmet HTTP security headers, and 10KB JSON payload limits.
• Brute-Force & DoS Protection: Multi-tier rate limiting (express-rate-limit) and automatic temporary account lockout after 5 consecutive failed login attempts.
• RBAC & IDOR Prevention: Server-side role middleware (protect, restrictTo("admin")), object-level ownership checks ({ _id, userId }), and administrator self-lockout protection.

✨ Key SaaS Features

1. Cryptographic API Key Vault: Create, monitor usage analytics (usageCount, lastUsedAt), copy multi-language integration snippets (cURL, JavaScript, Python), and revoke keys with confirmation modals.
2. External API Authentication Gateway (POST /api/v1/gateway/verify): Authenticates machine-to-machine requests via x-api-key headers and tracks real-time request counts.
3. Server-Side Subscription Quota Enforcement: Enforces resource limits across tiers (Free: 2 keys, Pro: 10 keys, Enterprise: 50 keys).
4. Real-Time Security Audit Logs: Records authentication events, failed login attempts, plan upgrades, and key lifecycle changes with client IP addresses and timestamps.
5. Admin Control Panel: Dedicated RBAC-protected interface to manage users, roles, and account suspension status.

🛠️ Tech Stack

• Frontend: React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide Icons
• Backend: Node.js, Express 5, TypeScript, Zod, Argon2, JSON Web Token
• Database: MongoDB Atlas & Mongoose ODM

🚀 Local Installation & Setup


1. Clone the Repository

bash
git clone https://github.com/YOUR_USERNAME/vaultguard-secure-saas.git
cd vaultguard-secure-saas
Use code with caution.

2. Backend Setup

bash
cd backend
cp .env.example .env
# Update MONGODB_URI and JWT_SECRET inside .env
npm install
npm run dev
Use code with caution.

3. Frontend Setup

bash
cd frontend
cp .env.example .env
npm install
npm run dev
Use code with caution.

4. Run Automated OWASP Security Suite

With the backend server running on http://localhost:5000:
bash
cd backend
npx tsx tests/security.test.ts
Use code with caution.
📂 Project Structure

Show Code
Download diagram SVG

📡 API Endpoints Reference


Method	Endpoint	Protection	Description
GET
	/api/v1/csrf-token	Public	Issues Double-Submit csrf_token cookie
POST
	/api/v1/auth/register	Rate Limit + Zod	Registers user with Argon2id password hash
POST
	/api/v1/auth/login	Rate Limit + Lockout	Authenticates user & sets HttpOnly JWT cookie
POST
	/api/v1/auth/logout	CSRF Token	Clears authentication cookie
GET
	/api/v1/auth/me	JWT Cookie	Returns current authenticated user profile
PATCH
	/api/v1/users/plan	JWT + CSRF	Updates subscription tier (free, pro, enterprise)
GET
	/api/v1/workspace/keys	JWT Cookie	Lists user's SHA-256 hashed API keys & usage stats
POST
	/api/v1/workspace/keys	JWT + CSRF + Quota	Generates new API key enforcing plan limits
DELETE
	/api/v1/workspace/keys/:id	JWT + CSRF + IDOR	Revokes user-owned API key
GET
	/api/v1/workspace/audit-logs	JWT Cookie	Fetches user's real-time security audit trail
POST
	/api/v1/gateway/verify	x-api-key Header	Authenticates external machine-to-machine requests
GET
	/api/v1/admin/users	JWT + Admin RBAC	Lists all platform users (Admin only)


🔑 Environment Variables


Backend (backend/.env)

env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_64_char_cryptographic_secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
Use code with caution.

Frontend (frontend/.env)

env
VITE_API_BASE_URL=http://localhost:5000/api/v1
Use code with caution.

📄 License

© 2026 Robyetul Islam. All rights reserved.