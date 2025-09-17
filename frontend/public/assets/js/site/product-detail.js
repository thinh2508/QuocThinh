// /assets/js/site/product-detail.js
const APP_BASE = (window.APP_BASE || "http://localhost:8080/WebMensta").replace(
  /\/$/,
  ""
);
const ASSET_DIR = "/assets/img/products/";
const NOIMG = "/assets/img/no-image.png";

// --------------- helpers ---------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmt = (n) => Number(n || 0).toLocaleString("vi-VN");
const qs = new URLSearchParams(location.search);
const PID = qs.get("id") || qs.get("productId") || qs.get("pid");

// nhóm size fallback theo loại
const SIZE_MAP = {
  ao: ["S", "M", "L", "XL"],
  quan: ["28", "29", "30", "31", "32", "33", "34"],
  phukien: ["Freesize"],
};

// ---------- ảnh: ứng viên + fallback ----------
function buildImgCandidates(name, pid = PID) {
  const list = [];
  if (name) {
    const x = String(name).trim();
    if (/^https?:\/\//i.test(x)) return [x];
    if (x.startsWith("/")) list.push(`${APP_BASE}${x}`, x);
    const f = x.replace(/^\/+/, "");
    list.push(
      `${APP_BASE}/uploads/${f}`,
      `${APP_BASE}/uploads/product_images/${f}`,
      `${APP_BASE}/uploads/products/${f}`,
      `${APP_BASE}/product_images/${f}`,
      `${APP_BASE}/images/${f}`,
      `/${f}`
    );
  }
  if (pid) {
    list.push(
      `${APP_BASE}/uploads/${pid}.jpg`,
      `${APP_BASE}/product_images/${pid}.jpg`,
      `${APP_BASE}/images/${pid}.jpg`,
      `${ASSET_DIR}${pid}.jpg`
    );
  }
  list.push(NOIMG);
  return [...new Set(list)];
}
function setImgWithFallback(imgEl, candidates) {
  if (!imgEl) return;
  let i = 0;
  const next = () => {
    if (i >= candidates.length) return;
    imgEl.src = candidates[i++];
  };
  imgEl.addEventListener("error", next, { once: false });
  next();
}
function mainImageEl() {
  return (
    $("#mainImage") ||
    $("#productImage") ||
    $(".main-image img") ||
    $("img#anh")
  );
}

// ---------- fetch ----------
async function fetchJSON(url) {
  const r = await fetch(url, {
    headers: { Accept: "application/json" },
    credentials: "include",
    cache: "no-store",
    mode: "cors",
  });
  const t = await r.text();
  try {
    return { ok: r.ok, data: JSON.parse(t) };
  } catch {
    return { ok: r.ok, data: null, raw: t };
  }
}
async function loadProductRaw(id) {
  const urls = [
    `${APP_BASE}/api/public/products/${encodeURIComponent(id)}?_=${Date.now()}`,
    `${APP_BASE}/api/products/${encodeURIComponent(id)}?_=${Date.now()}`,
    `${APP_BASE}/api/public/products?id=${encodeURIComponent(
      id
    )}&_=${Date.now()}`,
    `${APP_BASE}/api/product?productId=${encodeURIComponent(
      id
    )}&_=${Date.now()}`,
  ];
  for (const u of urls) {
    try {
      const r = await fetchJSON(u);
      if (r.ok && r.data) return r.data.product || r.data.data || r.data;
    } catch {}
  }
  return null;
}

// ---------- tồn kho & SKU theo size ----------
function parseIntSafe(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

/** FE-đoán SKU theo pattern ID nếu BE chưa trả skuMap */
function guessSkuFromId(id, size) {
  const SZ = String(size || "").toUpperCase();
  let out = id;
  if (/S|M|L|XL$/.test(id.toUpperCase()) && /^(S|M|L|XL)$/.test(SZ)) {
    out = id.replace(/(S|M|L|XL)$/i, SZ);
  } else if (/(\d{2})$/.test(id) && /^\d+$/.test(SZ)) {
    // quần: 28..34
    out = id.replace(/\d{2}$/, SZ);
  } else if (/F$/i.test(id) && /^FREE/i.test(SZ)) {
    out = id.replace(/F$/i, "F");
  }
  return out;
}

/** Tạo map tồn kho theo size từ payload BE */
function buildStockMap(p, sizes) {
  // object trực tiếp
  if (p.stock && typeof p.stock === "object" && !Array.isArray(p.stock)) {
    const m = {};
    for (const [k, v] of Object.entries(p.stock)) m[k] = parseIntSafe(v, 0);
    return m;
  }
  // mảng biến thể
  const variantKeys = ["variants", "skus", "sizeList", "items", "children"];
  for (const k of variantKeys) {
    if (Array.isArray(p[k]) && p[k].length) {
      const m = {};
      for (const it of p[k]) {
        const s = it.size || it.SZ || it.label || it.name;
        const q =
          it.qty ?? it.quantity ?? it.stock ?? it.stock_quantity ?? it.stockQty;
        if (s) m[String(s)] = parseIntSafe(q, 0);
      }
      if (Object.keys(m).length) return m;
    }
  }
  // 1 số tổng -> áp cho tất cả
  const one =
    p.stock_quantity ?? p.total_stock ?? p.qty ?? p.stockQty ?? p.quantity;
  const total = parseIntSafe(one, null);
  const m = {};
  for (const s of sizes) m[s] = total != null ? total : 0;
  return m;
}

// ---- Local override: key theo SKU thật (không phải theo sản phẩm gốc) ----
const OVK = "stockOverrides_v2"; // bump version để tránh dùng dữ liệu cũ
const loadOverrides = () => {
  try {
    return JSON.parse(localStorage.getItem(OVK) || "{}");
  } catch {
    return {};
  }
};
const saveOverrides = (obj) => localStorage.setItem(OVK, JSON.stringify(obj));
const ovKey = (sku) => `SKU::${sku}`;
function getTakenBySku(sku) {
  const ov = loadOverrides();
  return parseIntSafe(ov[ovKey(sku)], 0);
}
function takeManyBySku(sku, qty) {
  const ov = loadOverrides();
  const k = ovKey(sku);
  ov[k] = parseIntSafe(ov[k], 0) + Math.max(1, qty | 0);
  saveOverrides(ov);
}

// Giỏ: đếm theo SKU đúng
function countInCartBySku(sku) {
  try {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    return cart
      .filter((it) => (it.productId || it.product_id || it.id) === sku)
      .reduce((s, it) => s + parseIntSafe(it.qty || it.quantity || 1, 1), 0);
  } catch {
    return 0;
  }
}

// ---------- normalize ----------
function normalizeProduct(p) {
  const id = p.product_id || p.id || PID || "";
  const name = p.product_name || p.productName || p.name || id;
  const price = p.price || p.unit_price || 0;
  const desc = p.description || p.short_description || "";

  const imageName =
    p.image || p.imageUrl || p.image_url || p.main_image || null;
  let images = [];
  if (Array.isArray(p.images) && p.images.length) images = p.images;
  else if (Array.isArray(p.gallery)) images = p.gallery;
  else if (imageName) images = [imageName];

  // colors
  let colors = [];
  if (Array.isArray(p.colors)) colors = p.colors;
  else if (Array.isArray(p.color)) colors = p.color;
  else if (typeof p.color === "string")
    colors = p.color
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  // đoán nhóm size từ type/name
  const type = (p.type_id || p.typeId || p.type_code || p.category_code || "")
    .toString()
    .toLowerCase();
  let group = "phukien";
  if (/ao|shirt|tee/.test(type) || /áo|shirt|tee/i.test(name)) group = "ao";
  else if (/quan|pant|jean/.test(type) || /quần|jean/i.test(name))
    group = "quan";
  const sizes = SIZE_MAP[group] || [];

  // tồn kho theo size
  const stock = buildStockMap(p, sizes);

  // skuMap do BE trả (khuyến nghị): { "S":"SP0110S", "M":"SP0110M", ... }
  const skuMap =
    p.skuMap ||
    p.sku_by_size ||
    p.sizeSkuMap ||
    // fallback đoán từ id:
    Object.fromEntries(sizes.map((s) => [s, guessSkuFromId(id, s)]));

  return {
    id,
    name,
    price,
    desc,
    imageName,
    images,
    colors,
    sizes,
    stock,
    skuMap,
  };
}

// ---------- render ----------
function renderProduct(prod) {
  $("#productName") && ($("#productName").textContent = prod.name);
  $("#productPrice") &&
    ($("#productPrice").textContent = fmt(prod.price) + " ₫");
  $("#productDesc") &&
    ($("#productDesc").textContent = prod.desc || "Đang cập nhật…");

  const main = mainImageEl();
  setImgWithFallback(main, buildImgCandidates(prod.imageName, prod.id));

  const thumbs = $("#thumbnails");
  if (thumbs) {
    thumbs.innerHTML = "";
    const list = (prod.images.length ? prod.images : [prod.imageName]).filter(
      Boolean
    );
    (list.length ? list : [null]).forEach((src) => {
      const im = document.createElement("img");
      setImgWithFallback(im, buildImgCandidates(src, prod.id));
      im.addEventListener("click", () =>
        setImgWithFallback(main, buildImgCandidates(src, prod.id))
      );
      thumbs.appendChild(im);
    });
  }

  // màu
  const colorBox = $("#colorOptions");
  if (colorBox) {
    colorBox.innerHTML = "";
    if (prod.colors && prod.colors.length) {
      prod.colors.forEach((c, i) => {
        const wrap = document.createElement("div");
        wrap.className = "color-option";
        const dot = document.createElement("img");
        setImgWithFallback(dot, buildImgCandidates(prod.imageName, prod.id));
        const label = document.createElement("span");
        label.textContent = c;
        wrap.append(dot, label);
        wrap.addEventListener("click", () => {
          $$(".color-option", colorBox).forEach((x) =>
            x.classList.remove("active")
          );
          wrap.classList.add("active");
          updateStockUI();
        });
        if (i === 0) wrap.classList.add("active");
        colorBox.appendChild(wrap);
      });
    } else {
      colorBox.innerHTML = `<div class="muted">Không có tuỳ chọn màu</div>`;
    }
  }

  // size (dropdown)
  const sizeBtn = $("#sizeButton");
  const sizeOpts = $("#sizeOptions");
  if (sizeBtn && sizeOpts) {
    sizeOpts.innerHTML = "";
    prod.sizes.forEach((s) => {
      const el = document.createElement("span");
      el.textContent = s;

      const base = prod.stock?.[s] ?? 0;
      const sku = prod.skuMap?.[s] || guessSkuFromId(prod.id, s);
      const avail = Math.max(
        0,
        base - getTakenBySku(sku) - countInCartBySku(sku)
      );

      if (avail <= 0) {
        el.classList.add("disabled");
      } else {
        el.addEventListener("click", () => {
          $$("#sizeOptions span").forEach((x) => x.classList.remove("active"));
          el.classList.add("active");
          sizeBtn.textContent = s;
          sizeOpts.style.display = "none";
          updateStockUI();
        });
      }
      sizeOpts.appendChild(el);
    });
    sizeBtn.onclick = () => {
      sizeOpts.style.display =
        sizeOpts.style.display === "block" ? "none" : "block";
    };
  }

  // chỗ hiển thị số lượng còn
  let stockInfo = $("#stockInfo");
  if (!stockInfo) {
    const qtyWrap =
      $("#quantity")?.closest(".form-group") ||
      $("#quantity")?.parentElement ||
      $("#quantity")?.closest("div") ||
      $("#quantity")?.parentNode;
    stockInfo = document.createElement("div");
    stockInfo.id = "stockInfo";
    stockInfo.style.marginTop = "6px";
    stockInfo.style.fontSize = "13px";
    stockInfo.style.color = "#6b7280";
    (qtyWrap || $(".product-info") || document.body).appendChild(stockInfo);
  }

  const buyBtn = $("#buyNow");
  const addBtn = $("#addToCart");
  const qtyInput = $("#quantity");

  const getSelSize = () => $("#sizeOptions span.active")?.textContent || null;
  const getSelColor = () =>
    $("#colorOptions .color-option.active span:last-child")?.textContent ||
    null;
  const getQty = () => Number(qtyInput?.value || 1) || 1;

  function currentSku() {
    const sz = getSelSize();
    if (!sz) return null;
    return prod.skuMap?.[sz] || guessSkuFromId(prod.id, sz);
  }

  function currentAvail() {
    const sz = getSelSize();
    if (!sz) return 0;
    const base = prod.stock?.[sz] ?? 0;
    const sku = currentSku();
    const taken = sku ? getTakenBySku(sku) : 0;
    const reserved = sku ? countInCartBySku(sku) : 0;
    return Math.max(0, base - taken - reserved);
  }

  function updateStockUI() {
    const sz = getSelSize();
    const a = currentAvail();
    if (!sz) {
      stockInfo.textContent = "Vui lòng chọn size.";
      setBtnsDisabled(true);
      return;
    }
    stockInfo.textContent = a > 0 ? `Còn ${a} sản phẩm` : "Hết hàng";
    setBtnsDisabled(a <= 0);
  }

  function setBtnsDisabled(disabled) {
    if (buyBtn) buyBtn.disabled = disabled;
    if (addBtn) addBtn.disabled = disabled;
  }

  // hành động mua / thêm giỏ (dùng SKU thật)
  function handlePurchase(flow) {
    const sz = getSelSize();
    if (!sz) {
      alert("Vui lòng chọn size.");
      return;
    }
    let a = currentAvail();
    const q = getQty();
    if (q <= 0) return;
    if (a <= 0) {
      alert("Hết hàng!");
      return;
    }
    if (q > a) {
      alert(`Chỉ còn ${a} sản phẩm cho size ${sz}.`);
      return;
    }

    const sku = currentSku(); // SKU đúng theo size
    if (!sku) {
      alert("Không xác định được SKU theo size.");
      return;
    }

    // MUA NGAY -> trừ override theo SKU (đồng bộ cảm giác với backend đã trừ)
    if (flow === "buy") {
      takeManyBySku(sku, q);
    }

    const payload = {
      productId: sku, // <-- quan trọng: dùng SKU theo size
      name: prod.name,
      price: prod.price,
      image: (main && main.src) || NOIMG,
      size: sz,
      color: getSelColor(),
      qty: q,
    };

    if (flow === "buy") {
      localStorage.setItem("checkoutProduct", JSON.stringify(payload));
      updateStockUI();
      location.href = "/checkout.html";
      return;
    }

    // flow === "cart": không trừ override, vì đã tính bằng countInCartBySku()
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    cart.push(payload);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateStockUI();
    location.href = "/cart.html";
  }

  buyBtn && (buyBtn.onclick = () => handlePurchase("buy"));
  addBtn && (addBtn.onclick = () => handlePurchase("cart"));

  // khởi tạo: auto chọn size đầu tiên còn hàng
  const firstAvail = prod.sizes.find((s) => {
    const base = prod.stock?.[s] ?? 0;
    const sku = prod.skuMap?.[s] || guessSkuFromId(prod.id, s);
    return base - getTakenBySku(sku) - countInCartBySku(sku) > 0;
  });
  if (firstAvail && $("#sizeButton")) {
    const el = Array.from($("#sizeOptions")?.children || []).find(
      (x) => x.textContent === firstAvail
    );
    el?.classList.add("active");
    $("#sizeButton").textContent = firstAvail;
  }
  updateStockUI();

  // Nếu giỏ thay đổi ở tab khác -> cập nhật lại số lượng còn
  window.addEventListener("storage", (e) => {
    if (e.key === "cart") updateStockUI();
  });
}

// ---------- boot ----------
async function boot() {
  if (!PID) {
    $("#productName") && ($("#productName").textContent = "Thiếu tham số ?id");
    return;
  }
  try {
    const raw = await loadProductRaw(PID);
    if (!raw) {
      $("#productName") &&
        ($("#productName").textContent = "Không tìm thấy sản phẩm");
      setImgWithFallback(mainImageEl(), [NOIMG]);
      return;
    }
    const prod = normalizeProduct(raw);
    renderProduct(prod);
  } catch (e) {
    console.error("load product detail failed:", e);
    $("#productName") &&
      ($("#productName").textContent = "Không tải được sản phẩm");
    setImgWithFallback(mainImageEl(), [NOIMG]);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
// cuối file, ngay sau phần boot()
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

// Khi quay lại tab (Back) từ bfcache -> refresh dữ liệu tồn
window.addEventListener("pageshow", (e) => {
  // nếu page từ bfcache hoặc vừa trở lại trang -> re-fetch
  if (e.persisted) boot();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    // tránh spam: chỉ re-fetch khi vừa quay lại
    boot();
  }
});
