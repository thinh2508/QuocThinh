/* Cart page logic */
const APP_BASE = (window.APP_BASE || "http://localhost:8080/WebMensta").replace(
  /\/$/,
  ""
);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const ASSET_DIR = "/assets/img/products/";
const NOIMG = "/assets/img/no-image.png";

const money = (n) => Math.round(+n || 0).toLocaleString("vi-VN") + "đ";

/* ---------- Storage helpers ---------- */
function readCart() {
  try {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  } catch {
    return [];
  }
}
function writeCart(items) {
  localStorage.setItem("cart", JSON.stringify(items || []));
}

/* Nếu trước đó nhấn “Mua ngay”, đẩy sang cart để hiển thị */
(function migrateBuyNowToCart() {
  const s = localStorage.getItem("checkoutProduct");
  if (s && !localStorage.getItem("cart")) {
    try {
      const obj = JSON.parse(s);
      if (obj && obj.productId) writeCart([obj]);
    } catch {
      /* ignore */
    }
  }
})();

/* ---------- Lấy tồn kho (tùy chọn) ---------- */
async function fetchProductRaw(pid) {
  const urls = [
    `${APP_BASE}/api/public/products/${encodeURIComponent(pid)}`,
    `${APP_BASE}/api/products/${encodeURIComponent(pid)}`,
    `${APP_BASE}/api/public/products?id=${encodeURIComponent(pid)}`,
    `${APP_BASE}/api/product?productId=${encodeURIComponent(pid)}`,
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u, { credentials: "include", cache: "no-store" });
      const t = await r.text();
      const j = JSON.parse(t);
      if (r.ok && j) return j.product || j.data || j;
    } catch (_) {}
  }
  return null;
}
async function fetchStock(pid, size) {
  const raw = await fetchProductRaw(pid);
  if (!raw) return null;
  const stockMap =
    raw.stock && typeof raw.stock === "object" ? raw.stock : null;
  if (stockMap && size) {
    const q = Number(stockMap[size] ?? 0);
    return isNaN(q) ? null : q;
  }
  if (typeof raw.stock_quantity !== "undefined")
    return Number(raw.stock_quantity) || null;
  return null;
}

/* ---------- Render ---------- */
const listEl = $("#cartList");
const checkAllEl = $("#checkAll");
const selCountEl = $("#selCount");
const totalEl = $("#grandTotal");

function buildItemHTML(it, i) {
  const img = it.image || ASSET_DIR + (it.productId || it.id) + ".jpg";
  const price = Number(it.price || 0);
  const qty = Number(it.qty || 1);
  const total = price * qty;

  return `
  <article class="item-card card" data-idx="${i}">
    <div class="item-left">
      <input class="check" type="checkbox" ${
        it._checked !== false ? "checked" : ""
      }/>
      <img class="item-img" src="${img}" onerror="this.src='${NOIMG}'" alt="">
      <div class="item-info">
        <div class="item-name">${
          it.name || it.productName || it.product_id || it.productId
        }</div>
        <div class="item-meta">
          ${
            it.color
              ? `<span><i class="fa-solid fa-droplet"></i> ${it.color}</span>`
              : ""
          }
          ${
            it.size
              ? `<span><i class="fa-solid fa-shirt"></i> ${it.size}</span>`
              : ""
          }
          <span>Đơn giá: <b>${money(price)}</b></span>
        </div>
        <div class="stock"><i class="fa-solid fa-boxes-stacked"></i>
          <span id="stock-${i}">
            ${
              typeof it.stock === "number"
                ? `Còn lại: ${it.stock} sản phẩm`
                : `Đang kiểm tra tồn kho...`
            }
          </span>
        </div>
      </div>
    </div>

    <div class="item-right">
      <div class="item-actions">
        <div class="qty-row">
          <button class="qty-btn btn-dec">–</button>
          <input class="qty-input" type="number" min="1" value="${qty}" />
          <button class="qty-btn btn-inc">+</button>
        </div>
       <button class="btn-del" title="Xóa">Xóa</button>
      </div>
      <div class="item-total">${money(total)}</div>
    </div>
  </article>`;
}

async function render() {
  const items = readCart();

  if (!items.length) {
    listEl.innerHTML = `<div class="card" style="padding:16px">Giỏ hàng trống.</div>`;
    checkAllEl.checked = false;
    selCountEl.textContent = "0 đã chọn";
    totalEl.textContent = "0đ";
    return;
  }

  listEl.innerHTML = items.map(buildItemHTML).join("");

  // Lấy tồn kho (nếu chưa có) -> cập nhật
  items.forEach(async (it, i) => {
    if (typeof it.stock !== "number") {
      const q = await fetchStock(it.productId || it.id, it.size);
      if (q !== null) {
        it.stock = q;
        writeCart(items);
      }
      const s = $(`#stock-${i}`);
      if (s)
        s.textContent =
          q !== null ? `Còn lại: ${q} sản phẩm` : "Không rõ tồn kho";
    }
  });

  bindEvents();
  updateSummary();
}

