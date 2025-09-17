// /public/assets/js/api/categoriesApi.js
import { APP_BASE, httpJson } from "./http.js";

const BASE = `${APP_BASE}/api/admin/categories`;
// nếu backend của bạn khác path, sửa lại BASE cho đúng

export const CategoriesApi = {
  async list(q = "") {
    const url = new URL(BASE);
    if (q) url.searchParams.set("q", q);
    return httpJson(url.href, { credentials: "include" });
  },

  async create(payload) {
    return httpJson(BASE, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  async update(code, payload) {
    return httpJson(`${BASE}/${encodeURIComponent(code)}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  async remove(code) {
    return httpJson(`${BASE}/${encodeURIComponent(code)}`, {
      method: "DELETE",
      credentials: "include",
    });
  },
};
