import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const getCookie = (name: string): string | null => {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2] ?? "") : null;
};

let csrfPromise: Promise<string> | null = null;

const ensureCsrfToken = async (): Promise<string> => {
  const existing = getCookie("csrf_token");
  if (existing) return existing;

  if (!csrfPromise) {
    csrfPromise = api
      .get<{ success: boolean; csrfToken: string }>("/csrf-token")
      .then((res) => res.data.csrfToken)
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
};

api.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();
  if (method && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const token = await ensureCsrfToken();
    config.headers["X-CSRF-Token"] = token;
  }
  return config;
});

export default api;
