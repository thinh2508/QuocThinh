// /public/assets/js/admin/sections/inventory.js
import { APP_BASE, httpJson } from "../../api/http.js";

/* ---------- mini dom & utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmtInt = (n) => Number(n || 0).toLocaleString("vi-VN");
const debounce = (fn, t = 300) => {
  let id;
  return (...a) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...a), t);
  };
};

/* đọc tồn kho từ nhiều tên trường khác nhau */
function getStock(row) {
  return Number(
    row?.stock_quantity ??
      row?.stockQty ??
      row?.stock ??
      row?.quantity ??
      row?.qty ??
      row?.ton_kho ??
      row?.so_luong ??
      row?.soLuong ??
      row?.inventory ??
      0
  );
}

/* xác định bản ghi đã xóa/ẩn */
function isDeleted(r) {
  const s = String(r?.status || "").toUpperCase();
  if (s.includes("DELETED") || s.includes("INACTIVE")) return true;
  const keys = [
    "is_deleted",
    "deleted",
    "isDeleted",
    "hidden",
    "hide",
    "is_hidden",
  ];
  return keys.some((k) => ["1", 1, true, "true"].includes(r?.[k]));
}

function injectCssOnce() {
  if (document.getElementById("inv-admin-css")) return;
  const st = document.createElement("style");
  st.id = "inv-admin-css";
  st.textContent = `
    .inv-wrap{padding:16px 20px}
    .inv-toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
    .inv-toolbar input[type="text"], .inv-toolbar input[type="number"], .inv-toolbar select{
      height:36px;border:1px solid #e5e7eb;border-radius:8px;padding:0 10px
    }
    .inv-btn{height:36px;padding:0 14px;border-radius:8px;border:1px solid #e5e7eb;background:#fff;cursor:pointer}
    .inv-muted{color:#6b7280}
    .inv-table{width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden}
    .inv-table thead th{background:#f7f7f7;text-align:left;padding:10px;border-bottom:1px solid #e5e7eb}
    .inv-table tbody td{padding:10px;border-bottom:1px solid #f3f3f3;vertical-align:top}
    .inv-row-low td{background:#fff5f5}
    .inv-stock{font-weight:700}
    .inv-stock.low{color:#ef4444}
    .inv-pager{display:flex;gap:8px;align-items:center;margin-top:12px}
    .inv-badge{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;font-size:12px;border:1px solid #e5e7eb}
    .inv-badge.del{border-color:#e11d48;color:#e11d48}
    .inv-count{font-weight:600}
    .inv-hint{font-size:12px}
    .inv-sort{cursor:pointer;user-select:none}`;
  document.head.appendChild(st);
}

function viewTemplate() {
  return `
  <div class="inv-wrap">
    <div class="inv-toolbar">
      <input id="inv-q" type="text" placeholder="Tìm (mã, tên, màu, size)" />
      <label class="inv-hint"><input id="inv-low" type="checkbox"> Chỉ hiện sắp hết (≤)</label>
      <input id="inv-threshold" type="number" min="0" value="10" style="width:90px">
      <button class="inv-btn" id="inv-reload">Tải lại</button>
      <span class="inv-count" id="inv-count"></span>
    </div>
    <div class="inv-hint inv-muted" style="margin-bottom:8px">Nhấn cột “Tồn kho” để đổi thứ tự ↑/↓</div>
    <table class="inv-table">
      <thead>
        <tr>
          <th style="width:140px">Mã SP</th>
          <th>Tên sản phẩm</th>
          <th style="width:120px">Màu</th>
          <th style="width:90px">Size</th>
          <th style="width:120px" class="inv-sort" data-sort="stock">Tồn kho</th>
          <th style="width:140px">Danh mục</th>
          <th style="width:120px">Trạng thái</th>
        </tr>
      </thead>
      <tbody id="inv-tbody">
        <tr><td colspan="7" class="inv-muted">Đang tải…</td></tr>
      </tbody>
    </table>
    <div class="inv-pager">
      <button class="inv-btn" id="inv-prev">‹ Trước</button>
      <span id="inv-pageinfo" class="inv-muted">Trang 1</span>
      <button class="inv-btn" id="inv-next">Sau ›</button>
      <span class="inv-muted">| Mỗi trang</span>
      <select id="inv-pagesize">
        <option>10</option><option selected>20</option><option>50</option><option>100</option>
      </select>
    </div>
  </div>`;
}

/* ---------- gọi BE: dùng httpJson để tránh CORS & tự parse ---------- */
async function fetchAllProducts() {
  try {
    const url = `${APP_BASE}/api/admin/products?filter_deleted=0&_=${Date.now()}`;
    const j = await httpJson(url, { method: "GET", cache: "no-store" });
    const list = j?.data || j?.items || j?.list || (Array.isArray(j) ? j : []);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    console.warn("[inventory] API lỗi:", e);
    return [];
  }
}

