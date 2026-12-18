import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { AxiosError } from "axios";
import api from "../api/axios";

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setDevResetUrl("");
    setSubmitting(true);

    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        devResetUrl?: string;
      }>("/auth/forgot-password", { email });

      setMessage(res.data.message);
      if (res.data.devResetUrl) {
        setDevResetUrl(res.data.devResetUrl);
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setError(axiosErr.response?.data?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Radial gradient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="bgGradient" cx="50%" cy="50%" r="70%">
              <stop offset="0%" stop-color="indigo-600" />
              <stop offset="100%" stop-color="purple-600" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#bgGradient)" />
          <circle cx="25" cy="25" r="20" fill="url(#bgGradient)" opacity="0.5" />
          <circle cx="75" cy="75" r="25" fill="url(#bgGradient)" opacity="0.3" />
        </svg>
      </div>

      <main className="relative z-10 min-h-screen flex items-center justify-center px-4 pb-12">
        {/* Glassmorphic container */}
        <div className="w-full max-w-md bg-slate-900/80 border border-slate-800/50 rounded-3xl p-8 md:p-10 glass-card backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col items-center gap-6">
            <KeyRound className="w-12 h-12 text-indigo-500" />
            <span className="text-lg font-bold text-indigo-400 uppercase tracking-wider mb-2">Code_RIR</span>
            <h1 className="text-3xl font-bold text-white">Reset Password</h1>
            <p className="text-slate-400 text-base text-center max-w-md">
              Enter your email to generate a secure password reset link
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <span className="text-sm text-red-300">{error}</span>
            </div>
          )}

          {message && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 space-y-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{message}</span>
              {devResetUrl && (
                <div className="pt-2 border-t border-emerald-500/20">
                  <p className="text-xs text-slate-300 mb-1">Dev Mode Reset Link:</p>
                  <a
                    href={devResetUrl}
                    className="text-xs text-indigo-400 underline break-all"
                  >
                    {devResetUrl}
                  </a>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                  autoComplete="email"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl transition shadow-lg shadow-indigo-500/20 cursor-pointer"
            >
              {submitting ? "Generating..." : "Send Reset Link"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Remembered your password?{" "}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
              Back to login
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};