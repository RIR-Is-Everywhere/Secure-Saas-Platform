import { useState, type FormEvent } from "react";
import { Flame, Copy, Check, Link2 } from "lucide-react";
import api from "../api/axios";

export const OneTimeSecretBox = () => {
  const [secret, setSecret] = useState("");
  const [ttlMinutes, setTtlMinutes] = useState(60);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setShareUrl("");
    try {
      const res = await api.post<{ success: boolean; data: { shareToken: string } }>(
        "/gateway/one-time-secret",
        { secret, ttlMinutes }
      );
      setShareUrl(`${window.location.origin}/secret/${res.data.data.shareToken}`);
      setSecret("");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Flame className="w-5 h-5 text-amber-400" />
        <div>
          <h2 className="text-base font-semibold text-white">One-Time Self-Destructing Secret Link</h2>
          <p className="text-xs text-slate-400">
            Share passwords or API keys safely—link permanently self-destructs after 1 view
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="space-y-3">
        <textarea
          required
          rows={2}
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Enter sensitive password, bank PIN, or private note..."
          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={ttlMinutes}
            onChange={(e) => setTtlMinutes(Number(e.target.value))}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300"
          >
            <option value={15}>Expires in 15 minutes</option>
            <option value={60}>Expires in 1 hour</option>
            <option value={1440}>Expires in 24 hours</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>{loading ? "Encrypting..." : "Create Self-Destruct Link"}</span>
          </button>
        </div>
      </form>

      {shareUrl && (
        <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 flex items-center gap-2">
          <code className="flex-1 text-xs font-mono text-amber-300 break-all">{shareUrl}</code>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        </div>
      )}
    </div>
  );
};
