export const APP_BASE = "http://localhost:8080/WebMensta";

export async function httpJson(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      if (data && (data.error || data.message)) {
        message = data.error || data.message;
      }
    } catch (_) {}
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  const ct = res.headers.get("Content-Type") || "";
  return ct.includes("application/json") ? res.json() : res.text();
}

// 👉 alias để code cũ không lỗi
export const apiFetch = httpJson;
