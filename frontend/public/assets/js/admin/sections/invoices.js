// /public/assets/js/admin/sections/invoices.js
import { APP_BASE } from "../../api/http.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

function cssOnce() {
  if (document.getElementById("inv-sec-css")) return;
  const st = document.createElement("style");
  st.id = "inv-sec-css";
  st.textContent = `
    .sec-inv { padding:16px 20px; }
    .sec-inv h1{ font-size:22px; font-weight:600; margin:0 0 6px }
    .sec-inv .toolbar { display:grid; grid-template-columns: 140px 140px 140px 1fr auto; gap:10px; align-items:center; }
    .sec-inv .toolbar input[type="date"], .sec-inv .toolbar select, .sec-inv .toolbar input[type="search"]{
      height:36px;border:1px solid #e5e7eb;border-radius:8px;padding:0 10px;font-size:14px;background:#fff;color:#111;
    }
    .sec-inv .btn { height:36px;padding:0 14px;border-radius:8px;border:1px solid #d1d5db;background:#f9fafb;color:#111; cursor:pointer; }
    .sec-inv .btn:hover { background:#f3f4f6 }
    .sec-inv .table { width:100%; border-collapse:collapse; margin-top:14px; }
    .sec-inv .table th, .sec-inv .table td { border-bottom:1px solid #f1f5f9; padding:10px 8px; font-size:14px; text-align:left; vertical-align:top;}
    .sec-inv .muted{ color:#6b7280; font-size:12px }
    .sec-inv .tag{ display:inline-block; padding:2px 6px; border-radius:999px; font-size:12px; background:#f3f4f6; border:1px solid #e5e7eb; color:#374151}
    .sec-inv .money{ text-align:right; white-space:nowrap }
    .sec-inv .pager{ display:flex; gap:8px; margin-top:10px }
    .sec-inv .row-toggle { cursor:pointer }
    .sec-inv .items{ background:#fafafa }
    .sec-inv .items ul{ margin:8px 0 0 0; padding:0 0 8px 18px }
  `;
  document.head.appendChild(st);
}

const money = (n) => Math.round(+n || 0).toLocaleString("vi-VN") + "đ";
const toYMD = (d) => {
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  const src = payload?.result || payload;
  return src?.items || src?.rows || src?.list || src?.data || [];
}

async function getJSON(url) {
  const r = await fetch(url, { credentials: "include" });
  const txt = await r.text();
  let j = {};
  try {
    j = JSON.parse(txt);
  } catch {}
  if (!r.ok) {
    const msg = j?.error || j?.message || `HTTP ${r.status}`;
    throw new Error(msg);
  }
  return j;
}

