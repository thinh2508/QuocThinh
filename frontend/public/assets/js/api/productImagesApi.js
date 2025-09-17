// /public/assets/js/api/productImagesApi.js
import { APP_BASE, httpJson } from "./http.js";

export const ProductImagesApi = {
  async list({ productGroup, color = "__ALL__" }) {
    const f = new FormData();
    f.append("action", "list");
    f.append("groupsp", productGroup);
    f.append("view_color", color);
    return httpJson(`${APP_BASE}/api/admin/product-images`, {
      method: "POST",
      body: f,
    });
  },

  async upload({ productGroup, color = "", files = [], mainIndex = 0 }) {
    const f = new FormData();
    f.append("action", "upload");
    f.append("groupsp", productGroup);
    f.append("color", color);
    f.append("main_index", String(mainIndex)); // nếu backend cần chỉ số ảnh chính
    (files || []).forEach((file) => f.append("detail_images[]", file));

    return httpJson(`${APP_BASE}/api/admin/product-images`, {
      method: "POST",
      body: f,
    });
  },

  async delete({ imageId, productGroup, color = "__ALL__" }) {
    const f = new FormData();
    f.append("action", "delete");
    f.append("image_id", String(imageId));
    f.append("groupsp", productGroup);
    f.append("color", color);
    return httpJson(`${APP_BASE}/api/admin/product-images`, {
      method: "POST",
      body: f,
    });
  },

  async reorder({ ids = [] }) {
    const f = new FormData();
    f.append("action", "reorder");
    ids.forEach((id) => f.append("ids[]", String(id)));
    return httpJson(`${APP_BASE}/api/admin/product-images`, {
      method: "POST",
      body: f,
    });
  },
};
