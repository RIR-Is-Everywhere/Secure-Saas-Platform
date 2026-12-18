import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, AlertCircle, Eye, EyeOff, KeyRound, Activity } from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";

export const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setError(axiosErr.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-x-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute -inset-20 rounded-full blur-3xl bg-indigo-600/20 opacity-70 animate-[rotateY_20s_linear]" />
        <div className="absolute top-1/3 left-1/4 bg-indigo-600/30 rounded-full blur-2xl opacity-60 animate-[rotate_40s_linear]" />
        <div className="absolute bottom-1/4 right-1/5 bg-emerald-500/20 rounded-full blur-2xl opacity-50 animate-[rotate_50s_linear]" />
      </div>

      <main className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          {/* Left: brand panel */}
          <div className="hidden lg:flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-900 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold tracking-wider text-white">Code_RIR</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight text-white mb-6">
              Enterprise-grade API infrastructure, simplified.
            </h2>
            <p className="text-slate-400 text-lg mb-10 max-w-md">
              Code_RIR secures your API keys with SHA-256 hashing, role-based access control, and real-time audit logging.
            </p>
            <ul className="space-y-5 mb-10">
              <li className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-indigo-400 mt-1 shrink-0" />
                <div>
                  <p className="text-white font-medium">SHA-256 hashed API keys</p>
                  <p className="text-slate-400 text-sm">Raw secrets are never persisted — even admins cannot see them.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Activity className="w-5 h-5 text-emerald-400 mt-1 shrink-0" />
                <div>
                  <p className="text-white font-medium">Real-time audit logging</p>
                  <p className="text-slate-400 text-sm">Every auth and workspace event logged with IP, timestamp, and status.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 mt-1 shrink-0" />
                <div>
                  <p className="text-white font-medium">Role-based access control</p>
                  <p className="text-slate-400 text-sm">USER and ADMIN roles with granular permissions.</p>
                </div>
              </li>
            </ul>
            <div className="flex flex-wrap gap-3">
              <span className="px-3 py-1.5 rounded-full text-xs text-indigo-300 bg-indigo-500/10 border border-indigo-500/20">x-CSRF-Token injection</span>
              <span className="px-3 py-1.5 rounded-full text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20">Cookie-based session</span>
            </div>
          </div>

          {/* Right: login card */}
          <div className="w-full max-w-md mx-auto">
            <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-10 shadow-2xl glass-card">
              <div className="flex flex-col items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-900 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <ShieldCheck className="w-7 h-7 text-white" />
                </div>
                <div className="text-center">
                  <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
                  <p className="text-slate-400 text-base">Sign in to your Code_RIR account</p>
                </div>
              </div>

              {error && (
                <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <span className="text-sm text-red-300">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="w-full space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-12 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-300">Password</label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-slate-500 hover:text-indigo-400 transition"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl transition shadow-lg shadow-indigo-500/20 cursor-pointer"
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                Don't have an account?{" "}
                <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
                  Create one
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
