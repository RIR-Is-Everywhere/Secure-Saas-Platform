import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LogOut,
  KeyRound,
  Activity,
  Sparkles,
  UserCheck,
  ShieldAlert,
  Copy,
  Check,
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle2,
  Terminal,
  Play,
  BarChart3,
  Search,
  Download,
} from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { CodeSnippets } from "../components/CodeSnippets";
import { OneTimeSecretBox } from "../components/OneTimeSecretBox";
import { ConfirmModal } from "../components/ConfirmModal";
import type { AuthResponse, SubscriptionPlan } from "../types/auth.types";
import { ServicesPlayground } from "../components/ServicesPlayground";

interface ApiKeyItem {
  id: string;
  name: string;
  keyPrefix: string;
  usageCount: number;
  lastUsedAt?: string;
  createdAt: string;
}

interface AuditLogItem {
  id: string;
  action: string;
  status: "SUCCESS" | "FAILURE";
  ipAddress: string;
  details?: string;
  createdAt: string;
}

type ActiveTab = "vault" | "audit" | "billing" | "settings";

const PLANS: { id: SubscriptionPlan; title: string; price: string; desc: string }[] = [
  { id: "free", title: "Free Starter", price: "$0/mo", desc: "Up to 2 hashed API keys" },
  { id: "pro", title: "Pro Builder", price: "$19/mo", desc: "Up to 10 hashed API keys" },
  { id: "enterprise", title: "Enterprise", price: "$49/mo", desc: "Up to 50 hashed API keys" },
];