export async function renderInvoices(view, ctx) {
  cssOnce();
  ctx?.setActive?.("chitiethoadon");

  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);

  view.innerHTML = `
    <div class="sec-inv">
      <h1>Chi tiết hóa đơn</h1>
      <div class="toolbar">
        <input type="date" id="f-from" value="${toYMD(from)}">
        <input type="date" id="f-to" value="${toYMD(to)}">
        <select id="f-status">
          <option value="">Tất cả</option>
          <option value="PAID">PAID</option>
          <option value="UNPAID">UNPAID</option>
          <option value="REFUND">REFUND</option>
        </select>
        <input id="f-q" type="search" placeholder="Mã HĐ / khách / email…">
        <button class="btn" id="btn-filter">Lọc</button>
      </div>

      <table class="table" id="tbl">
        <thead>
          <tr>
            <th>Mã HĐ</th>
            <th>Ngày</th>
            <th>Khách hàng</th>
            <th class="money">Tổng tiền</th>
            <th>Trạng thái</th>
          </tr>
        </thead>
        <tbody id="rows"><tr><td class="muted" colspan="5">Đang tải…</td></tr></tbody>
      </table>

      <div class="pager">
        <button class="btn" id="prev">&laquo; Trước</button>
        <button class="btn" id="next">Sau &raquo;</button>
        <span id="page" class="muted" style="align-self:center;margin-left:8px"></span>
      </div>
    </div>
  `;

  const state = { page: 1, size: 10 };

  async function load() {
    const f = $("#f-from").value || "2000-01-01";
    const t = $("#f-to").value || "2099-12-31";
    const status = $("#f-status").value || "";
    const q = $("#f-q").value || "";

    const url = `${APP_BASE}/api/admin/invoices?from=${encodeURIComponent(
      f
    )}&to=${encodeURIComponent(t)}&status=${encodeURIComponent(
      status
    )}&q=${encodeURIComponent(q)}&page=${state.page}&size=${state.size}`;
    let rows = $("#rows");
    rows.innerHTML = `<tr><td class="muted" colspan="5">Đang tải…</td></tr>`;

    try {
      const data = await getJSON(url);
      const list = normalizeList(data);
      const total = data.total ?? data.result?.total ?? list.length;
      const page = data.page ?? data.result?.page ?? state.page;
      const pages =
        data.pages ??
        data.result?.pages ??
        (state.size ? Math.max(1, Math.ceil(total / state.size)) : 1);

      rows.innerHTML = list.length
        ? list
            .map((it) => {
              const id = it.invoice_id || it.invoiceId || "";
              const date = it.created_at || it.createdAt || "";
              const name = it.customer_name || it.customerName || "-";
              const email = it.customer_email || it.customerEmail || "";
              const totalAmt = it.total_amount || it.totalAmount || 0;
              const status = (it.status || "").toUpperCase();

              return `<tr class="row-toggle" data-id="${id}">
                <td>${id}</td>
                <td>${
                  date
                    ? new Date(String(date).replace(" ", "T")).toLocaleString(
                        "vi-VN"
                      )
                    : ""
                }</td>
                <td>${name}<div class="muted">${email}</div></td>
                <td class="money">${money(totalAmt)}</td>
                <td><span class="tag">${status}</span></td>
              </tr>
              <tr class="items" data-items="${id}" style="display:none">
                <td colspan="5" class="muted">Đang tải chi tiết…</td>
              </tr>`;
            })
            .join("")
        : `<tr><td class="muted" colspan="5">Không có hóa đơn.</td></tr>`;

      // toggle chi tiết
      $$(".row-toggle", $("#tbl")).forEach((tr) => {
        tr.addEventListener("click", async () => {
          const id = tr.dataset.id;
          const row = $(`tr.items[data-items="${id}"]`, $("#tbl"));
          const show = row.style.display === "none";
          $$(".items", $("#tbl")).forEach((e) => (e.style.display = "none"));
          if (!show) return (row.style.display = "none");
          row.style.display = "";
          try {
            const d = await getJSON(
              `${APP_BASE}/api/admin/invoices?id=${encodeURIComponent(id)}`
            );
            const items = d?.invoice?.items || d?.items || [];
            row.innerHTML = `<td colspan="5">
              <div class="muted" style="margin-bottom:6px">Sản phẩm trong hóa đơn</div>
              ${
                items.length
                  ? `<ul>${items
                      .map(
                        (p) =>
                          `<li>${p.product_id || p.productId} • SL: ${
                            p.quantity
                          } • Đơn giá: ${money(
                            p.unit_price || p.unitPrice
                          )}</li>`
                      )
                      .join("")}</ul>`
                  : `<div class="muted">Không có chi tiết.</div>`
              }
            </td>`;
          } catch (e) {
            row.innerHTML = `<td colspan="5" class="muted">Không tải được chi tiết: ${
              e.message || e
            }</td>`;
          }
        });
      });

      $("#page").textContent = `Trang ${page}/${pages}`;
      $("#prev").disabled = page <= 1;
      $("#next").disabled = page >= pages;
    } catch (e) {
      console.error("[invoices] load error:", e);
      rows.innerHTML = `<tr><td colspan="5"><div class="alert alert-danger">Không thể tải hóa đơn: ${
        e.message || e
      }</div></td></tr>`;
      $("#page").textContent = "";
      $("#prev").disabled = true;
      $("#next").disabled = true;
    }
  }

  $("#btn-filter").addEventListener("click", () => {
    state.page = 1;
    load();
  });
  $("#prev").addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      load();
    }
  });
  $("#next").addEventListener("click", () => {
    state.page++;
    load();
  });

  await load();
}
