import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Shield, Folder, BarChart3, TrendingUp, Palette, ShieldCheck, KeyRound, Activity, Link as LucideLink, ExternalLink } from "lucide-react";

const FEATURES = [
  { id: "api-keys", icon: Shield, title: "SHA-256 Hashed API Keys", desc: "Keys are hashed server-side. Even admins never see your raw secret." },
  { id: "rbac", icon: Folder, title: "Role-Based Access Control", desc: "USER and ADMIN roles with granular permissions. Self-modification blocked for your own account." },
  { id: "audit-logs", icon: BarChart3, title: "Real-Time Audit Logging", desc: "Every auth and workspace event logged with IP, timestamp, and success/failure status." },
  { id: "gateway", icon: TrendingUp, title: "Gateway Verification", desc: "Test API keys against /gateway/verify endpoint with x-api-key header." },
  { id: "tiers", icon: LucideLink, title: "Subscription Tiers", desc: "Free, Pro, and Enterprise plans with increasing API key quotas and features." },
  { id: "dev-integration", icon: Palette, title: "Developer Integration", desc: "Copy production-ready cURL, JavaScript, and Python snippets for authentication." },
];

const PLANS: { id: "free" | "pro" | "enterprise"; title: string; price: string; desc: string; badge: string }[] = [
  { id: "free", title: "Free Starter", price: "$0/mo", desc: "Up to 2 hashed API keys", badge: "Basic" },
  { id: "pro", title: "Pro Builder", price: "$19/mo", desc: "Up to 10 hashed API keys", badge: "Pro" },
  { id: "enterprise", title: "Enterprise", price: "$49/mo", desc: "Up to 50 hashed API keys", badge: "Enterprise" },
];