export const DashboardPage = () => {
  const { user, logout, updateUserState } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ActiveTab>("vault");
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [keyLimit, setKeyLimit] = useState<number>(2);
  const [newKeyName, setNewKeyName] = useState("");
  const [generatedRawKey, setGeneratedRawKey] = useState("");
  const [copied, setCopied] = useState(false);

  const [revokeTarget, setRevokeTarget] = useState<ApiKeyItem | null>(null);

  const [testApiKey, setTestApiKey] = useState("");
  const [gatewayOutput, setGatewayOutput] = useState("");
  const [testingKey, setTestingKey] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [logSearch, setLogSearch] = useState("");
  const [logFilter, setLogFilter] = useState<"ALL" | "SUCCESS" | "FAILURE">("ALL");

  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const loadWorkspaceData = async () => {
    try {
      const [keysRes, logsRes] = await Promise.all([
        api.get<{ success: boolean; data: { limit: number; keys: ApiKeyItem[] } }>("/workspace/keys"),
        api.get<{ success: boolean; data: { logs: AuditLogItem[] } }>("/workspace/audit-logs"),
      ]);
      setKeys(keysRes.data.data.keys);
      setKeyLimit(keysRes.data.data.limit);
      setAuditLogs(logsRes.data.data.logs);
    } catch {
      // Handled gracefully
    }
  };

  const totalRequests = keys.reduce((sum, item) => sum + (item.usageCount || 0), 0);
  const quotaPercent = Math.min(100, Math.round((keys.length / Math.max(1, keyLimit)) * 100));

  const filteredLogs = auditLogs.filter((log) => {
    const matchesStatus = logFilter === "ALL" || log.status === logFilter;
    const query = logSearch.toLowerCase();
    const matchesQuery =
      log.action.toLowerCase().includes(query) ||
      (log.details || "").toLowerCase().includes(query) ||
      log.ipAddress.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCreateKey = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setGeneratedRawKey("");
    setLoading(true);
    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        data: { rawKey: string; key: ApiKeyItem };
      }>("/workspace/keys", { name: newKeyName });
      setGeneratedRawKey(res.data.data.rawKey);
      setTestApiKey(res.data.data.rawKey);
      setNewKeyName("");
      setStatusMsg(res.data.message);
      await loadWorkspaceData();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(axiosErr.response?.data?.message || "Failed to generate API key.");
    } finally {
      setLoading(false);
    }
  };

  const confirmRevokeKey = async () => {
    if (!revokeTarget) return;
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await api.delete<{ success: boolean; message: string }>(
        `/workspace/keys/${revokeTarget.id}`
      );
      setStatusMsg(res.data.message);
      setRevokeTarget(null);
      await loadWorkspaceData();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(axiosErr.response?.data?.message || "Failed to revoke API key.");
      setRevokeTarget(null);
    }
  };

  const handleTestGateway = async (e: FormEvent) => {
    e.preventDefault();
    setGatewayOutput("");
    setTestingKey(true);
    try {
      const res = await api.post(
        "/gateway/verify",
        {},
        { headers: { "x-api-key": testApiKey.trim() } }
      );
      setGatewayOutput(JSON.stringify(res.data, null, 2));
      await loadWorkspaceData();
    } catch (err) {
      const axiosErr = err as AxiosError;
      setGatewayOutput(
        JSON.stringify(
          axiosErr.response?.data || { success: false, message: "Gateway request failed" },
          null,
          2
        )
      );
    } finally {
      setTestingKey(false);
    }
  };

  const handleCopyKey = async () => {
    await navigator.clipboard.writeText(generatedRawKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlanChange = async (plan: SubscriptionPlan) => {
    if (plan === user?.plan) return;
    setErrorMsg("");
    setStatusMsg("");
    setLoading(true);
    try {
      const res = await api.patch<AuthResponse>("/users/plan", { plan });
      updateUserState(res.data.data.user);
      setStatusMsg(res.data.message || "Plan updated.");
      await loadWorkspaceData();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(axiosErr.response?.data?.message || "Failed to update plan.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setLoading(true);
    try {
      const res = await api.patch<AuthResponse>("/users/profile", { name });
      updateUserState(res.data.data.user);
      setStatusMsg(res.data.message || "Profile updated.");
      await loadWorkspaceData();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(axiosErr.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setLoading(true);
    try {
      const res = await api.patch<{ success: boolean; message: string }>(
        "/auth/change-password",
        { currentPassword, newPassword }
      );
      setStatusMsg(res.data.message);
      setCurrentPassword("");
      setNewPassword("");
      await loadWorkspaceData();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(axiosErr.response?.data?.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportLogs = () => {
    const csvContent = [
      ["ID", "Action", "Status", "IP", "Details", "Created At"],
      ...auditLogs.map((log) => [
        log.id,
        log.action,
        log.status,
        log.ipAddress,
        log.details || "",
        log.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      <ConfirmModal
        isOpen={Boolean(revokeTarget)}
        title="Revoke API Key?"
        description={`Are you sure you want to revoke "${revokeTarget?.name}"? External apps using this key will lose access immediately.`}
        confirmLabel="Yes, Revoke Key"
        onConfirm={confirmRevokeKey}
        onCancel={() => setRevokeTarget(null)}
      />

      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-5 flex flex-col justify-between">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <ShieldCheck className="w-7 h-7 text-indigo-400" />
            <span className="font-bold text-lg text-white">Code_RIR</span>
          </Link>

          <nav className="space-y-1.5 text-sm">
            {(["vault", "audit", "billing", "settings"] as const).map((tab) => {
              const labels = {
                vault: { text: "API Key Vault", Icon: KeyRound },
                audit: { text: "Security Audit Logs", Icon: Activity },
                billing: { text: "Subscription Plans", Icon: Sparkles },
                settings: { text: "Account & Security", Icon: UserCheck },
              };
              const { text, Icon } = labels[tab];
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition cursor-pointer ${
                    activeTab === tab
                      ? "bg-indigo-600 text-white font-medium"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{text}</span>
                </button>
              );
            })}
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition mt-4 border border-amber-500/20"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Admin Panel</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 mt-6">
          <div className="mb-3 px-2">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 uppercase">
              {user?.role} - {user?.plan || "free"} Plan
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-500 text-center mt-6 uppercase tracking-wider">
          © 2026 Robyetul Islam. All rights reserved.
        </p>
      </aside>

      <main className="flex-1 p-6 md:p-10 max-w-5xl space-y-6">
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {statusMsg && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-400 text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {activeTab === "vault" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>Active API Keys</span>
                  <KeyRound className="w-4 h-4 text-indigo-400" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {keys.length} <span className="text-sm font-normal text-slate-400">/ {keyLimit}</span>
                </p>
                <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2.5 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{ width: `${quotaPercent}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>Total Gateway Requests</span>
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-white">{totalRequests}</p>
                <p className="text-xs text-emerald-400 mt-1.5">Authenticated via SHA-256</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>Recorded Audit Events</span>
                  <Activity className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-bold text-white">{auditLogs.length}</p>
                <p className="text-xs text-slate-400 mt-1.5 uppercase">{user?.plan || "free"} Tier Active</p>
              </div>
            </div>


            <form
              onSubmit={handleCreateKey}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                minLength={2}
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="Key label (e.g., Production Backend)"
                className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Generate API Key</span>
              </button>
            </form>

            {generatedRawKey && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <p className="text-xs font-semibold text-amber-300">
                  Copy your secret key now. It will never be displayed again:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-2.5 rounded bg-slate-950 text-emerald-400 text-xs font-mono break-all">
                    {generatedRawKey}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
              {keys.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">No API keys generated yet.</div>
              ) : (
                keys.map((k) => (
                  <div key={k.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <p className="font-medium text-white text-sm">{k.name}</p>
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-xs font-mono">
                          Requests: {k.usageCount || 0}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-slate-400 mt-1">
                        {k.keyPrefix} - Created {new Date(k.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => setRevokeTarget(k)}
                      className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 bg-red-500/10 px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  </div>
                ))
              )}
            </div>

            <CodeSnippets apiKey={generatedRawKey || testApiKey} />
            <OneTimeSecretBox />
                    <ServicesPlayground
                    apiKey={testApiKey}
                    onApiKeyChange={setTestApiKey}
                    onSuccessRequest={loadWorkspaceData}
/>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="text-base font-semibold text-white">Live API Gateway Playground</h2>
                  <p className="text-xs text-slate-400">Test POST /api/v1/gateway/verify with x-api-key</p>
                </div>
              </div>

              <form onSubmit={handleTestGateway} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  required
                  value={testApiKey}
                  onChange={(e) => setTestApiKey(e.target.value)}
                  placeholder="Paste sk_live_... key here"
                  className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={testingKey}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{testingKey ? "Verifying..." : "Test API Key"}</span>
                </button>
              </form>

              {gatewayOutput && (
                <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                  {gatewayOutput}
                </pre>
              )}
            </div>
          </div>
        )}

        {activeTab === "audit" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-white">Security Audit Logs</h1>
                <p className="text-sm text-slate-400">Filter and inspect authentication and workspace events</p>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
                {(["ALL", "SUCCESS", "FAILURE"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setLogFilter(status)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                      logFilter === status
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Search by action, details, or IP address..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* CSV Export Button */}
              <button
                onClick={handleExportLogs}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">No matching audit events found.</div>
              ) : (
                filteredLogs.map((log) => (
                  <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-indigo-300">{log.action}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            log.status === "SUCCESS"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {log.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{log.details || "-"}</p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <p className="font-mono">IP: {log.ipAddress}</p>
                      <p>{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "billing" && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Subscription Plans</h1>
              <p className="text-sm text-slate-400">Upgrade your tier to unlock higher API key quotas</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLANS.map((p) => {
                const isCurrent = (user?.plan || "free") === p.id;
                return (
                  <div
                    key={p.id}
                    className={`p-5 rounded-2xl border ${
                      isCurrent ? "border-indigo-500 bg-indigo-500/10" : "border-slate-800 bg-slate-900"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-white">{p.title}</span>
                      <span className="text-sm font-bold text-indigo-400">{p.price}</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-4">{p.desc}</p>
                    <button
                      disabled={isCurrent || loading}
                      onClick={() => handlePlanChange(p.id)}
                      className={`w-full py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                        isCurrent
                          ? "bg-indigo-600/30 text-indigo-300 cursor-default"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      }`}
                    >
                      {isCurrent ? "Current Plan" : `Switch to ${p.title}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form
              onSubmit={handleProfileUpdate}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-white">Profile Information</h2>
              <div>
                <span className="block text-xs text-slate-400 mb-1">Email (Read-only)</span>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full px-3 py-2 bg-slate-950/50 border border-slate-800 rounded-lg text-sm text-slate-400"
                />
              </div>
              <div>
                <span className="block text-xs text-slate-400 mb-1">Display Name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition cursor-pointer"
              >
                Save Name
              </button>
            </form>

            <form
              onSubmit={handleChangePassword}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-white">Change Password</h2>
              <div>
                <span className="block text-xs text-slate-400 mb-1">Current Password</span>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white"
                />
              </div>
              <div>
                <span className="block text-xs text-slate-400 mb-1">New Password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, A-Z, a-z, 0-9, symbol"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};