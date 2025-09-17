import { APP_BASE } from "../../api/http.js";

const $ = (s, r = document) => r.querySelector(s);
const API_ORDERS_ADMIN = `${APP_BASE}/api/admin/orders`;

const VIP_TIERS = [
  { key: "diamond", name: "KIM CƯƠNG", min: 20_000_000 },
  { key: "gold", name: "VÀNG", min: 10_000_000 },
  { key: "silver", name: "BẠC", min: 5_000_000 },
  { key: "member", name: "THÀNH VIÊN", min: 0 },
];
const fmt = (n) => {
  try {
    return Number(n || 0).toLocaleString("vi-VN");
  } catch {
    return n || "0";
  }
};
const tierOf = (amount) =>
  VIP_TIERS.find((t) => amount >= t.min) || VIP_TIERS.at(-1);

/** Đếm doanh số cho mọi đơn trừ khi bị huỷ / hoàn */
function isCountableStatus(s) {
  const x = String(s || "").toLowerCase();
  return !(
    x.includes("hủy") ||
    x.includes("huỷ") ||
    x.includes("cancel") ||
    x.includes("refund")
  );
}
const pickCustomerInfo = (o) => {
  const c = o.customer || {};
  return {
    id: c.customerId || c.id || o.customer_id || c.email || "unknown",
    name:
      c.fullName ||
      c.customer_name ||
      o.full_name ||
      o.customer_name ||
      o.name ||
      "—",
    email: c.email || o.customer_email || o.email || "",
    phone: c.phone || o.phone_number || o.phone || "",
    address: c.address || o.address || "",
  };
};
const orderDateOf = (o) =>
  o.orderDate || o.order_date || o.created_at || o.createdAt || "";
const totalAmountOf = (o) =>
  Number(o.totalAmount ?? o.total_amount ?? o.total ?? 0) || 0;

async function fetchMembers() {
  const res = await fetch(API_ORDERS_ADMIN, { credentials: "include" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const j = await res.json().catch(() => ({}));
  const orders =
    j?.data || j?.items || j?.rows || j?.list || j?.result?.items || [];

  const map = new Map();
  for (const o of orders) {
    const cust = pickCustomerInfo(o);
    if (!map.has(cust.id)) {
      map.set(cust.id, {
        id: cust.id,
        name: cust.name,
        email: cust.email,
        phone: cust.phone,
        address: cust.address,
        orders: 0,
        spent: 0,
        lastDate: orderDateOf(o),
      });
    }
    const m = map.get(cust.id);
    m.orders += 1;
    if (isCountableStatus(o.status || o.order_status)) {
      m.spent += totalAmountOf(o); // tính cả “Chờ xử lý”, trừ đơn bị huỷ/hoàn
    }
    const d = orderDateOf(o);
    if (d && (!m.lastDate || new Date(d) > new Date(m.lastDate)))
      m.lastDate = d;
  }

  const arr = Array.from(map.values()).sort((a, b) => b.spent - a.spent);
  arr.forEach((m) => (m.tier = tierOf(m.spent)));
  return arr;
}

function renderTable(rows, tbody) {
  tbody.innerHTML = rows.length
    ? rows
        .map(
          (m, i) => `
      <tr>
        <td class="text-muted">${i + 1}</td>
        <td><div class="fw-semibold">${
          m.name || "—"
        }</div><div class="small text-muted">${m.email || ""}</div></td>
        <td>${m.phone || ""}</td>
        <td class="text-end">${fmt(m.spent)}₫</td>
        <td><span class="badge text-bg-primary">${m.tier.name}</span></td>
        <td class="text-center">${m.orders}</td>
        <td class="small text-muted">${
          m.lastDate
            ? new Date(String(m.lastDate).replace(" ", "T")).toLocaleString(
                "vi-VN"
              )
            : ""
        }</td>
      </tr>
    `
        )
        .join("")
    : `<tr><td colspan="7" class="text-muted p-3">Không có dữ liệu.</td></tr>`;
}

export async function renderMembers(view) {
  view.innerHTML = `
    <div class="p-3">
      <div class="h4 mb-3">Quản lý thành viên</div>
      <div class="row g-2 align-items-end mb-2">
        <div class="col-sm-6 col-md-4">
          <label class="form-label">Tìm theo tên / email / SĐT</label>
          <input id="memSearch" class="form-control form-control-sm" placeholder="gõ để lọc nhanh…"/>
        </div>
        <div class="col-sm-4 col-md-3">
          <label class="form-label">Lọc hạng</label>
          <select id="memTier" class="form-select form-select-sm">
            <option value="all">Tất cả</option>
            <option value="diamond">Kim cương</option>
            <option value="gold">Vàng</option>
            <option value="silver">Bạc</option>
            <option value="member">Thành viên</option>
          </select>
        </div>
      </div>
      <div class="table-responsive mt-2">
        <table class="table table-sm align-middle">
          <thead class="table-light">
            <tr><th>#</th><th>Khách hàng</th><th>SĐT</th><th class="text-end">Tổng chi tiêu</th><th>Hạng</th><th class="text-center">Đơn</th><th>Cập nhật</th></tr>
          </thead>
          <tbody id="memBody"><tr><td colspan="7" class="text-muted p-3">Đang tải…</td></tr></tbody>
        </table>
      </div>
    </div>
  `;

  const tbody = $("#memBody", view);
  const search = $("#memSearch", view);
  const tierSel = $("#memTier", view);

  let DATA = [];
  try {
    DATA = await fetchMembers();
  } catch (e) {
    console.error("[members] fetch error:", e);
    tbody.innerHTML = `<tr><td colspan="7"><div class="alert alert-danger">Không tải được dữ liệu thành viên.</div></td></tr>`;
    return;
  }

  const apply = () => {
    const kw = (search.value || "").trim().toLowerCase();
    const t = tierSel.value;
    const rows = DATA.filter((m) => {
      const hitKW =
        !kw ||
        [m.name, m.email, m.phone].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(kw)
        );
      const hitT = t === "all" || m.tier.key === t;
      return hitKW && hitT;
    });
    renderTable(rows, tbody);
  };

  search.addEventListener("input", apply);
  tierSel.addEventListener("change", apply);
  apply();
}