function bindEvents() {
  if (listEl._bound) return; // tránh gắn trùng
  listEl._bound = true;

  // Click: checkbox, xóa, tăng/giảm
  listEl.addEventListener("click", (e) => {
    const card = e.target.closest(".item-card");
    if (!card) return;
    const idx = Number(card.dataset.idx);
    const items = readCart();
    const item = items[idx];

    if (e.target.classList.contains("check")) {
      item._checked = e.target.checked;
      writeCart(items);
      updateSummary();
      return;
    }

    if (e.target.closest(".btn-del")) {
      items.splice(idx, 1);
      writeCart(items);
      render();
      return;
    }

    if (e.target.closest(".btn-dec")) {
      const input = card.querySelector(".qty-input");
      input.value = Math.max(1, Number(input.value || 1) - 1);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
    if (e.target.closest(".btn-inc")) {
      const input = card.querySelector(".qty-input");
      const newVal = Number(input.value || 1) + 1;
      const stock = typeof item.stock === "number" ? item.stock : Infinity;
      input.value = Math.min(newVal, stock || newVal);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
  });

  // Cập nhật ngay khi GÕ (input)
  listEl.addEventListener("input", (e) => {
    if (!e.target.classList.contains("qty-input")) return;
    const card = e.target.closest(".item-card");
    const idx = Number(card.dataset.idx);
    const items = readCart();
    const it = items[idx];

    let v = Number(e.target.value || 1);
    if (!Number.isFinite(v) || v <= 0) v = 1;
    const stock = typeof it.stock === "number" ? it.stock : Infinity;
    if (stock) v = Math.min(v, stock);

    it.qty = v;
    writeCart(items);

    const unit = Number(it.price || 0);
    $(".item-total", card).textContent = money(unit * v);
    updateSummary();
  });

  // Và cả khi change/blur để chuẩn hoá giá trị
  listEl.addEventListener("change", (e) => {
    if (!e.target.classList.contains("qty-input")) return;
    const card = e.target.closest(".item-card");
    const idx = Number(card.dataset.idx);
    const items = readCart();
    const it = items[idx];

    let v = Math.max(1, Number(e.target.value || 1));
    const stock = typeof it.stock === "number" ? it.stock : Infinity;
    if (stock) v = Math.min(v, stock);

    it.qty = v;
    writeCart(items);

    const unit = Number(it.price || 0);
    $(".item-total", card).textContent = money(unit * v);
    e.target.value = v;
    updateSummary();
  });

  // Chọn tất cả
  checkAllEl.onchange = () => {
    const items = readCart();
    items.forEach((it) => (it._checked = checkAllEl.checked));
    writeCart(items);
    $$(".item-card .check", listEl).forEach(
      (el) => (el.checked = checkAllEl.checked)
    );
    updateSummary();
  };

  // Điều hướng
  $("#btnBack").onclick = () => history.back();

  // THANH TOÁN: đọc trực tiếp từ DOM để chắc chắn số lượng mới nhất
  $("#btnCheckout").onclick = () => {
    const cards = $$(".item-card", listEl);
    if (!cards.length) {
      alert("Giỏ hàng trống.");
      return;
    }

    const items = readCart();
    const picked = [];
    for (const card of cards) {
      const idx = Number(card.dataset.idx);
      const base = items[idx];
      const checked = $(".check", card).checked;
      if (!checked) continue;

      const qty = Math.max(1, Number($(".qty-input", card).value || 1));
      picked.push({ ...base, qty });
    }

    if (!picked.length) {
      alert("Vui lòng chọn ít nhất 1 sản phẩm để thanh toán.");
      return;
    }

    const payload = picked
      .map((it) =>
        JSON.stringify({
          productId: it.productId || it.id,
          productName: it.name || it.productName,
          price: Number(it.price || 0),
          qty: Number(it.qty || 1),
          size: it.size || "",
          color: it.color || "",
          imageUrl: it.image || "",
        })
      )
      .join(",");

    localStorage.setItem("checkoutProduct", payload);
    window.location.href = "/checkout.html";
  };
}

function updateSummary() {
  const items = readCart();
  const selected = items.filter((it) => it._checked !== false);
  selCountEl.textContent = `${selected.length} đã chọn`;
  checkAllEl.checked = selected.length === items.length && items.length > 0;

  const sum = selected.reduce(
    (s, it) => s + Number(it.price || 0) * Number(it.qty || 1),
    0
  );
  totalEl.textContent = money(sum);
}

/* boot */
document.addEventListener("DOMContentLoaded", render);
