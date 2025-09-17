// /assets/js/site/orders.js

const APP_BASE = window.APP_BASE || "http://localhost:8080/WebMensta";

const ordersContainer = document.getElementById("ordersContainer");
const statusFilter = document.getElementById("statusFilter");
const btnAll = document.getElementById("btnAll");
const btnHome = document.getElementById("btnHome");

const STATUS_STEPS = [
  "Chờ xử lý",
  "Đã xác nhận",
  "Đang giao hàng",
  "Đã giao hàng",
  "Đã nhận hàng",
];

// ---------- API ----------
async function fetchOrders(status = "all") {
  try {
    let url = `${APP_BASE}/api/orders`;
    if (status && status !== "all")
      url += `?status=${encodeURIComponent(status)}`;

    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (!data.success) {
      ordersContainer.innerHTML = `<p>${
        data.message || "Không tải được đơn hàng"
      }</p>`;
      return;
    }
    renderOrders(data.orders || []);
  } catch (err) {
    console.error(err);
    ordersContainer.innerHTML = "<p>Lỗi tải đơn hàng</p>";
  }
}

// ---------- Utils ----------
function num(v) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n.toLocaleString("vi-VN") : "0";
}
function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// ---------- Timeline helpers (GIỮ TIẾN ĐỘ) ----------
function getStep(tl) {
  const v = Number(tl.dataset.step);
  return Number.isFinite(v) ? v : 0;
}
function setStep(tl, step) {
  tl.dataset.step = String(step);
  applyProgressByStep(tl, step);
}
function applyProgressByStep(tl, step) {
  const nodes = tl.querySelectorAll(".timeline-step");
  nodes.forEach((n, i) => n.classList.toggle("active", i <= step));
  const ratio = step / Math.max(1, nodes.length - 1);
  tl.style.setProperty("--progressRatio", ratio.toString());
}

// Mô phỏng 5s/bước – chỉ chạy 1 lần
function simulateTimeline(tl) {
  const max = STATUS_STEPS.length - 1;

  if (tl.dataset.done === "1" || tl.dataset.started === "1") return; // đã chạy xong hoặc đã chạy rồi
  let current = getStep(tl);
  if (current >= max) {
    tl.dataset.done = "1";
    return;
  }

  tl.dataset.started = "1"; // đánh dấu đã bắt đầu 1 lần
  if (tl._timer) clearInterval(tl._timer);

  tl._timer = setInterval(() => {
    current = getStep(tl);
    if (current >= max) {
      clearInterval(tl._timer);
      tl.dataset.done = "1";
      return;
    }
    setStep(tl, current + 1);
  }, 5000);
}

// ---------- Render ----------
function renderOrders(orders) {
  ordersContainer.innerHTML = "";
  if (!orders.length) {
    ordersContainer.innerHTML = "<p>Chưa có đơn hàng nào</p>";
    return;
  }

  orders.forEach((order) => {
    const card = document.createElement("div");
    card.className = "order-card";

    const header = document.createElement("h2");
    header.textContent = `Đơn hàng #${order.orderId} - ${new Date(
      order.orderDate
    ).toLocaleString()}`;
    card.appendChild(header);

    const summary = document.createElement("div");
    summary.className = "order-summary";
    summary.innerHTML = `
      <div><b>Khách hàng:</b> ${esc(
        order.fullName || order.customer?.fullName
      )}</div>
      <div><b>Email:</b> ${esc(order.customer?.email)}</div>
      <div><b>Phone:</b> ${esc(order.phone || order.customer?.phone)}</div>
      <div><b>Địa chỉ:</b> ${esc(
        order.address || order.customer?.address
      )}</div>
    `;
    card.appendChild(summary);

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "details-btn";
    toggleBtn.textContent = "Xem chi tiết";
    card.appendChild(toggleBtn);

    const body = document.createElement("div");
    body.className = "order-body"; // ẩn mặc định (CSS .order-card .order-body { display:none })
    body.innerHTML = `
      <div class="order-items">
        <table>
          <thead>
            <tr>
              <th>Sản phẩm</th><th>Màu</th><th>Size</th>
              <th>Số lượng</th><th>Đơn giá</th><th>Tổng</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    `;
    const tbody = body.querySelector("tbody");
    (order.items || []).forEach((it) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${esc(it.name)}</td>
        <td>${esc(it.color)}</td>
        <td>${esc(it.size ?? "-")}</td>
        <td>${it.quantity ?? 0}</td>
        <td>${num(it.price)}₫</td>
        <td>${num(it.totalPrice)}₫</td>`;
      tbody.appendChild(tr);
    });

    // Timeline
    const tl = document.createElement("div");
    tl.className = "timeline";
    const wrap = document.createElement("div");
    wrap.className = "timeline-steps";
    STATUS_STEPS.forEach((s) => {
      const d = document.createElement("div");
      d.className = "timeline-step";
      d.innerHTML = `<div class="circle"></div><span>${s}</span>`;
      wrap.appendChild(d);
    });
    tl.appendChild(wrap);
    body.appendChild(tl);
    card.appendChild(body);

    // Set bước ban đầu (không tự chạy)
    const baseStep = Math.max(0, STATUS_STEPS.indexOf(order.status));
    setStep(tl, baseStep);
    if (baseStep >= STATUS_STEPS.length - 1) {
      tl.dataset.done = "1"; // đã xong → không mô phỏng nữa
      tl.dataset.started = "1"; // đánh dấu đã chạy để không auto start
    }

    // Toggle chi tiết: KHÔNG reset, chỉ chạy mô phỏng nếu chưa từng chạy & chưa xong
    let open = false;
    toggleBtn.addEventListener("click", () => {
      open = !open;
      card.classList.toggle("open", open);
      toggleBtn.textContent = open ? "Thu gọn" : "Xem chi tiết";
      if (open) simulateTimeline(tl);
    });

    ordersContainer.appendChild(card);
  });
}

// ---------- Events ----------
statusFilter?.addEventListener("change", () => fetchOrders(statusFilter.value));
btnAll?.addEventListener("click", () => fetchOrders("all"));
btnHome?.addEventListener(
  "click",
  () => (window.location.href = "/index.html")
);

// ---------- Init ----------
fetchOrders();