/* ---------- FE filter/sort/paginate ---------- */
function filterSortPage(list, { q, low, threshold, page, pageSize, sort }) {
  let rows = list.slice();

  if (q) {
    const s = q.toLowerCase();
    rows = rows.filter((r) =>
      [r.product_id, r.product_name, r.color, r.size]
        .map((x) => String(x || "").toLowerCase())
        .some((t) => t.includes(s))
    );
  }

  if (low) rows = rows.filter((r) => getStock(r) <= Number(threshold || 10));

  if (sort === "stock_desc") rows.sort((a, b) => getStock(b) - getStock(a));
  else rows.sort((a, b) => getStock(a) - getStock(b));

  const total = rows.length;
  const start = Math.max(0, (page - 1) * pageSize);
  const paged = rows.slice(start, start + pageSize);
  return { total, rows: paged };
}

function renderRows(tbody, rows, threshold) {
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="inv-muted">Không có dữ liệu.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows
    .map((r) => {
      const stk = getStock(r);
      const low = stk <= Number(threshold || 10);
      const status = isDeleted(r)
        ? `<span class="inv-badge del">Ẩn</span>`
        : `<span class="inv-badge">Đang bán</span>`;
      return `<tr class="${low ? "inv-row-low" : ""}">
      <td><code>${r.product_id || ""}</code></td>
      <td>${r.product_name || ""}</td>
      <td>${r.color || "-"}</td>
      <td>${r.size || "-"}</td>
      <td><span class="inv-stock ${low ? "low" : ""}">${fmtInt(stk)}</span></td>
      <td>${r.category_code || "-"}</td>
      <td>${status}</td>
    </tr>`;
    })
    .join("");
}

/* ---------- main ---------- */
export async function renderInventory(view, ctx) {
  injectCssOnce();
  view.innerHTML = viewTemplate();

  const state = {
    q: "",
    low: false,
    threshold: 10,
    page: 1,
    pageSize: 20,
    sort: "stock_asc",
    total: 0,
    all: [],
  };

  const $tbody = $("#inv-tbody", view);
  const $q = $("#inv-q", view);
  const $low = $("#inv-low", view);
  const $th = $("#inv-threshold", view);
  const $reload = $("#inv-reload", view);
  const $prev = $("#inv-prev", view);
  const $next = $("#inv-next", view);
  const $pageinfo = $("#inv-pageinfo", view);
  const $pagesize = $("#inv-pagesize", view);
  const $count = $("#inv-count", view);

  async function loadAll() {
    $tbody.innerHTML = `<tr><td colspan="7" class="inv-muted">Đang tải…</td></tr>`;
    const raw = await fetchAllProducts();

    // Chỉ giữ bản ghi chưa xóa/không ẩn và tồn kho > 0 (đúng DB thực bán)
    state.all = raw.filter((r) => !isDeleted(r) && getStock(r) > 0);
    applyAndRender();
  }

  function applyAndRender() {
    const { total, rows } = filterSortPage(state.all, state);
    state.total = total;
    renderRows($tbody, rows, state.threshold);
    const { page, pageSize } = state;
    $pageinfo.textContent = `Trang ${page} • Tổng ${fmtInt(total)} bản ghi`;
    $count.textContent = `${fmtInt(total)} sản phẩm`;
    $prev.disabled = page <= 1;
    $next.disabled = page * pageSize >= total;
  }

  // events
  $q.addEventListener(
    "input",
    debounce(() => {
      state.q = $q.value.trim();
      state.page = 1;
      applyAndRender();
    }, 250)
  );
  $low.addEventListener("change", () => {
    state.low = $low.checked;
    state.page = 1;
    applyAndRender();
  });
  $th.addEventListener("change", () => {
    state.threshold = Math.max(0, Number($th.value || 10));
    state.page = 1;
    applyAndRender();
  });
  $reload.addEventListener("click", loadAll);
  $prev.addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      applyAndRender();
    }
  });
  $next.addEventListener("click", () => {
    if (state.page * state.pageSize < state.total) {
      state.page++;
      applyAndRender();
    }
  });
  $pagesize.addEventListener("change", () => {
    state.pageSize = Number($pagesize.value);
    state.page = 1;
    applyAndRender();
  });

  // Đổi thứ tự khi click cột "Tồn kho"
  view.addEventListener("click", (e) => {
    const th = e.target.closest(".inv-sort");
    if (!th) return;
    state.sort = state.sort === "stock_asc" ? "stock_desc" : "stock_asc";
    applyAndRender();
  });

  try {
    ctx?.setActive?.("tonkho");
  } catch {}
  await loadAll();
}
