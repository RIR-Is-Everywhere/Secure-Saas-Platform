import { useState } from "react";
import { Code2, Copy, Check } from "lucide-react";

interface CodeSnippetsProps {
  apiKey?: string;
}

type Lang = "curl" | "javascript" | "python";

export const CodeSnippets = ({ apiKey }: CodeSnippetsProps) => {
  const [lang, setLang] = useState<Lang>("curl");
  const [copied, setCopied] = useState(false);

  const displayKey = apiKey || "sk_live_your_secret_api_key_here";
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

  const snippets: Record<Lang, string> = {
    curl: `curl -X POST "${baseUrl}/gateway/verify" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${displayKey}"`,

    javascript: `const response = await fetch("${baseUrl}/gateway/verify", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "${displayKey}",
  },
});

const data = await response.json();
console.log(data);`,

    python: `import requests

response = requests.post(
    "${baseUrl}/gateway/verify",
    headers={"x-api-key": "${displayKey}"}
)

print(response.json())`,
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippets[lang]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-indigo-400" />
          <div>
            <h2 className="text-base font-semibold text-white">Developer Integration Snippets</h2>
            <p className="text-xs text-slate-400">Copy production-ready code to authenticate requests</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          {(["curl", "javascript", "python"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setLang(tab)}
              className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition cursor-pointer ${
                lang === tab
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab === "curl" ? "cURL" : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
          {snippets[lang]}
        </pre>
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white flex items-center gap-1 transition cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
};
