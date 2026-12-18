import { useState, useEffect, type FormEvent } from "react";
import { MailCheck, Lock, Key, Activity, Play } from "lucide-react";
import { AxiosError } from "axios";
import api from "../api/axios";

interface ServicesPlaygroundProps {
  apiKey: string;
  onApiKeyChange: (val: string) => void;
  onSuccessRequest?: () => void;
}

interface AppEventItem {
  _id: string;
  level: "INFO" | "WARN" | "ERROR";
  serviceName: string;
  message: string;
  apiKeyName: string;
  createdAt: string;
}

type ServiceTab = "email" | "crypto" | "env" | "events";

export const ServicesPlayground = ({
  apiKey,
  onApiKeyChange,
  onSuccessRequest,
}: ServicesPlaygroundProps) => {
  const [tab, setTab] = useState<ServiceTab>("email");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

  const [emailToTest, setEmailToTest] = useState("test@10minutemail.com");
  const [plainText, setPlainText] = useState("Confidential NID: 1998234567");
  const [cipherJson, setCipherJson] = useState("");
  const [envKeyName, setEnvKeyName] = useState("STRIPE_SECRET_KEY");
  const [envValue, setEnvValue] = useState("sk_test_51P9xYzSecretValue");

  const [eventLevel, setEventLevel] = useState<"INFO" | "WARN" | "ERROR">("ERROR");
  const [serviceName, setServiceName] = useState("Checkout-Service");
  const [eventMsg, setEventMsg] = useState("Payment gateway timeout after 5000ms");
  const [eventsList, setEventsList] = useState<AppEventItem[]>([]);

  const fetchEvents = async () => {
    try {
      const res = await api.get<{ success: boolean; data: { events: AppEventItem[] } }>(
        "/workspace/events"
      );
      setEventsList(res.data.data.events);
    } catch {
      // Ignore if empty
    }
  };

  useEffect(() => {
    if (tab === "events") {
      fetchEvents();
    }
  }, [tab]);

  const callGateway = async (method: "POST" | "GET", endpoint: string, body?: object) => {
    if (!apiKey.trim()) {
      setOutput(
        JSON.stringify({ success: false, message: "Please enter or generate an API Key first." }, null, 2)
      );
      return null;
    }
    setLoading(true);
    setOutput("");
    try {
      const res =
        method === "POST"
          ? await api.post(endpoint, body, { headers: { "x-api-key": apiKey.trim() } })
          : await api.get(endpoint, { headers: { "x-api-key": apiKey.trim() } });
      setOutput(JSON.stringify(res.data, null, 2));
      onSuccessRequest?.();
      return res.data;
    } catch (err) {
      const axiosErr = err as AxiosError;
      setOutput(
        JSON.stringify(
          axiosErr.response?.data || { success: false, message: "Gateway request failed" },
          null,
          2
        )
      );
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = (e: FormEvent) => {
    e.preventDefault();
    callGateway("POST", "/gateway/verify-email", { email: emailToTest });
  };

  const handleEncrypt = async (e: FormEvent) => {
    e.preventDefault();
    const res = await callGateway("POST", "/gateway/crypto/encrypt", { text: plainText });
    if (res?.data) {
      setCipherJson(
        JSON.stringify({
          encryptedData: res.data.encryptedData,
          iv: res.data.iv,
          authTag: res.data.authTag,
        })
      );
    }
  };

  const handleDecrypt = () => {
    try {
      const parsed = JSON.parse(cipherJson);
      callGateway("POST", "/gateway/crypto/decrypt", parsed);
    } catch {
      setOutput(JSON.stringify({ success: false, message: "Invalid encrypted JSON payload" }, null, 2));
    }
  };

  const handleSaveEnv = (e: FormEvent) => {
    e.preventDefault();
    callGateway("POST", "/gateway/secrets", { keyName: envKeyName, value: envValue });
  };

  const handleFetchEnv = () => {
    callGateway("GET", `/gateway/secrets/${envKeyName.trim()}`);
  };

  const handleLogEvent = async (e: FormEvent) => {
    e.preventDefault();
    const res = await callGateway("POST", "/gateway/events", {
      level: eventLevel,
      serviceName,
      message: eventMsg,
    });
    if (res?.success) {
      await fetchEvents();
    }
  };
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">Live SaaS Services & API Playground</h2>
          <p className="text-xs text-slate-400">
            Use your <code className="text-indigo-300">sk_live_...</code> key to run real-world API tools
          </p>
        </div>

        <input
          type="text"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          placeholder="Paste sk_live_... API key here"
          className="w-full sm:w-72 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "email", label: "Disposable Email Blocker", Icon: MailCheck },
          { id: "crypto", label: "AES-256 Encryption", Icon: Lock },
          { id: "env", label: "Encrypted Env Vault", Icon: Key },
          { id: "events", label: "App Event Logger", Icon: Activity },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id as ServiceTab);
              setOutput("");
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              tab === id
                ? "bg-indigo-600 text-white"
                : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === "email" && (
        <form onSubmit={handleVerifyEmail} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={emailToTest}
            onChange={(e) => setEmailToTest(e.target.value)}
            placeholder="Enter email to check (e.g. user@tempmail.com)"
            className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{loading ? "Checking..." : "Check Email Risk"}</span>
          </button>
        </form>
      )}

      {tab === "crypto" && (
        <div className="space-y-3">
          <form onSubmit={handleEncrypt} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              placeholder="Sensitive text to encrypt..."
              className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Encrypt Text
            </button>
          </form>

          {cipherJson && (
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={cipherJson}
                onChange={(e) => setCipherJson(e.target.value)}
                className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-amber-300"
              />
              <button
                type="button"
                onClick={handleDecrypt}
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Decrypt Back
              </button>
            </div>
          )}
        </div>
      )}

      {tab === "env" && (
        <form onSubmit={handleSaveEnv} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={envKeyName}
              onChange={(e) => setEnvKeyName(e.target.value)}
              placeholder="KEY_NAME (e.g. DATABASE_URL)"
              className="px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white"
            />
            <input
              type="text"
              required
              value={envValue}
              onChange={(e) => setEnvValue(e.target.value)}
              placeholder="Secret value..."
              className="px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Store Encrypted Env
            </button>
            <button
              type="button"
              onClick={handleFetchEnv}
              disabled={loading}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Fetch Decrypted Value
            </button>
          </div>
        </form>
      )}

      {tab === "events" && (
        <div className="space-y-4">
          <form onSubmit={handleLogEvent} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={eventLevel}
              onChange={(e) => setEventLevel(e.target.value as "INFO" | "WARN" | "ERROR")}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
            >
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
            <input
              type="text"
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Service Name"
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
            />
            <input
              type="text"
              required
              value={eventMsg}
              onChange={(e) => setEventMsg(e.target.value)}
              placeholder="Event message..."
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Send Event Log
            </button>
          </form>

          {eventsList.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl divide-y divide-slate-800 max-h-48 overflow-y-auto">
              {eventsList.map((ev) => (
                <div key={ev._id} className="p-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                        ev.level === "ERROR"
                          ? "bg-red-500/10 text-red-400"
                          : ev.level === "WARN"
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {ev.level}
                    </span>
                    <span className="font-semibold text-indigo-300">{ev.serviceName}:</span>
                    <span className="text-slate-300 truncate">{ev.message}</span>
                  </div>
                  <span className="text-slate-500 text-[11px] shrink-0">
                    {new Date(ev.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {output && (
        <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
          {output}
        </pre>
      )}
    </div>
  );
};
