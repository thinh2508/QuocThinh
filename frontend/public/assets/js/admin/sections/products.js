// /public/assets/js/admin/sections/products.js
import { APP_BASE, httpJson } from "../../api/http.js";
import { CategoriesApi } from "../../api/categoriesApi.js";
import { ProductTypesApi } from "../../api/productTypesApi.js";

/* ===================== helpers ===================== */

// Bảng size theo nhóm (tự tạo đủ size theo danh mục)
const SIZE_MAP = {
  ao: ["S", "M", "L", "XL"],
  quan: ["28", "29", "30", "31", "32", "33", "34"],
  phukien: ["Freesize"],
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const toInt = (v, d = 0) => {
  const n = parseInt(String(v ?? "").trim(), 10);
  return Number.isFinite(n) ? n : d;
};

function detectSizeKey(categoryName = "") {
  const s = (categoryName || "").toLowerCase();
  if (s.includes("quần")) return "quan";
  if (s.includes("phụ kiện")) return "phukien";
  return "ao";
}

// format VND ngắn gọn
const fmtVND = (n) => toInt(n, 0).toLocaleString("vi-VN");

/* ===================== main ===================== */

export async function renderProducts(view, { showAlert } = {}) {
  // 1) Load dữ liệu nền
  const [categories, allTypes] = await Promise.all([
    CategoriesApi.list(""),
    ProductTypesApi.list(""),
  ]);

  const catMap = Object.fromEntries(
    (categories || []).map((c) => [
      c.categoryCode,
      c.categoryName || c.categoryCode,
    ])
  );
  const typesOf = (cat) =>
    (allTypes || []).filter((t) => t.categoryCode === cat);

  // 2) Layout (1 màu, 1 ảnh, bỏ SALE) + PREVIEW
  view.innerHTML = `
    <style>
      .preview-card{ border-radius:12px;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.06); }
      .preview-img-wrap{ background:#f6f8fb;border-radius:10px;overflow:hidden;height:180px;display:flex;align-items:center;justify-content:center; }
      .preview-img{ max-height:160px;max-width:100%;object-fit:contain; }
      .badge-fg{ position:absolute; top:10px; left:10px; }
    </style>

    <div class="card mb-3">
      <div class="card-body">
        <h5 class="mb-3">Thêm sản phẩm</h5>

        <div class="row g-4">
          <!-- Cột trái: form nhập -->
          <div class="col-lg-7">
            <form id="prod-form" class="row g-3" enctype="multipart/form-data" novalidate>
              <div class="col-md-6">
                <label class="form-label">Tên sản phẩm <span class="text-danger">*</span></label>
                <input class="form-control" name="product_name" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Mô tả</label>
                <input class="form-control" name="description">
              </div>

              <div class="col-md-4">
                <label class="form-label">Danh mục <span class="text-danger">*</span></label>
                <select class="form-select" name="category_code" required id="prod-cat"></select>
              </div>
              <div class="col-md-4">
                <label class="form-label">Loại</label>
                <select class="form-select" name="type_id" id="prod-type"></select>
              </div>
              <div class="col-md-4 d-flex align-items-center gap-3">
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="radio" name="flag" id="fNone" value="none" checked>
                  <label class="form-check-label" for="fNone">Không</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="radio" name="flag" id="fHot" value="hot">
                  <label class="form-check-label" for="fHot">HOT</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="radio" name="flag" id="fNew" value="new">
                  <label class="form-check-label" for="fNew">NEW</label>
                </div>
              </div>

              <div class="col-md-4">
                <label class="form-label">Màu <span class="text-danger">*</span></label>
                <input class="form-control" id="prod-color" placeholder="VD: Đen" required />
              </div>
              <div class="col-md-4">
                <label class="form-label">Giá (áp dụng TẤT CẢ size) <span class="text-danger">*</span></label>
                <input class="form-control" id="prod-price" type="number" min="0" value="0" required>
              </div>
              <div class="col-md-4">
                <label class="form-label">Tồn kho (TẤT CẢ size) <span class="text-danger">*</span></label>
                <input class="form-control" id="prod-qty" type="number" min="0" value="0" required>
              </div>

              <div class="col-md-6">
                <label class="form-label">Ảnh sản phẩm (1 ảnh) <span class="text-danger">*</span></label>
                <input class="form-control" id="prod-image" type="file" accept="image/*" required />
                <div class="form-text">Ảnh dùng chung cho tất cả size của màu này.</div>
              </div>

              <div class="col-12">
                <button class="btn btn-primary" type="submit">Lưu mới</button>
              </div>
            </form>
          </div>

          <!-- Cột phải: PREVIEW -->
          <div class="col-lg-5">
            <div class="preview-card p-3 position-relative">
              <span class="badge badge-fg d-none" id="pv-badge"></span>
              <div class="preview-img-wrap mb-3">
                <img id="pv-img" class="preview-img" alt="">
              </div>
              <div class="px-2 pb-2">
                <div class="fw-semibold" id="pv-name">Tên sản phẩm</div>
                <div class="mt-2"><span id="pv-price">0</span> ₫</div>
                <div class="text-muted mt-1 small">Màu: <span id="pv-color">—</span></div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <div class="d-flex flex-wrap align-items-center justify-content-between mb-3 gap-2">
          <h5 class="mb-0">Danh sách sản phẩm</h5>
          <div class="d-flex gap-2">
            <input class="form-control" id="prod-search" style="min-width:220px" placeholder="Tìm tên hoặc mã...">
            <select class="form-select" id="filter-cat" style="min-width:180px">
              <option value="">Tất cả danh mục</option>
              ${(categories || [])
                .map(
                  (c) =>
                    `<option value="${c.categoryCode}">${
                      c.categoryName ?? c.categoryCode
                    }</option>`
                )
                .join("")}
            </select>
            <select class="form-select" id="filter-type" style="min-width:180px">
              <option value="">Tất cả loại</option>
            </select>
            <select class="form-select" id="filter-deleted" style="min-width:150px">
              <option value="0">Đang hiển thị</option>
              <option value="1">Đã ẩn</option>
              <option value="all">Tất cả</option>
            </select>
            <button class="btn btn-outline-secondary" id="btn-reload" type="button">Tải lại</button>
          </div>
        </div>
        <div class="table-responsive">
          <table class="table align-middle">
            <thead>
              <tr>
                <th style="width:110px">Mã</th>
                <th>Tên</th>
                <th style="width:110px">Giá</th>
                <th style="width:90px">Tồn</th>
                <th style="width:220px">Danh mục / Loại</th>
                <th style="width:140px">Trạng thái</th>
                <th style="width:120px"></th>
              </tr>
            </thead>
            <tbody id="prod-body"><tr><td colspan="7">Đang tải…</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal sửa -->
    <div class="modal fade" id="editModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">Sửa thông tin sản phẩm</h6>
            <button type="button" class="btn-close" data-close-edit aria-label="Đóng"></button>
          </div>
          <div class="modal-body">
            <form id="edit-form" class="row g-3">
              <input type="hidden" name="product_group" />
              <div class="col-md-6">
                <label class="form-label">Tên sản phẩm</label>
                <input class="form-control" name="product_name">
              </div>
              <div class="col-md-6">
                <label class="form-label">Mô tả</label>
                <input class="form-control" name="description">
              </div>
              <div class="col-md-4">
                <label class="form-label">Danh mục</label>
                <select class="form-select" name="category_code" id="edit-cat"></select>
              </div>
              <div class="col-md-4">
                <label class="form-label">Loại</label>
                <select class="form-select" name="type_id" id="edit-type"></select>
              </div>
              <div class="col-md-4 d-flex align-items-center gap-3">
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="radio" name="editFlag" id="editNone" value="none">
                  <label class="form-check-label" for="editNone">Không</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="radio" name="editFlag" id="editHot" value="hot">
                  <label class="form-check-label" for="editHot">HOT</label>
                </div>
                <div class="form-check form-check-inline">
                  <input class="form-check-input" type="radio" name="editFlag" id="editNew" value="new">
                  <label class="form-check-label" for="editNew">NEW</label>
                </div>
              </div>
            </form>
            <div class="form-text">Sửa áp dụng cho <b>toàn bộ biến thể</b> trong nhóm.</div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline-secondary" data-close-edit>Hủy</button>
            <button class="btn btn-primary" id="btn-save-edit" type="button">Lưu</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // refs form
  const form = $("#prod-form");
  const catSel = $("#prod-cat");
  const typeSel = $("#prod-type");
  const colorInp = $("#prod-color");
  const priceInp = $("#prod-price");
  const qtyInp = $("#prod-qty");
  const imageInp = $("#prod-image");

  // refs preview
  const pvImg = $("#pv-img");
  const pvName = $("#pv-name");
  const pvPrice = $("#pv-price");
  const pvColor = $("#pv-color");
  const pvBadge = $("#pv-badge");

  // Edit modal refs
  const editModal = $("#editModal");
  const editForm = $("#edit-form");
  const editCatSel = $("#edit-cat");
  const editTypeSel = $("#edit-type");
  const btnSaveEdit = $("#btn-save-edit");

  // Fallback modal helpers
  function openModal(modalEl) {
    if (window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      return;
    }
    modalEl.style.display = "block";
    modalEl.classList.add("show");
    document.body.classList.add("modal-open");
    const bd = document.createElement("div");
    bd.className = "modal-backdrop fade show";
    bd.dataset.backdrop = "edit";
    document.body.appendChild(bd);
  }
  function closeModal(modalEl) {
    if (window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      return;
    }
    modalEl.classList.remove("show");
    modalEl.style.display = "none";
    document.body.classList.remove("modal-open");
    const bd = document.querySelector('[data-backdrop="edit"]');
    bd?.remove();
  }
  $$("[data-close-edit]").forEach((btn) =>
    btn.addEventListener("click", () => closeModal(editModal))
  );

  // size map hiện tại theo danh mục
  let currentSizes = SIZE_MAP.ao;

  function refreshTypes(selectEl, catCode) {
    selectEl.innerHTML = `<option value="">-- Chọn --</option>`;
    if (catCode) {
      typesOf(catCode).forEach((t) =>
        selectEl.insertAdjacentHTML(
          "beforeend",
          `<option value="${t.typeId}">${t.typeName || t.typeId}</option>`
        )
      );
    }
  }

  function refreshTypesAndSizes() {
    const cat = catSel.value;
    refreshTypes(typeSel, cat);
    const key = detectSizeKey(catMap[cat] || "");
    currentSizes = SIZE_MAP[key] || SIZE_MAP.ao;
  }

  // Khởi tạo danh mục/loại
  catSel.innerHTML =
    `<option value="">-- Chọn --</option>` +
    (categories || [])
      .map(
        (c) =>
          `<option value="${c.categoryCode}">${
            c.categoryName ?? c.categoryCode
          }</option>`
      )
      .join("");
  // Cho modal edit
  editCatSel.innerHTML =
    `<option value="">-- Chọn --</option>` +
    (categories || [])
      .map(
        (c) =>
          `<option value="${c.categoryCode}">${
            c.categoryName ?? c.categoryCode
          }</option>`
      )
      .join("");

  catSel.addEventListener("change", refreshTypesAndSizes);
  editCatSel.addEventListener("change", () =>
    refreshTypes(editTypeSel, editCatSel.value)
  );

  // ===== Preview bindings =====
  const getCreateFlag = () =>
    document.querySelector('input[name="flag"]:checked')?.value || "none";

  const updatePV = () => {
    pvName.textContent =
      form.querySelector('[name="product_name"]').value || "Tên sản phẩm";
    pvPrice.textContent = fmtVND(priceInp.value || 0);
    pvColor.textContent = colorInp.value || "—";

    const flag = getCreateFlag();
    pvBadge.classList.add("d-none");
    pvBadge.classList.remove("bg-danger", "bg-success");
    if (flag === "hot") {
      pvBadge.textContent = "HOT";
      pvBadge.classList.remove("d-none");
      pvBadge.classList.add("bg-danger");
    } else if (flag === "new") {
      pvBadge.textContent = "NEW";
      pvBadge.classList.remove("d-none");
      pvBadge.classList.add("bg-success");
    }
  };
  form.addEventListener("input", updatePV);
  $$('input[name="flag"]').forEach((el) =>
    el.addEventListener("change", updatePV)
  );
  imageInp.addEventListener("change", () => {
    const f = imageInp.files?.[0];
    if (f) pvImg.src = URL.createObjectURL(f);
  });
  pvImg.src = "";

  /* ============ Submit tạo sản phẩm (MULTIPART) ============ */
  /* ============ Submit tạo sản phẩm (MULTIPART) ============ */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.querySelector('[name="product_name"]').value.trim();
    const desc = form.querySelector('[name="description"]').value.trim();
    const catCode = catSel.value;
    const typeId = typeSel.value;
    const color = colorInp.value.trim();
    const price = toInt(priceInp.value, 0);
    const qty = toInt(qtyInp.value, 0);
    const file = imageInp.files?.[0];
    const flag = getCreateFlag(); // hot | new | none

    if (!name || !catCode || !color || !file) {
      showAlert?.("Vui lòng nhập đủ Tên, Danh mục, Màu và Ảnh.", "danger");
      return;
    }

    // xác định bộ size theo danh mục
    const oneSize = (currentSizes && currentSizes[0]) || "Freesize";
    const sizes = [oneSize];

    const fd = new FormData();
    // một số BE dùng action khác nhau
    fd.set("action", "add");
    fd.set("create", "1");

    // tên field “đôi” để tương thích BE cũ/mới
    fd.set("product_name", name);
    fd.set("name", name);

    fd.set("description", desc);
    fd.set("desc", desc);

    fd.set("category_code", catCode);
    fd.set("madm", catCode);

    if (typeId) {
      fd.set("type_id", typeId);
      fd.set("MALOAI", typeId);
    }

    // cờ HOT/NEW
    const isHot = flag === "hot" ? "1" : "0";
    const isNew = flag === "new" ? "1" : "0";
    fd.set("is_hot", isHot);
    fd.set("is_new", isNew);
    fd.set("flag", flag);

    // màu + ảnh (đưa cả tên đơn và mảng cho chắc)
    fd.set("color", color);
    fd.append("colors[]", color);

    fd.set("main_image", "0"); // ảnh chính
    fd.set("image", file, file.name); // nhiều BE nhận 'image'
    fd.append("images[]", file, file.name); // có BE nhận 'images[]'

    for (const s of sizes) {
      fd.append("sizes[]", String(s));
      fd.append("prices[]", String(price));
      fd.append("qtys[]", String(qty));
    }
    fd.append("sizes_type[]", "single"); // gợi ý BE 1 biến thể
    fd.append("sizes_type[]", "freesize");

    try {
      // DÙNG fetch trực tiếp để giữ đúng multipart
      const resp = await fetch(`${APP_BASE}/api/admin/products`, {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const resText = await resp.text();
      let res;
      try {
        res = JSON.parse(resText);
      } catch {
        res = {};
      }

      if (!resp.ok || res?.ok === false) {
        // log thêm response text để dễ soi nếu còn lỗi BE
        console.error("[products/add] server resp:", resText);
        throw new Error(res?.message || res?.error || `HTTP ${resp.status}`);
      }

      showAlert?.("Đã thêm sản phẩm!", "success");
      form.reset();
      pvImg.src = "";
      updatePV();
      refreshTypesAndSizes();
      await refreshList();
    } catch (err) {
      console.error("[products/add] error:", err);
      showAlert?.(`Lỗi: ${err.message || "Không thể tạo sản phẩm"}`, "danger");
    }
  });

  /* ============ Danh sách sản phẩm + SỬA ============ */
  const tbody = view.querySelector("#prod-body");
  const searchBox = view.querySelector("#prod-search");
  const filterCat = view.querySelector("#filter-cat");
  const filterType = view.querySelector("#filter-type");
  const filterDeleted = view.querySelector("#filter-deleted");
  const btnReload = view.querySelector("#btn-reload");

  function refreshFilterTypes() {
    const cat = filterCat.value;
    filterType.innerHTML = `<option value="">Tất cả loại</option>`;
    if (cat) {
      typesOf(cat).forEach((t) =>
        filterType.insertAdjacentHTML(
          "beforeend",
          `<option value="${t.typeId}">${t.typeName || t.typeId}</option>`
        )
      );
    }
  }

  function extractList(res) {
    if (!res) return [];
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.items)) return res.items;
    if (Array.isArray(res?.results)) return res.results;
    if (Array.isArray(res?.list)) return res.list;
    if (Array.isArray(res?.data?.list)) return res.data.list;
    if (Array.isArray(res?.data?.items)) return res.data.items;
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data?.records)) return res.data.records;
    return [];
  }

  function getGroupKey(p) {
    return p.product_group ?? p.productGroup ?? p.group ?? null;
  }
  function isMainVariant(p) {
    const v = p.is_main ?? p.isMain ?? p.main;
    return v === 1 || v === true || v === "1" || v === "true";
  }

  function renderRowFromVariant(p) {
    const productId = p.product_id ?? p.id ?? p.productId ?? "";
    const productName = p.product_name ?? p.name ?? p.productName ?? "";
    const price = toInt(p.price ?? p.base_price ?? 0, 0);
    const stock = toInt(p.stock_quantity ?? p.stock ?? p.qty ?? 0, 0);
    const categoryCode = p.category_code ?? p.categoryCode ?? p.madm ?? "";
    const categoryLabel = catMap[categoryCode] ?? categoryCode ?? "";
    const typeLabel = p.type_name ?? p.typeName ?? p.type_id ?? p.MALOAI ?? "";
    const isDeleted = p.is_deleted ?? p.deleted ?? false ? true : false;
    const isHot = !!(p.is_hot ?? p.hot);
    const isNew = !!(p.is_new ?? p.new);

    const flags = [
      isHot ? `<span class="badge bg-danger">HOT</span>` : "",
      isNew ? `<span class="badge bg-success">NEW</span>` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const group = getGroupKey(p) || "";
    return `
      <tr data-group="${group}">
        <td><span class="badge bg-dark">${productId}</span></td>
        <td>${productName}</td>
        <td>${price.toLocaleString("vi-VN")}</td>
        <td>${stock}</td>
        <td>
          <div>${categoryLabel}</div>
          <small class="text-muted">${typeLabel}</small>
        </td>
        <td>
          ${
            isDeleted
              ? `<span class="badge bg-secondary">Đã ẩn</span>`
              : `<span class="badge bg-success">Hiển thị</span>`
          }
          <div class="mt-1">${flags}</div>
        </td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-outline-primary btn-edit" data-group="${group}">Sửa</button>
        </td>
      </tr>
    `;
  }

  function renderGroupRow(groupKey, variants) {
    const main = variants.find(isMainVariant) || variants[0];
    const totalStock = variants.reduce(
      (s, it) => s + toInt(it.stock_quantity ?? it.stock ?? it.qty, 0),
      0
    );
    return renderRowFromVariant({ ...main, stock_quantity: totalStock });
  }

  // Lưu map nhóm -> bản ghi đại diện
  let lastGroupData = new Map();

  async function refreshList() {
    tbody.innerHTML = `<tr><td colspan="7">Đang tải…</td></tr>`;
    try {
      const params = new URLSearchParams();
      if (filterCat.value) params.set("filter_madm", filterCat.value);
      if (filterType.value) params.set("filter_maloai", filterType.value);
      if (filterDeleted.value && filterDeleted.value !== "all") {
        params.set("filter_deleted", filterDeleted.value);
      }

      const url = `${APP_BASE}/api/admin/products?${params.toString()}`;
      const res = await httpJson(url, { method: "GET" });
      const list = extractList(res);

      if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="7">Không có dữ liệu</td></tr>`;
        return;
      }

      let html = "";
      lastGroupData = new Map();

      const mainOnly = list.filter(isMainVariant);
      if (mainOnly.length) {
        for (const p of mainOnly) {
          const g = getGroupKey(p) || "";
          lastGroupData.set(g, p);
          html += renderRowFromVariant(p);
        }
      } else {
        const groups = new Map();
        for (const p of list) {
          const g = getGroupKey(p) || "__no_group__";
          if (!groups.has(g)) groups.set(g, []);
          groups.get(g).push(p);
        }
        for (const [g, arr] of groups.entries()) {
          lastGroupData.set(g, arr[0]);
          html += renderGroupRow(g, arr);
        }
      }

      tbody.innerHTML =
        html || `<tr><td colspan="7">Không có dữ liệu</td></tr>`;
    } catch (e) {
      console.error(e);
      tbody.innerHTML = `<tr><td colspan="7" class="text-danger">Tải dữ liệu thất bại</td></tr>`;
    }
  }

  filterCat.addEventListener("change", () => {
    refreshFilterTypes();
    refreshList();
  });
  [filterType, filterDeleted].forEach((el) =>
    el.addEventListener("change", refreshList)
  );
  btnReload.addEventListener("click", refreshList);

  // debounce search input (dự phòng – chưa map q cho BE)
  let t;
  $("#prod-search").addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(refreshList, 350);
  });

  // Click "Sửa"
  view.querySelector("#prod-body").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".btn-edit");
    if (!btn) return;
    const g = btn.dataset.group || "";
    const rec = lastGroupData.get(g);
    if (!rec) return;

    // Đổ dữ liệu
    editForm.querySelector('[name="product_group"]').value = g || "";
    editForm.querySelector('[name="product_name"]').value =
      rec.product_name ?? rec.name ?? rec.productName ?? "";
    editForm.querySelector('[name="description"]').value =
      rec.description ?? "";

    const catCode = rec.category_code ?? rec.categoryCode ?? rec.madm ?? "";
    editCatSel.value = catCode || "";
    refreshTypes(editTypeSel, catCode);
    const typeId = rec.type_id ?? rec.MALOAI ?? "";
    editTypeSel.value = typeId || "";

    // Radio flag
    const flagVal = rec.is_hot ? "hot" : rec.is_new ? "new" : "none";
    const rd = editForm.querySelector(
      `input[name="editFlag"][value="${flagVal}"]`
    );
    if (rd) rd.checked = true;

    openModal(editModal);
  });

  // Lưu sửa nhóm
  btnSaveEdit.addEventListener("click", async () => {
    const selected =
      editForm.querySelector('input[name="editFlag"]:checked')?.value || "none";
    const isHot = selected === "hot" ? "1" : "0";
    const isNew = selected === "new" ? "1" : "0";

    const fd = new FormData();
    fd.set("action", "update_group");
    fd.set(
      "product_group",
      editForm.querySelector('[name="product_group"]').value || ""
    );
    fd.set(
      "product_name",
      editForm.querySelector('[name="product_name"]').value || ""
    );
    fd.set(
      "description",
      editForm.querySelector('[name="description"]').value || ""
    );
    const cat = editCatSel.value || "";
    if (cat) fd.set("category_code", cat);
    const type = editTypeSel.value || "";
    if (type) fd.set("type_id", type);

    fd.set("is_hot", isHot);
    fd.set("is_new", isNew);

    try {
      const res = await httpJson(`${APP_BASE}/api/admin/products`, {
        method: "POST",
        body: fd,
      });
      if (!res || res.ok === false) {
        throw new Error(res?.error || res?.message || "Cập nhật thất bại");
      }
      showAlert?.("Đã cập nhật sản phẩm!", "success");
      closeModal(editModal);
      await refreshList();
    } catch (e) {
      console.error(e);
      showAlert?.("Lỗi: " + (e.message || "Không thể cập nhật"), "danger");
    }
  });

  // init
  refreshTypesAndSizes();
  updatePV();
  refreshFilterTypes();
  refreshList();
}
