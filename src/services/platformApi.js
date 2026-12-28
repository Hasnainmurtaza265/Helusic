const DEFAULT_API_BASE = import.meta.env.PROD
  ? "https://helusic-backend.vercel.app/api"
  : "http://localhost:4000/api";

const API_BASE = (
  import.meta.env.VITE_API_URL || DEFAULT_API_BASE
).trim().replace(/\/+$/, "");

function getToken() {
  return localStorage.getItem("helusicToken") || "";
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error("Helusic API network/CORS error:", {
      apiBase: API_BASE,
      path,
      message: error.message,
    });
    throw new Error(
      "Backend se connection nahi ho raha. API URL aur backend CORS settings check karein."
    );
  }

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    // Keep an empty payload when the server does not return JSON.
  }

  if (!response.ok) {
    throw new Error(
      payload.message || payload.error || `Request failed (${response.status})`
    );
  }

  return payload;
}

export const platformApi = {
  register: (data) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getAds: () => request("/ads"),
  getPlans: () => request("/plans"),
  getMembership: () => request("/memberships/me"),\n  redeemCode: (code) => request("/memberships/redeem", { method: "POST", body: JSON.stringify({ code }) }),

  logout: () => {
    localStorage.removeItem("helusicToken");
    localStorage.removeItem("helusicUser");
  },
};
