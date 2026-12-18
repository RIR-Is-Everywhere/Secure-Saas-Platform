/// <reference types="node" />

const BASE_URL = "http://localhost:5000/api/v1";

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

const record = (name: string, passed: boolean, details: string) => {
  results.push({ name, passed, details });
};

async function runSecurityTests() {
  console.log("🛡️  Running OWASP Security Verification Suite...\n");

  // 1. Helmet Security Headers Check
  const healthRes = await fetch(`${BASE_URL}/health`);
  const xContentType = healthRes.headers.get("x-content-type-options");
  const xFrame = healthRes.headers.get("x-frame-options");
  record(
    "1. Helmet Security Headers",
    xContentType === "nosniff" && Boolean(xFrame),
    `X-Content-Type-Options=${xContentType}, X-Frame-Options=${xFrame}`
  );

  // 2. NoSQL Injection Attempt on Login
  const nosqlRes = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: { $ne: null }, password: { $gt: "" } }),
  });
  record(
    "2. NoSQL Injection Protection",
    nosqlRes.status === 400,
    `Expected 400 Bad Request, got ${nosqlRes.status}`
  );

  // 3. Register Fresh User & Verify Sensitive Data Is Not Exposed
  const testEmail = `sec_test_${Date.now()}@example.com`;
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Security Tester",
      email: testEmail,
      password: "ValidPassword123!",
    }),
  });
  const regJson = await regRes.json();
  const rawSetCookie = regRes.headers.get("set-cookie") || "";
  const hasPasswordField = JSON.stringify(regJson).includes("password");
  record(
    "3. Sensitive Data & HttpOnly Cookie",
    regRes.status === 201 && !hasPasswordField && rawSetCookie.toLowerCase().includes("httponly"),
    `Status=${regRes.status}, PasswordExposed=${hasPasswordField}, HttpOnly=${rawSetCookie.toLowerCase().includes("httponly")}`
  );

  // Extract access_token cookie
  const accessCookie = rawSetCookie.split(";")[0] || "";

  // 4. CSRF Protection Test (Missing X-CSRF-Token Header)
  const csrfFailRes = await fetch(`${BASE_URL}/users/plan`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: accessCookie,
    },
    body: JSON.stringify({ plan: "pro" }),
  });
  record(
    "4. CSRF Attack Mitigation",
    csrfFailRes.status === 403,
    `Expected 403 Forbidden without CSRF token, got ${csrfFailRes.status}`
  );

  // 5. Broken Access Control / RBAC Test (Regular user accessing Admin endpoint)
  const rbacRes = await fetch(`${BASE_URL}/admin/users`, {
    method: "GET",
    headers: { Cookie: accessCookie },
  });
  record(
    "5. RBAC Admin Endpoint Protection",
    rbacRes.status === 403,
    `Expected 403 Forbidden for regular user, got ${rbacRes.status}`
  );

  // Summary Report
  console.table(results);

  const allPassed = results.every((r) => r.passed);
  if (allPassed) {
    console.log("\n✅ ALL OWASP SECURITY TESTS PASSED!");
  } else {
    console.error("\n❌ SOME SECURITY TESTS FAILED!");
    process.exit(1);
  }
}

runSecurityTests().catch((err) => {
  console.error("Test runner error:", err);
  process.exit(1);
});