export const LandingPage = () => {
  const [selectedPlan, setSelectedPlan] = useState<"free" | "pro" | "enterprise" | null>(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Radial gradient background with glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-black/60">
          <div className="absolute -inset-20 rounded-full blur-3xl bg-indigo-600/20 opacity-70 animate-[rotateY_20s_linear]"></div>
          <div className="absolute top-1/3 left-1/4 bg-indigo-600/30 rounded-full blur-2xl opacity-60 animate-[rotate_40s_linear]"></div>
          <div className="absolute bottom-1/4 right-1/5 bg-emerald-500/20 rounded-full blur-2xl opacity-50 animate-[rotate_50s_linear]"></div>
        </div>
        <div className="absolute inset-0">
          <svg className="absolute inset-0 w-full h-full overflow-hidden" viewBox="0 0 1000 1000">
            <path
              className="fill-none stroke-indigo-600/30 stroke-width-2"
              d="M100 500 Q500 100 900 500 Q500 900 100 500"
              style={{ strokeDasharray: '1000', strokeDashoffset: '-1000', animation: 'dash 8s linear infinite' }}
            />
          </svg>
        </div>
      </div>

      {/* Glassmorphic Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-indigo-400" />
            <span className="font-bold text-xl tracking-wider text-white">Code_RIR</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <RouterLink to="#features" className="text-slate-300 hover:text-indigo-300 transition font-medium">Features</RouterLink>
            <RouterLink to="#plans" className="text-slate-300 hover:text-indigo-300 transition font-medium">Pricing</RouterLink>
            <RouterLink to="/login" className="bg-indigo-600 px-4 py-2 rounded-lg text-sm font-medium text-white hover:bg-indigo-500 transition">Login</RouterLink>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-24 md:py-32 px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
                Secure API Infrastructure<br/>for Modern Teams
              </h1>
              <p className="text-slate-400 text-lg mb-8 max-w-xl">
                Enterprise-grade API key management with SHA-256 hashing, role-based access control, and real-time audit logging.
                Deploy securely. Scale confidently.
              </p>
              <div className="flex flex-wrap gap-3">
                {FEATURES.slice(0, 3).map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm text-indigo-300 hover:text-indigo-400 transition"
                  >
                    <f.icon className="w-3.5 h-3.5" />
                    <span>{f.title}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <button
                  onClick={() => setSelectedPlan("free")}
                  className="bg-indigo-600 px-6 py-3 rounded-xl text-lg font-medium text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20"
                >
                  Start Free
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Security Architecture</h2>
                <div className="space-y-4 text-slate-400 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-medium text-white shrink-0"></div>
                    <span>SHA-256 hashed storage — raw keys never persisted</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center font-medium text-white shrink-0"></div>
                    <span>RBAC with self-modification protection</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center font-medium text-white shrink-0"></div>
                    <span>Real-time audit logging with IP tracking</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-medium text-white shrink-0"></div>
                    <span>x-CSRF-Token injection for state-changing requests</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 md:py-32 px-6 md:px-8 bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Platform Features</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Everything you need to secure your API infrastructure</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500 transition-colors duration-300 group"
              >
                <f.icon className="w-10 h-10 text-indigo-400 mb-4 group-hover:text-indigo-300 transition" />
                <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="plans" className="py-24 md:py-32 px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Pricing Plans</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Choose the tier that fits your team's needs</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLANS.map((p) => (
              <div
                key={p.id}
                className={`bg-slate-900 border rounded-3xl p-8 md:p-10 transition-all duration-300 ${
                  selectedPlan === p.id
                    ? "border-indigo-600 shadow-2xl shadow-indigo-500/20"
                    : "border-slate-800"
                }`}
              >
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-3xl font-bold text-white">{p.price}</span>
                  <span className="text-base font-medium text-slate-500">{p.badge}</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{p.title}</h3>
                <p className="text-slate-400 mb-6">{p.desc}</p>
                <ul className="space-y-3 text-slate-400 text-sm mb-8">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span>SHA-256 hashed key storage</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <KeyRound className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                    <span>Role-based access control</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Activity className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <span>Real-time audit logging</span>
                  </li>
                </ul>
                <button
                  onClick={() => setSelectedPlan(p.id === "free" ? null : p.id)}
                  className={`w-full py-3 rounded-xl text-lg font-medium text-white transition ${
                    selectedPlan === p.id ? "bg-indigo-100 text-indigo-900" : "bg-indigo-600 hover:bg-indigo-500"
                  }`}
                >
                  {selectedPlan === p.id ? "Selected" : "Select Plan"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32 px-6 md:px-8 bg-slate-950">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Ready to Secure Your APIs?</h2>
          <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of teams protecting their API infrastructure with Code_RIR.
            Your keys are hashed, your access is controlled, and your actions are logged.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setSelectedPlan("free")}
              className="bg-indigo-600 px-8 py-4 rounded-xl text-lg font-medium text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20"
            >
              Get Started Free
            </button>
            <button
              onClick={() => setSelectedPlan("pro")}
              className="bg-indigo-600/50 px-8 py-4 rounded-xl text-lg font-medium text-indigo-300 hover:bg-indigo-700 transition"
            >
              View Pro Features
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-800/50 bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <h4 className="font-bold text-white mb-4">Code_RIR</h4>
              <p className="text-slate-400 text-sm">Enterprise-grade API key management with SHA-256 hashing and real-time audit logging.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#features" className="hover:text-indigo-300 transition">Features</a></li>
                <li><a href="#plans" className="hover:text-indigo-300 transition">Pricing</a></li>
                <li><a href="/login" className="hover:text-indigo-300 transition">Login</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="/docs" className="hover:text-indigo-300 transition">Documentation</a></li>
                <li><a href="/api" className="hover:text-indigo-300 transition">API Reference</a></li>
                <li><a href="/security" className="hover:text-indigo-300 transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="/about" className="hover:text-indigo-300 transition">About</a></li>
                <li><a href="/careers" className="hover:text-indigo-300 transition">Careers</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800/50 flex flex-col sm:flex-row justify-center gap-4 text-slate-500 text-sm">
            <span>© 2026 Robyetul Islam. All rights reserved.</span>
            <a
              href="https://robyetul-islam.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 transition font-medium"
            >
              Built by Robyetul Islam <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};