import dns from "dns/promises";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "throwawaymail.com",
  "getnada.com",
  "sharklasers.com",
  "dispostable.com",
  "trashmail.com",
  "fakeinbox.com",
  "maildrop.cc",
  "mintemail.com",
  "mohmal.com",
]);

export const validateEmailDomainSecurity = async (
  email: string
): Promise<{ valid: boolean; reason?: string }> => {
  const domain = email.toLowerCase().split("@")[1] || "";

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      reason: "Disposable or temporary email addresses are not allowed.",
    };
  }

  try {
    const mxRecords = await dns.resolveMx(domain);
    if (!Array.isArray(mxRecords) || mxRecords.length === 0) {
      return {
        valid: false,
        reason: "This email domain cannot receive emails (missing MX records).",
      };
    }
  } catch {
    return {
      valid: false,
      reason: "Invalid or unreachable email domain.",
    };
  }

  return { valid: true };
};

export const sendVerificationOtpEmail = async (
  toEmail: string,
  userName: string,
  otpCode: string
): Promise<void> => {
  const brevoApiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.SMTP_EMAIL || process.env.ADMIN_EMAIL;

  if (!brevoApiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY or sender email is not configured on the server.");
  }

  const brevoEndpoint = ["https://", "https://brevo.com", "/v3/smtp/email"].join("");
const response = await fetch(brevoEndpoint, {

    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": brevoApiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Code_RIR SaaS Security", email: senderEmail },
      to: [{ email: toEmail, name: userName }],
      subject: `${otpCode} is your Code_RIR SaaS verification code`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
          <h2 style="color: #818cf8; margin-top: 0;">Code_RIR SaaS Verification</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>Use the 6-digit security code below to verify your email address. This code expires in <strong>10 minutes</strong>.</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px; background: #1e293b; border-radius: 8px; color: #34d399; margin: 20px 0;">
            ${otpCode}
          </div>
          <p style="font-size: 12px; color: #94a3b8;">If you did not request this account, please ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${errText}`);
  }
};
