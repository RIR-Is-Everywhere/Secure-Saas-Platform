import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShieldCheck, Flame, Eye, Copy, Check, AlertTriangle } from "lucide-react";
import { AxiosError } from "axios";
import api from "../api/axios";

export const SecretViewPage = () => {
  const { token } = useParams<{ token: string }>();
  const [secretText, setSecretText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleReveal = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await api.get<{ success: boolean; data: { secret: string } }>(
        `/gateway/one-time-secret/${token}`
      );
      setSecretText(res.data.data.secret);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(
        axiosErr.response?.data?.message ||
          "This secret has already been viewed and destroyed, or has expired."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(secretText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-indigo-400 font-bold">
            <ShieldCheck className="w-6 h-6" />
            <span>VaultGuard One-Time Secret</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
            <Flame className="w-3.5 h-3.5" />
            <span>Burn After Reading</span>
          </span>
        </div>

        {!secretText && !errorMsg && (
          <div className="space-y-4 text-center py-4">
            <p className="text-sm text-slate-300">
              Someone sent you an encrypted secret message. Once you reveal it, it will be{" "}
              <strong className="text-amber-300">permanently deleted</strong> from our servers.
            </p>
            <button
              onClick={handleReveal}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm text-white flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>{loading ? "Decrypting..." : "Reveal Secret Now"}</span>
            </button>
          </div>
        )}

        {secretText && (
          <div className="space-y-3">
            <p className="text-xs text-emerald-400 font-medium">
              Decrypted successfully! This link is now dead and cannot be opened again.
            </p>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono text-white whitespace-pre-wrap break-all">
              {secretText}
            </pre>
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Copied to Clipboard" : "Copy Secret"}</span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Secret Unavailable</p>
              <p className="text-xs mt-1 text-red-300">{errorMsg}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
