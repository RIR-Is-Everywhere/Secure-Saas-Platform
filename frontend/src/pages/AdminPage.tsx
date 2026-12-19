import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  ArrowLeft,
  Users,
  AlertCircle,
  CheckCircle2,
  Key,
  Activity,
  Lock,
} from "lucide-react";
import { AxiosError } from "axios";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { User, UserRole } from "../types/auth.types";

interface AdminStats {
  totalUsers: number;
  verifiedUsers: number;
  totalApiKeys: number;
  activeApiKeys: number;
  totalApiRequests: number;
  totalSecretsStored: number;
  totalAppEvents: number;
}

interface AdminApiKey {
  _id: string;
  name: string;
  keyPrefix: string;
  usageCount: number;
  isActive: boolean;
  userId?: { name: string; email: string; plan: string };
}

interface GlobalAuditItem {
  _id: string;
  action: string;
  status: "SUCCESS" | "FAILURE";
  ipAddress: string;
  details: string;
  createdAt: string;
  userId?: { name: string; email: string };
}

export const AdminPage = () => {
  const { user: currentUser } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [apiKeys, setApiKeys] = useState<AdminApiKey[]>([]);
  const [auditLogs, setAuditLogs] = useState<GlobalAuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const fetchOverview = async () => {
    try {
      setError("");
      const res = await api.get<{
        success: boolean;
        data: {
          stats: AdminStats;
          users: Array<User & { _id?: string }>;
          apiKeys: AdminApiKey[];
          recentAuditLogs: GlobalAuditItem[];
        };
      }>("/admin/overview");

      setStats(res.data.data.stats);
      setUsers(
        res.data.data.users.map((u) => ({
          ...u,
          id: u.id || u._id || "",
        }))
      );
      setApiKeys(res.data.data.apiKeys);
      setAuditLogs(res.data.data.recentAuditLogs);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setError(axiosErr.response?.data?.message || "Failed to load admin overview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setToast("");
    setError("");
    try {
      const res = await api.patch<{ success: boolean; message: string; data: { user: User } }>(
        `/admin/users/${userId}/role`,
        { role: newRole }
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: res.data.data.user.role } : u))
      );
      setToast(res.data.message);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setError(axiosErr.response?.data?.message || "Failed to update role.");
    }
  };

  const handleStatusToggle = async (userId: string, currentStatus: boolean) => {
    setToast("");
    setError("");
    try {
      const res = await api.patch<{ success: boolean; message: string; data: { user: User } }>(
        `/admin/users/${userId}/status`,
        { isActive: !currentStatus }
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isActive: res.data.data.user.isActive } : u))
      );
      setToast(res.data.message);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setError(axiosErr.response?.data?.message || "Failed to update status.");
    }
  };
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-7 h-7 text-amber-400" />
            <div>
              <span className="font-bold text-lg text-white">Super Admin Control Panel</span>
              <p className="text-xs text-slate-400">{currentUser?.email}</p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {toast && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-400 text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-indigo-400 text-xs mb-1">
                <Users className="w-4 h-4" />
                <span>Total Users</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
              <p className="text-[11px] text-emerald-400 mt-1">{stats.verifiedUsers} Verified</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs mb-1">
                <Key className="w-4 h-4" />
                <span>Platform API Keys</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalApiKeys}</p>
              <p className="text-[11px] text-slate-400 mt-1">{stats.activeApiKeys} Active</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-amber-400 text-xs mb-1">
                <Activity className="w-4 h-4" />
                <span>Total API Calls</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalApiRequests}</p>
              <p className="text-[11px] text-slate-400 mt-1">{stats.totalAppEvents} App Events</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-purple-400 text-xs mb-1">
                <Lock className="w-4 h-4" />
                <span>Vault Secrets</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalSecretsStored}</p>
              <p className="text-[11px] text-slate-400 mt-1">AES-256 Encrypted</p>
            </div>
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-semibold text-white">Registered Users ({users.length})</h2>
            </div>
            <span className="text-xs text-slate-400">RBAC Protected • Self-Modification Blocked</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Plan</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id} className="hover:bg-slate-800/30">
                        <td className="px-6 py-4 font-medium text-white">
                          {u.name} {isSelf && <span className="text-xs text-indigo-400">(You)</span>}
                        </td>
                        <td className="px-6 py-4 text-slate-300">{u.email}</td>
                        <td className="px-6 py-4 uppercase text-xs font-semibold text-indigo-300">
                          {u.plan}
                        </td>
                        <td className="px-6 py-4">
                          <select
                            disabled={isSelf}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                            className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white disabled:opacity-50"
                          >
                            <option value="user">USER</option>
                            <option value="admin">ADMIN</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              u.isActive
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                                : "bg-red-500/10 text-red-400 border border-red-500/30"
                            }`}
                          >
                            {u.isActive ? "Active" : "Suspended"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            disabled={isSelf}
                            onClick={() => handleStatusToggle(u.id, Boolean(u.isActive))}
                            className="text-xs px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition cursor-pointer"
                          >
                            {u.isActive ? "Suspend" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="text-base font-semibold text-white">
              All Platform API Keys ({apiKeys.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-800 max-h-64 overflow-y-auto">
            {apiKeys.map((k) => (
              <div key={k._id} className="px-6 py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white">{k.name}</span>{" "}
                  <span className="font-mono text-slate-400">({k.keyPrefix}...)</span>
                  <p className="text-slate-400 mt-0.5">Owner: {k.userId?.email || "Unknown"}</p>
                </div>
                <span className="text-indigo-300 font-mono">{k.usageCount} Requests</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="text-base font-semibold text-white">Global Security Audit Trail</h2>
          </div>
          <div className="divide-y divide-slate-800 max-h-72 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log._id} className="px-6 py-3 flex items-center justify-between text-xs">
                <div>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] mr-2 ${
                      log.status === "SUCCESS"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {log.action}
                  </span>
                  <span className="text-slate-200">{log.details}</span>
                  <p className="text-slate-500 mt-0.5">
                    User: {log.userId?.email || "Anonymous"} • IP: {log.ipAddress}
                  </p>
                </div>
                <span className="text-slate-500 shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
