// /public/assets/js/admin/sections/orders.js
import { APP_BASE } from "../../api/http.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const API = `${APP_BASE}/api/admin/orders`;
const STEPS = [
  "Chờ xử lý",
  "Đã xác nhận",
  "Đang giao hàng",
  "Đã giao hàng",
  "Đã nhận hàng",
];

(function injectCss() {
  if (document.getElementById("admin-orders-inline-css")) return;
  const css = `
    .order-card h5{font-size:16px;margin:0}
    .order-card .small{font-size:.875rem}
    .tl{position:relative;display:flex;justify-content:space-between;gap:12px;margin-top:8px}
    .tl-bar{position:absolute;left:0;right:0;top:10px;height:4px;background:#ececec;border-radius:4px;overflow:hidden}
    .tl-bar::after{content:"";display:block;height:100%;width:var(--pct,0%);background:#111;transition:width .3s}
    .tl-step{position:relative;text-align:center;flex:1;opacity:.55}
    .tl-step.on{opacity:1}
    .tl-step .dot{width:16px;height:16px;border-radius:50%;border:2px solid #111;background:#fff;margin:0 auto}
    .tl-step.on .dot{background:#111}
    .tl-step .lbl{margin-top:6px;font-size:12px}
  `;
  const s = document.createElement("style");
  s.id = "admin-orders-inline-css";
  s.textContent = css;
  document.head.appendChild(s);
})();

const num = (v) => {
  try {
    return Number(v || 0).toLocaleString("vi-VN");
  } catch {
    return v || "0";
  }
};
const fmtDate = (s) => (s ? new Date(s).toLocaleString("vi-VN") : "");

const stepIndex = (status) => {
  const i = STEPS.findIndex(
    (x) => x.toLowerCase() === String(status || "").toLowerCase()
  );
  return i >= 0 ? i : 0;
};
function applyTimeline(card, status) {
  const idx = stepIndex(status);
  const steps = $$(".tl-step", card);
  steps.forEach((el, i) => el.classList.toggle("on", i <= idx));
  const bar = $(".tl-bar", card);
  const pct = (idx / (STEPS.length - 1)) * 100;
  if (bar) bar.style.setProperty("--pct", pct + "%");
  const badge = $(".badge-status", card);
  if (badge) badge.textContent = status;
}

