// /assets/js/site/home-products.js
const BACKEND = (window.APP_BASE || "http://localhost:8080/WebMensta")
  .trim()
  .replace(/\/$/, "");

/* ===== helpers ===== */
const el = (tag, attrs = {}, html = "") => {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) =>
    v != null ? e.setAttribute(k, v) : 0
  );
  if (html) e.innerHTML = html;
  return e;
};

// Chuẩn hoá ảnh giống file products-page
function buildImgCandidates(s) {
  if (!s) return [];
  const be = BACKEND.replace(/\/$/, "");
  const x = String(s).trim();

  // 1) Đã là URL tuyệt đối
  if (/^https?:\/\//i.test(x)) return [x];

  // 2) Đường dẫn bắt đầu bằng "/" (ví dụ /assets/img/products/a.jpg)
  if (x.startsWith("/")) {
    const rel = x.replace(/^\/+/, "");
    return [
      `${be}/${rel}`, // thử phía BE (WAR)
      `/${rel}`, // fallback phía FE (port 5500)
    ];
  }

  // 3) Chỉ là tên file (không có thư mục)
  const f = x.replace(/^\/+/, "");

  return [
    // Thử các vị trí quen thuộc trên BE
    `${be}/assets/img/products/${f}`,
    `${be}/uploads/${f}`,
    `${be}/uploads/products/${f}`,
    `${be}/uploads/product_images/${f}`,
    `${be}/product_images/${f}`,
    `${be}/images/${f}`,

    // Fallback các vị trí tương ứng trên FE (static)
    `/assets/img/products/${f}`,
    `/uploads/${f}`,
    `/product_images/${f}`,
    `/images/${f}`,
  ];
}

function attachImgFallback(imgEl, candidates) {
  const fallback = "/assets/img/logo.jpg";
  let i = 0;
  function next() {
    if (i < candidates.length) imgEl.src = candidates[i++];
    else {
      imgEl.removeEventListener("error", next);
      imgEl.src = fallback;
    }
  }
  imgEl.addEventListener("error", next);
  next();
}

const toList = (res) =>
  Array.isArray(res)
    ? res
    : res?.data ??
      res?.items ??
      res?.results ??
      res?.list ??
      res?.data?.list ??
      res?.data?.items ??
      [];

const isDeleted = (p) => {
  const s = String(p?.status || "").toUpperCase();
  if (s.includes("DELETED") || s.includes("INACTIVE")) return true;
  const keys = [
    "is_deleted",
    "deleted",
    "isDeleted",
    "hidden",
    "hide",
    "is_hidden",
  ];
  return keys.some((k) => ["1", 1, true, "true"].includes(p?.[k]));
};

const hasFlag = (p, flag) => {
  const v =
    flag === "hot"
      ? p?.is_hot ?? p?.hot
      : flag === "new"
      ? p?.is_new ?? p?.new
      : undefined;
  return ["1", 1, true, "true"].includes(v);
};

// gộp biến thể – ưu tiên is_main
function pickGroups(items) {
  const keyOf = (p) =>
    p.product_group ??
    p.productGroup ??
    p.group ??
    p.groupId ??
    p.group_id ??
    p.groupCode ??
    p.product_code ??
    p.productCode ??
    p.parent_id ??
    p.parentId ??
    `${p.productName ?? p.name ?? ""}::${p.imageUrl ?? p.image ?? ""}`;

  const isMain = (p) => {
    const v = p.is_main ?? p.isMain ?? p.main;
    return v === 1 || v === true || v === "1" || v === "true";
  };

  const map = new Map();
  for (const p of items || []) {
    const k = String(keyOf(p) ?? "");
    if (!k) continue;
    if (!map.has(k) || isMain(p)) map.set(k, p);
  }
  return [...map.values()];
}

/* ===== card (khớp CSS .hp-*) ===== */
function card(p, flagLabel) {
  const id = p.productId ?? p.id ?? "";
  const name = p.productName ?? p.name ?? "Sản phẩm";
  const price = Number(p.price ?? p.base_price ?? 0);

  const a = el("a", {
    class: "hp-card",
    href: `/product-detail.html?id=${encodeURIComponent(id)}`,
    title: name,
  });

  const thumb = el("div", { class: "hp-thumb" });
  const img = el("img", { alt: name, loading: "lazy" });
  thumb.appendChild(img);

  if (flagLabel) {
    thumb.appendChild(
      el("div", { class: "card-badge" }, flagLabel.toUpperCase())
    );
  }

  a.append(
    thumb,
    el("div", { class: "hp-name" }, name),
    el("div", { class: "hp-price" }, `${price.toLocaleString("vi-VN")}₫`),
    el("div", { class: "hp-swatches" })
  );

  attachImgFallback(
    img,
    buildImgCandidates(p.imageUrl || p.image || p.image_url)
  );
  return a;
}

/* ===== fetch + render ===== */
async function fetchJSON(url) {
  const r = await fetch(url, {
    headers: { Accept: "application/json" }, // tránh preflight
    cache: "no-store",
    mode: "cors",
  });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  try {
    return await r.json();
  } catch {
    return [];
  }
}

/** render 1 grid theo flag: 'hot' | 'new' | 'sale' | 'all' */
async function renderInto(gridId, flag) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = `<div class="loading">Đang tải…</div>`;

  const base = `${BACKEND}/api/public/products`;
  const url =
    flag === "all"
      ? `${base}?limit=300&_=${Date.now()}`
      : `${base}?flag=${encodeURIComponent(flag)}&limit=32&_=${Date.now()}`;

  try {
    let list = toList(await fetchJSON(url)).filter((x) => !isDeleted(x));

    // “Tất cả sản phẩm”: bỏ hot/new
    if (flag === "all") {
      list = list.filter((p) => !hasFlag(p, "hot") && !hasFlag(p, "new"));
    }

    // gộp biến thể
    list = pickGroups(list);

    // cắt số lượng hiển thị
    list = flag === "all" ? list.slice(0, 16) : list.slice(0, 8);

    grid.innerHTML = "";
    list.forEach((p) => grid.appendChild(card(p, flag === "all" ? "" : flag)));
  } catch (err) {
    console.error("[home-products] fetch error:", err);
    grid.innerHTML = `<div class="error">Không tải được dữ liệu.</div>`;
  }
}

/* ===== public mount ===== */
export async function mountHomeProducts() {
  await Promise.allSettled([
    renderInto("hotProducts", "hot"),
    renderInto("newProducts", "new"),
    // renderInto("saleProducts", "sale"), // nếu có
    renderInto("allProducts", "all"),
  ]);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountHomeProducts);
} else {
  mountHomeProducts();
}
