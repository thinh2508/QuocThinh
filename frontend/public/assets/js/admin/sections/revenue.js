import { APP_BASE } from "../../api/http.js";

const $ = (s, r = document) => r.querySelector(s);
const money = (n) => Math.round(+n || 0).toLocaleString("vi-VN") + "đ";
const toYMD = (d) => {
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

function cssOnce() {
  if (document.getElementById("rev-sec-css")) return;
  const st = document.createElement("style");
  st.id = "rev-sec-css";
  st.textContent = `
    .sec-rev{padding:16px 20px}
    .sec-rev h1{font-size:20px;font-weight:600;margin:0 0 6px}
    .sec-rev .toolbar{display:grid;grid-template-columns:140px 140px auto 140px;gap:10px;align-items:center}
    .sec-rev .toolbar input[type="date"], .sec-rev .toolbar .btn, .sec-rev .toolbar .mode button{
      height:36px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;color:#111;font-size:14px;padding:0 12px}
    .sec-rev .toolbar .btn{background:#f9fafb}
    .sec-rev .toolbar .btn:hover{background:#f3f4f6}
    .sec-rev .toolbar .mode{display:flex;gap:8px}
    .sec-rev .toolbar .mode .on{background:#2563eb;color:#fff;border-color:#2563eb}
    .sec-rev .stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:12px 0}
    .sec-rev .card{border:1px solid #e5e7eb;border-radius:10px;background:#fff;padding:10px}
    .sec-rev .title{font-size:12px;color:#6b7280}
    .sec-rev .value{font-size:16px;font-weight:600;margin-top:2px}
    .sec-rev table{width:100%;border-collapse:collapse;margin-top:10px}
    .sec-rev th,.sec-rev td{border-bottom:1px solid #f1f5f9;padding:8px;font-size:14px;text-align:left}
    .sec-rev .money{text-align:right;white-space:nowrap}
  `;
  document.head.appendChild(st);
}

async function getJSON(url) {
  const r = await fetch(url, { credentials: "include" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false)
    throw new Error(j.error || j.message || r.status);
  return j;
}

/** Lấy toàn bộ đơn trong khoảng thời gian (không lọc trạng thái) */
async function fetchOrders(from, to) {
  const qs = new URLSearchParams({ from, to }).toString();
  // ưu tiên từ orders
  try {
    const j = await getJSON(`${APP_BASE}/api/admin/orders?${qs}`);
    return j?.items || j?.data || j?.rows || j?.list || j?.result?.items || [];
  } catch {}
  // fallback invoices (nếu cần)
  try {
    const j = await getJSON(`${APP_BASE}/api/admin/invoices?${qs}`);
    return j?.items || j?.data || j?.rows || j?.list || j?.result?.items || [];
  } catch {}
  return [];
}

function aggregateRevenue(items, mode = "day") {
  const keyOf = (row) => {
    const raw =
      row.orderDate || row.order_date || row.created_at || row.createdAt || "";
    const s = String(raw);
    return mode === "month" ? s.slice(0, 7) : s.slice(0, 10); // YYYY-MM or YYYY-MM-DD
  };
  const amtOf = (row) =>
    Number(row.total_amount ?? row.totalAmount ?? row.total ?? 0);

  const map = new Map();
  for (const r of items) {
    const k = keyOf(r) || "N/A";
    map.set(k, (map.get(k) || 0) + amtOf(r));
  }
  const series = [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const total = series.reduce((s, it) => s + it.value, 0);
  const max = series.reduce((m, it) => (it.value > m.value ? it : m), {
    label: "",
    value: 0,
  });
  return { series, kpi: { total, maxLabel: max.label, maxValue: max.value } };
}

export async function renderRevenue(view, ctx) {
  cssOnce();
  ctx?.setActive?.("doanhthu");

  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);

  view.innerHTML = `
    <div class="sec-rev">
      <h1>Doanh thu</h1>
      <div class="toolbar">
        <input type="date" id="f-from" value="${toYMD(from)}">
        <input type="date" id="f-to" value="${toYMD(to)}">
        <div class="mode">
          <button class="on" id="m-day">Theo ngày</button>
          <button id="m-month">Theo tháng</button>
        </div>
        <button class="btn" id="btn-view">Xem</button>
      </div>

      <div class="stats">
        <div class="card"><div class="title">Tổng doanh thu</div><div class="value" id="s-total">0đ</div></div>
        <div class="card"><div class="title">Ngày/tháng cao nhất</div><div class="value" id="s-top-day">—</div></div>
        <div class="card"><div class="title">Giá trị cao nhất</div><div class="value" id="s-top-amount">0đ</div></div>
      </div>

      <div class="card">
        <div class="title" id="chart-title">Bảng doanh thu</div>
        <table>
          <thead><tr><th>Ngày/Tháng</th><th class="money">Doanh thu</th></tr></thead>
          <tbody id="rev-rows"><tr><td class="muted" colspan="2">Đang tải…</td></tr></tbody>
        </table>
      </div>
    </div>
  `;

  const state = { mode: "day" };
  $("#m-day").onclick = () => {
    state.mode = "day";
    $("#m-day").classList.add("on");
    $("#m-month").classList.remove("on");
  };
  $("#m-month").onclick = () => {
    state.mode = "month";
    $("#m-month").classList.add("on");
    $("#m-day").classList.remove("on");
  };

  async function load() {
    const f = $("#f-from").value || "2000-01-01";
    const t = $("#f-to").value || "2099-12-31";
    $(
      "#rev-rows"
    ).innerHTML = `<tr><td class="muted" colspan="2">Đang tải…</td></tr>`;
    try {
      const orders = await fetchOrders(f, t);
      const { series, kpi } = aggregateRevenue(orders, state.mode);

      $("#rev-rows").innerHTML = series.length
        ? series
            .map(
              (it) =>
                `<tr><td>${it.label}</td><td class="money">${money(
                  it.value
                )}</td></tr>`
            )
            .join("")
        : `<tr><td class="muted" colspan="2">Không có dữ liệu.</td></tr>`;

      $("#s-total").textContent = money(kpi.total || 0);
      $("#s-top-day").textContent = kpi.maxLabel || "—";
      $("#s-top-amount").textContent = money(kpi.maxValue || 0);
      $("#chart-title").textContent =
        state.mode === "month"
          ? "Bảng doanh thu theo tháng"
          : "Bảng doanh thu theo ngày";
    } catch (e) {
      console.error("[revenue] load error:", e);
      $(
        "#rev-rows"
      ).innerHTML = `<tr><td class="muted" colspan="2">Không thể tải dữ liệu.</td></tr>`;
      $("#s-total").textContent = "0đ";
      $("#s-top-day").textContent = "—";
      $("#s-top-amount").textContent = "0đ";
    }
  }

  $("#btn-view").onclick = load;
  await load();
}
