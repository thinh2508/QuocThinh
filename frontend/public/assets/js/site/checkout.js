// /public/assets/js/checkout.js
const APP_BASE = window.APP_BASE || "http://localhost:8080/WebMensta";
const ASSET_DIR_PRODUCTS = "/assets/img/products/";
const ASSET_NO_IMAGE = "/assets/img/no-image.png";

/* ============= helpers ============= */
const $ = (s, r = document) => r.querySelector(s);
function fetchJSON(url, opt = {}) {
  const cfg = {
    credentials: "include",
    mode: "cors",
    cache: "no-store",
    headers: Object.assign({ Accept: "application/json" }, opt.headers || {}),
  };
  if (opt.method) cfg.method = opt.method;
  if (opt.body) cfg.body = opt.body;
  return fetch(url, cfg).then(async (r) => {
    const txt = await r.text().catch(() => "");
    let data = null;
    try {
      data = JSON.parse(txt);
    } catch {}
    return { ok: r.ok, status: r.status, data, txt };
  });
}
const fmt = (n) => {
  try {
    return Number(n || 0).toLocaleString("vi-VN");
  } catch {
    return n || "0";
  }
};
function fixVN(s) {
  if (!s || typeof s !== "string") return s;
  if (!/[Ã�Â]/.test(s)) return s;
  try {
    return decodeURIComponent(escape(s));
  } catch {
    return s;
  }
}
function buildAssetUrl(item) {
  const f =
    item.imageUrl ||
    item.image_url ||
    item.image ||
    item.file_name ||
    item.thumbnail ||
    "";
  if (f)
    return /^https?:\/\//i.test(f)
      ? f
      : ASSET_DIR_PRODUCTS + String(f).replace(/^\/+/, "");
  return ASSET_NO_IMAGE;
}

/* ============= cart ============= */
/** Hỗ trợ 3 kiểu:
 *  - "[{...},{...}]"  (mảng JSON)
 *  - "{...}"          (1 object JSON)
 *  - "{...},{...}"    (nhiều object nối bằng dấu phẩy, KHÔNG ngoặc vuông)
 */
function getCart() {
  const raw = localStorage.getItem("checkoutProduct");
  if (!raw) return [];
  const s = raw.trim();
  try {
    if (s.startsWith("[")) return JSON.parse(s);
    if (s.startsWith("{")) return [JSON.parse(s)];
    // chuỗi nhiều object ngăn bằng dấu phẩy
    return JSON.parse("[" + s + "]");
  } catch {
    return [];
  }
}
const cart = getCart();

/* ============= render cart ============= */
(function renderCart() {
  const wrap = $("#checkoutProducts");
  if (!wrap) return;
  wrap.innerHTML = "";

  let total = 0;
  cart.forEach((it) => {
    const name = fixVN(
      it.productName || it.name || it.product_id || it.productId || ""
    );
    const color = fixVN(it.color || "-");
    const sizeText = it.size
      ? it.size
      : Array.isArray(it.sizes)
      ? it.sizes.join(", ")
      : "-";
    const qty = Number(it.qty || it.quantity || 1);
    const price = Number(it.price || 0);
    total += price * qty;

    const img = buildAssetUrl(it);
    const div = document.createElement("div");
    div.className = "checkout-product";
    div.innerHTML = `
      <img src="${img}" onerror="this.onerror=null;this.src='${ASSET_NO_IMAGE}'" alt="${name}">
      <div class="checkout-product-info">
        <p><strong>${name}</strong></p>
        <p>Màu: ${color}</p>
        <p>Size: ${sizeText}</p>
        <p>Số lượng: ${qty}</p>
        <p>Giá: ${fmt(price)}₫</p>
      </div>`;
    wrap.appendChild(div);
  });

  if (cart.length) {
    const totalDiv = document.createElement("div");
    totalDiv.className = "checkout-product-total";
    totalDiv.textContent = `Tổng cộng: ${fmt(total)}₫`;
    wrap.appendChild(totalDiv);
  } else {
    wrap.innerHTML = `<div class="muted">Giỏ hàng trống.</div>`;
  }
})();

/* ============= load customer (/me + /api/customers/me) ============= */
async function loadCustomer() {
  try {
    const m = await fetchJSON(`${APP_BASE}/me`);
    if (!m.ok || !m.data || m.data.authenticated === false) return;

    let fullName = m.data.fullName || m.data.full_name || "";
    let phone = m.data.phone || m.data.phone_number || "";
    let address = m.data.address || m.data.shipping_address || "";

    const c = await fetchJSON(`${APP_BASE}/api/customers/me`);
    if (c.ok && c.data) {
      const cust = c.data.customer || c.data;
      fullName = cust.customer_name || cust.fullName || fullName || "";
      phone = cust.phone_number || cust.phone || phone || "";
      address = cust.address || address || "";
    }

    $("#fullName") && ($("#fullName").value = fullName);
    $("#phone") && ($("#phone").value = phone);
    $("#address") && ($("#address").value = address);
  } catch (err) {
    console.warn("[checkout] loadCustomer failed:", err);
  }
}
document.addEventListener("DOMContentLoaded", loadCustomer);

/* ============= submit order ============= */
$("#checkoutForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!cart.length) {
    alert("Giỏ hàng trống!");
    return;
  }

  const fullName = $("#fullName")?.value.trim() || "";
  const phone = $("#phone")?.value.trim() || "";
  const address = $("#address")?.value.trim() || "";
  const paymentMethod = $("#payment")?.value || "";
  const note = $("#note")?.value || "";

  const items = cart.map((i) => {
    const pid = i.productId || i.product_id;
    const qty = Number(i.qty || i.quantity || 1);
    const price = Number(i.price || 0);
    return {
      productId: pid,
      product_id: pid,
      qty,
      quantity: qty,
      price,
      size: i.size || (Array.isArray(i.sizes) ? i.sizes[0] : ""),
      total_price: price * qty,
    };
  });

  const payload = {
    fullName,
    full_name: fullName,
    phone,
    phone_number: phone,
    address,
    paymentMethod,
    payment_method: paymentMethod,
    note,
    items,
  };

  try {
    const r = await fetch(`${APP_BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const txt = await r.text().catch(() => "");
    let data = null;
    try {
      data = JSON.parse(txt);
    } catch {}

    if (r.ok && data && data.success) {
      // lưu lại mã đơn để trang profile lấy hiển thị nếu muốn
      sessionStorage.setItem("lastOrderId", data.orderId || data.id || "");
      alert("Đặt hàng thành công!");

      // XÓA dữ liệu checkout tạm (không đụng giỏ hàng tổng, tuỳ ý bạn)
      localStorage.removeItem("checkoutProduct");

      // ➜ CHUYỂN TỚI MỤC ORDERS TRONG PROFILE
      window.location.href = "/profile.html#orders";
      return;
    }

    console.error("[checkout] server error:", r.status, data || txt);
    alert(
      "Đặt hàng thất bại (" +
        r.status +
        "): " +
        (data?.message || data?.error || txt || "SERVER")
    );
  } catch (err) {
    console.error("[checkout] fetch error:", err);
    alert("Có lỗi khi kết nối máy chủ.");
  }
});
