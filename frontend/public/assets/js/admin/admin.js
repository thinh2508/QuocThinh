// /public/assets/js/admin/admin.js
import { include } from "../ui/inject.js";
import { APP_BASE } from "../api/http.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const getParam = (k) => new URLSearchParams(location.search).get(k);

// BASE tuyệt đối tới /assets/js/admin/
const ADMIN_JS_BASE = new URL(".", import.meta.url);

async function loadModule(relPath) {
  const url = new URL(relPath, ADMIN_JS_BASE).href;
  console.log("[admin] import:", url);
  return import(/* webpackIgnore: true */ url);
}

function setActive(section) {
  $$("#admin-nav .nav-link").forEach((a) =>
    a.classList.toggle("active", a.dataset.sec === section)
  );
  const titles = {
    danhmuc: "Quản lý danh mục",
    loaisanpham: "Quản lý loại sản phẩm",
    sanpham: "Quản lý sản phẩm",
    thethanhvien: "Thẻ thành viên",
    hoadon: "Hóa đơn",
    donhang: "Quản lý đơn hàng",
    tonkho: "Quản lý tồn kho",
    doanhthu: "Doanh thu",
    taikhoan: "Tài khoản người dùng",
    dashboard: "Bảng điều khiển",
  };
  const el = $("#page-title");
  if (el) el.textContent = titles[section] || titles.dashboard;
}

const getSection = () =>
  (location.hash || "#dashboard")
    .slice(1)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "") || "dashboard";

// ---- Auth guard (nhẹ) ----
async function ensureAuth() {
  if (getParam("debug") === "1" || getParam("nocheck") === "1")
    return { authenticated: true, role: "admin", username: "debug" };
  const r = await fetch(`${APP_BASE}/me`, { credentials: "include" });
  const j = await r.json().catch(() => ({}));
  if (!j?.authenticated || String(j.role || "").toLowerCase() !== "admin") {
    const ret = encodeURIComponent("admin/index.html");
    location.href = `../login.html?return=${ret}`;
    throw new Error("UNAUTH");
  }
  return j;
}

// ---- Router (lazy import) ----
const routes = {
  async dashboard(view) {
    view.innerHTML = `
      <div class="p-4">
        <div class="h5 mb-2">Bảng điều khiển</div>
        <div class="text-muted">Chọn một mục ở thanh bên trái để bắt đầu.</div>
        <div class="small text-muted mt-2">APP_BASE: <code>${APP_BASE}</code></div>
      </div>`;
  },

  async danhmuc(view, ctx) {
    const mod = await loadModule("./sections/categories.js");
    return mod.renderCategories(view, ctx);
  },

  async loaisanpham(view, ctx) {
    const mod = await loadModule("./sections/productTypes.js");
    return mod.renderProductTypes(view, ctx);
  },

  async chitiethoadon(view, ctx) {
    const mod = await loadModule("./sections/invoices.js");
    return mod.renderInvoices(view, ctx);
  },

  async sanpham(view, ctx) {
    const mod = await loadModule("./sections/products.js");
    return mod.renderProducts(view, ctx);
  },

  async khuyenmai(view, ctx) {
    const mod = await loadModule("./sections/vouchers.js");
    return (mod.renderVouchers || mod.render || mod.default)(view, ctx);
  },
  // *** KEY QUAN TRỌNG: "thethanhvien" ***
  async thethanhvien(view, ctx) {
    const mod = await loadModule("./sections/members.js");
    return mod.renderMembers(view, ctx);
  },

  async hoadon(view, ctx) {
    const mod = await loadModule("./sections/invoices.js");
    return mod.renderInvoices(view, ctx);
  },

  async donhang(view, ctx) {
    const mod = await loadModule("./sections/orders.js");
    const fn =
      mod.renderOrders ||
      mod.render ||
      (typeof mod.default === "function"
        ? mod.default
        : mod.default?.renderOrders || mod.default?.render);
    if (typeof fn !== "function")
      throw new Error("orders.js must export renderOrders(view, ctx)");
    return fn(view, ctx);
  },

  async tonkho(view, ctx) {
    const mod = await loadModule("./sections/inventory.js");
    return mod.renderInventory(view, ctx);
  },

  async doanhthu(view, ctx) {
    const mod = await loadModule("./sections/revenue.js");
    return mod.renderRevenue(view, ctx);
  },

  async taikhoan(view, ctx) {
    const mod = await loadModule("./sections/accounts.js");
    return mod.renderAccounts(view, ctx);
  },
};

async function render(section) {
  console.log("[admin] render:", section);
  const view = $("#view");
  if (!view) return;

  setActive(section);
  view.innerHTML = `<div class="p-4 text-muted">Đang tải ${section}…</div>`;

  const ctx = {
    setActive,
    showAlert: (msg, type = "danger", ms = 3000) => {
      let box = $("#alert");
      if (!box) {
        box = document.createElement("div");
        box.id = "alert";
        box.style.cssText =
          "position:fixed;right:16px;top:16px;z-index:9999;padding:10px 14px;border-radius:8px;background:#fee;border:1px solid #faa;color:#900;display:none";
        document.body.appendChild(box);
      }
      box.textContent = msg;
      box.style.display = "block";
      clearTimeout(box._t);
      box._t = setTimeout(() => (box.style.display = "none"), ms);
    },
  };

  try {
    const fn = routes[section] || routes.dashboard;
    await fn(view, ctx);
  } catch (e) {
    console.error("[admin] section error:", e);
    view.innerHTML = `<div class="alert alert-danger m-3">Không tải được giao diện: ${
      e?.message || e
    }</div>`;
  }
}

let booted = false;
async function boot() {
  if (booted) return;
  booted = true;

  const headerUrl = new URL("../components/admin-header.html", location.href)
    .href;
  const sidebarUrl = new URL("../components/admin-sidebar.html", location.href)
    .href;
  console.log("[admin] include header:", headerUrl, "sidebar:", sidebarUrl);

  try {
    await include("#header", headerUrl);
    await include("#sidebar", sidebarUrl);
  } catch (e) {
    console.warn("[admin] include failed:", e);
  }

  await ensureAuth().catch(() => {});
  window.addEventListener("hashchange", () => render(getSection()));
  await render(getSection());
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
