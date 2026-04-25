const API_BASE = ""; // same origin when served by backend (http://localhost:5000)

export function getToken() {
  return localStorage.getItem("token");
}

export function setSession({ token, user }) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

/** Update cached user without changing the token (e.g. after /api/auth/me). */
export function updateStoredUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function apiFetch(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error || data?.message || "Request failed";
    throw new Error(message);
  }
  return data;
}

export async function signup({ name, email, password }) {
  return apiFetch("/api/auth/signup", { method: "POST", body: { name, email, password } });
}

export async function login({ email, password }) {
  return apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
}

export async function me() {
  return apiFetch("/api/auth/me");
}

