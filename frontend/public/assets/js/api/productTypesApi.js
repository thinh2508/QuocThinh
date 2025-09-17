import { APP_BASE, httpJson } from "./http.js";

const BASE = `${APP_BASE}/api/admin/product-types`;

export const ProductTypesApi = {
  list(q = "") {
    const url = q ? `${BASE}?q=${encodeURIComponent(q)}` : BASE;
    return httpJson(url);
  },
  create(payload) {
    return httpJson(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },
  update(id, payload) {
    return httpJson(`${BASE}/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },
  remove(id) {
    return httpJson(`${BASE}/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};
