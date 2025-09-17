import { APP_BASE, httpJson } from "./http.js";

const BASE = `${APP_BASE}/api/admin/products`;

function qs(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v) !== "") sp.set(k, v);
  });
  return sp.toString();
}

export const ProductsApi = {
  // Lấy danh sách sản phẩm (admin)
  async list(filters = {}) {
    const url = `${BASE}?${qs(filters)}`;
    return httpJson(url);
  },

  // Tạo mới
  async create(payload) {
    return httpJson(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  // Cập nhật
  async update(id, payload) {
    return httpJson(`${BASE}/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  // Xem chi tiết (public)
  async detail(id) {
    if (!id) throw new Error("Product ID is required");
    const url = new URL(`${APP_BASE}/api/public/products`);
    url.searchParams.set("id", id);
    return httpJson(url.toString());
  },

  // Xóa
  async remove(id) {
    return httpJson(`${BASE}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  // Khôi phục
  async restore(id) {
    return httpJson(`${BASE}/${encodeURIComponent(id)}/restore`, {
      method: "PUT",
    });
  },

  async removeMany(ids = []) {
    return Promise.all(ids.map((id) => this.remove(id)));
  },

  async restoreMany(ids = []) {
    return Promise.all(ids.map((id) => this.restore(id)));
  },
};