async function apiGetOrders(status = "all") {
  const url =
    status && status !== "all"
      ? `${API}?status=${encodeURIComponent(status)}`
      : API;
  try {
    const res = await fetch(url, { credentials: "include", cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return data; // { success: true, data: [...] }
  } catch (e) {
    console.error("[admin-orders] apiGetOrders error:", e);
    return { success: false, data: [], message: String(e) };
  }
}
async function apiConfirm(orderId) {
  const res = await fetch(`${API}/${encodeURIComponent(orderId)}/confirm`, {
    method: "POST",
    credentials: "include",
  });
  return res.json().catch(() => ({ success: false }));
}
async function apiAdvance(orderId, to) {
  const res = await fetch(
    `${API}/${encodeURIComponent(orderId)}/advance?to=${encodeURIComponent(
      to
    )}`,
    {
      method: "POST",
      credentials: "include",
    }
  );
  return res.json().catch(() => ({ success: false }));
}

function renderCard(o) {
  const items = Array.isArray(o.items) ? o.items : [];
  const idx = stepIndex(o.status);

  const rows = items.length
    ? items
        .map(
          (it) => `
        <tr>
          <td>${it.productId} • ${it.name || ""}</td>
          <td>${it.color || ""}</td>
          <td>${it.size || "-"}</td>
          <td>${it.quantity ?? 0}</td>
          <td>${num(it.price)}₫</td>
          <td>${num(it.totalPrice)}₫</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="text-muted">* Đơn hiện chưa có chi tiết (hoặc backend chưa trả items).</td></tr>`;

  const tl = `
    <div class="tl-wrap" hidden>
      <div class="tl">
        <div class="tl-bar" style="--pct:${
          (idx / (STEPS.length - 1)) * 100
        }%"></div>
        ${STEPS.map(
          (s) => `
          <div class="tl-step ${
            stepIndex(o.status) >= stepIndex(s) ? "on" : ""
          }">
            <div class="dot"></div><div class="lbl">${s}</div>
          </div>`
        ).join("")}
      </div>
    </div>`;

  const canConfirm = /chờ/i.test(String(o.status));

  return `
  <div class="card mb-3 order-card" data-id="${o.orderId}">
    <div class="card-body">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5>Đơn hàng <b>#${o.orderId}</b> <small class="text-muted">• ${fmtDate(
    o.orderDate
  )}</small></h5>
        <div class="small text-end">
          <div>Email: ${o.customer?.email || ""}</div>
          <div class="text-truncate">Địa chỉ: ${o.customer?.address || ""}</div>
        </div>
      </div>

      <div class="row g-2 mt-2">
        <div class="col-md-6 small">
          <div>Khách hàng: <b>${o.customer?.fullName || ""}</b></div>
          <div>Phone: <span class="badge bg-light text-dark">${
            o.customer?.phone || ""
          }</span></div>
        </div>
        <div class="col-md-6 text-md-end">
          <span class="badge bg-secondary badge-status">${o.status}</span>
        </div>
      </div>

      <div class="d-flex gap-2 mt-3">
        <button class="btn btn-sm btn-dark btn-confirm" ${
          canConfirm ? "" : "disabled"
        }>Xác nhận</button>
        <button class="btn btn-sm btn-outline-secondary btn-toggle">Xem chi tiết</button>
      </div>

      ${tl}

      <div class="table-responsive mt-3" hidden>
        <table class="table table-sm align-middle mb-0">
          <thead class="table-light">
            <tr><th>Sản phẩm</th><th>Màu</th><th>Size</th><th>Số lượng</th><th>Đơn giá</th><th>Tổng</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

// chạy flow 10s/nấc sau khi admin confirm (lưu lên BE)
function runAutoFlow(orderId, card) {
  if (card._flowRunning) return;
  card._flowRunning = true;
  const plan = ["Đang giao hàng", "Đã giao hàng", "Đã nhận hàng"];
  plan.forEach((to, i) => {
    setTimeout(async () => {
      try {
        const r = await apiAdvance(orderId, to);
        if (r.success) applyTimeline(card, to); // cập nhật UI theo BE
      } catch (e) {
        console.warn(e);
      }
    }, (i + 1) * 10000); // 10s/bước
  });
}

export async function renderOrders(view) {
  view.innerHTML = `
    <div class="p-3">
      <div class="h4 mb-3">Quản lý đơn hàng</div>
      <div class="mb-2">
        <label class="me-2">Trạng thái:</label>
        <select id="adminOrderFilter" class="form-select form-select-sm" style="max-width:240px;display:inline-block">
          <option value="all">Tất cả</option>
          ${STEPS.map((s) => `<option value="${s}">${s}</option>`).join("")}
          <option value="Đã hủy">Đã hủy</option>
        </select>
      </div>
      <div id="adminOrdersList" class="mt-2"></div>
    </div>`;

  const listEl = $("#adminOrdersList", view);
  const filterEl = $("#adminOrderFilter", view);

  async function refresh() {
    listEl.innerHTML = `<div class="text-muted p-3">Đang tải…</div>`;
    const { success, data, message } = await apiGetOrders(
      filterEl.value || "all"
    );
    if (!success) {
      listEl.innerHTML = `<div class="alert alert-danger m-2">Không tải được danh sách đơn hàng.${
        message ? " " + message : ""
      }</div>`;
      return;
    }
    if (!Array.isArray(data) || !data.length) {
      listEl.innerHTML = `<div class="text-muted p-3">Chưa có đơn hàng nào.</div>`;
      return;
    }
    listEl.innerHTML = data.map(renderCard).join("");

    // gắn event 1 lần
    if (!listEl._bound) {
      listEl.addEventListener("click", async (e) => {
        const card = e.target.closest(".order-card");
        if (!card) return;
        const orderId = card.dataset.id;

        if (e.target.closest(".btn-toggle")) {
          const tl = $(".tl-wrap", card);
          const tbl = card.querySelector(".table-responsive");
          const open = tl.hidden; // trước khi toggle
          tl.hidden = !open;
          if (tbl) tbl.hidden = !open;
          e.target.textContent = open ? "Thu gọn" : "Xem chi tiết";
          return;
        }

        if (e.target.closest(".btn-confirm")) {
          const btn = e.target.closest(".btn-confirm");
          btn.disabled = true;
          try {
            const r = await apiConfirm(orderId);
            if (!r.success) throw new Error("Xác nhận thất bại");
            applyTimeline(card, "Đã xác nhận");
            runAutoFlow(orderId, card);
          } catch (err) {
            btn.disabled = false;
            alert(err.message || "Không thể xác nhận");
          }
          return;
        }
      });
      listEl._bound = true;
    }
  }

  filterEl.addEventListener("change", refresh);
  await refresh();

  if (!view._autoTimer) {
    view._autoTimer = setInterval(refresh, 8000); // tự làm mới để thấy đơn mới
  }
}
