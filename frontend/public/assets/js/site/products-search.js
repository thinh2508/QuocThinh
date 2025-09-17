/** ====== CONFIG & HELPERS ====== **/
function resolveAppBase() {
  const g = (window.APP_BASE || "").trim();
  if (g) return g.replace(/\/$/, "");
  const meta = document.querySelector('meta[name="app-base"]')?.content?.trim();
  if (meta) return meta.replace(/\/$/, "");
  return `${location.origin}/WebMensta`;
}
const APP_BASE = resolveAppBase();
const IS_CROSS = new URL(APP_BASE).origin !== location.origin;

const getParam = (k) => new URLSearchParams(location.search).get(k) || "";
const KW_INIT = getParam("keyword") || getParam("q") || getParam("kw") || "";

const toAscii = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const money = (v) => {
  try {
    return Number(v || 0).toLocaleString("vi-VN");
  } catch {
    return v || 0;
  }
};

async function getJSONSafe(url, opt = {}) {
  try {
    const r = await fetch(url, {
      headers: { Accept: "application/json" },
      ...opt,
    });
    const t = await r.text();
    let data = null;
    try {
      data = JSON.parse(t);
    } catch {}
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** Chuẩn hoá sản phẩm từ nhiều payload khác nhau */
function normProduct(p) {
  const id = p.productId || p.product_id || p.id || "";
  const name = p.product_name || p.name || p.title || `#${id}`;
  const price = Number(p.sale_price ?? p.unit_price ?? p.price ?? 0) || 0;
  let img = p.image || p.imageUrl || p.image_url || p.thumbnail || "";
  if (img && !/^https?:\/\//.test(img)) {
    img = id
      ? `${APP_BASE}/api/public/products/image?pid=${encodeURIComponent(id)}`
      : `${APP_BASE}/assets/img/products/${img}`;
  }
  if (!img) img = "/assets/img/no-image.png";
  const typeName = p.typeName || p.type_name || p.type || "";
  const catName = p.categoryName || p.category_name || p.category || "";
  const desc = p.description || p.desc || "";
  return { id, name, price, image: img, typeName, catName, desc };
}

/** ====== Lấy tất cả sp (FE-only) ====== **/
let __ALL_PRODUCTS_CACHE = null;
async function fetchAllProducts() {
  if (__ALL_PRODUCTS_CACHE) return __ALL_PRODUCTS_CACHE;

  const endpoints = [
    `${APP_BASE}/api/public/products?limit=1000`,
    `${APP_BASE}/api/products?limit=1000`,
    `${APP_BASE}/api/public/products/all`,
  ];
  for (const url of endpoints) {
    const r = await getJSONSafe(url, {
      credentials: IS_CROSS ? "omit" : "include",
      cache: "no-store",
    });
    if (!r.ok || !r.data) continue;

    let raw = [];
    if (Array.isArray(r.data)) raw = r.data;
    else if (Array.isArray(r.data.products)) raw = r.data.products;
    else if (Array.isArray(r.data.data)) raw = r.data.data;

    if (raw.length) {
      console.log("[products-search] source:", url, "items:", raw.length);
      __ALL_PRODUCTS_CACHE = raw.map(normProduct);
      return __ALL_PRODUCTS_CACHE;
    }
  }
  console.warn("[products-search] không lấy được list sản phẩm từ API");
  __ALL_PRODUCTS_CACHE = [];
  return __ALL_PRODUCTS_CACHE;
}

/** ====== Lọc theo từ khoá (tên/loại/danh mục/mô tả) ====== **/
function filterByKeyword(list, kw) {
  if (!kw) return list;
  const q = toAscii(kw).split(/\s+/).filter(Boolean);
  const hasAll = (txt) => {
    const s = toAscii(txt);
    return q.every((t) => s.includes(t));
  };
  return list.filter(
    (p) =>
      hasAll(p.name) ||
      hasAll(p.typeName) ||
      hasAll(p.catName) ||
      hasAll(p.desc)
  );
}

/** ====== Render grid trên trang products ====== **/
function findGrid() {
  // Ưu tiên container rõ ràng trước (tránh đè “Nổi bật/Hàng mới”)
  const candidates = [
    "#allProducts", // index.html (Tất cả sản phẩm)
    "#productList",
    "#productsGrid",
    "#products-grid",
    ".products-grid",
    ".product-grid",
    ".product-list",
    ".list-products",
    ".home-grid", // fallback cuối cùng
  ];
  for (const sel of candidates) {
    const el = document.querySelector(sel);
    if (el) return el;
  }
  return null;
}

function setTitleForGrid(grid, kw, count) {
  // tìm tiêu đề gần grid nhất (trong cùng section)
  let h = null;
  const sec = grid.closest(".home-section, section, .list-wrap, .container");
  if (sec)
    h = sec.querySelector("h2, .list-title, .page-title, .products-title");
  if (!h)
    h = document.querySelector("h2, .list-title, .page-title, .products-title");

  if (h) {
    h.textContent = kw
      ? `Kết quả cho “${kw}” (${count})`
      : h.textContent || "Sản phẩm";
  }
}

function renderGrid(grid, items) {
  if (!grid) return;
  grid.innerHTML = items
    .map(
      (p) => `
    <a class="product-card" href="/product-detail.html?id=${encodeURIComponent(
      p.id
    )}" title="${p.name}">
      <div class="thumb-wrap">
        <img class="thumb" src="${p.image}" alt="">
      </div>
      <div class="info">
        <div class="name">${p.name}</div>
        <div class="price">${money(p.price)}₫</div>
      </div>
    </a>
  `
    )
    .join("");
  grid.dataset.rendered = "search";
}

/** ====== Áp tìm kiếm (dùng cho cả param & sự kiện) ====== **/
async function applySearchKeyword(kw) {
  const grid = findGrid();
  if (!grid) {
    console.warn(
      "[products-search] KHÔNG tìm thấy grid để render. Gợi ý dùng id='allProducts' hoặc '#productsGrid'."
    );
    return;
  }
  // đánh dấu đây là “sink” để header.js biết không cần redirect
  grid.setAttribute("data-search-sink", "1");

  if (kw && kw.trim()) {
    grid.innerHTML = `<div style="padding:10px;color:#666">Đang lọc theo từ khóa “${kw}”…</div>`;
  }

  const all = await fetchAllProducts();
  const list = filterByKeyword(all, kw);

  console.log("[products-search] matches =", list.length, "render to", grid);
  setTitleForGrid(grid, kw, list.length);
  renderGrid(grid, list);

  const titleEl =
    grid
      .closest(".home-section, section, .list-wrap, .container")
      ?.querySelector("h2, .list-title, .page-title, .products-title") ||
    document.querySelector("h2, .list-title, .page-title, .products-title") ||
    grid;
  titleEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** ====== Boot ====== **/
(async function bootProductsSearch() {
  console.log("[products-search] keyword(init) =", KW_INIT);

  // Nếu URL có ?keyword=... thì áp ngay
  if (KW_INIT.trim()) {
    await applySearchKeyword(KW_INIT);
  } else {
    // vẫn gắn cờ sink để header nhận diện ở index.html
    const grid = findGrid();
    if (grid) grid.setAttribute("data-search-sink", "1");
  }

  // Lắng nghe sự kiện từ header.js để lọc tại chỗ (không rời trang)
  window.addEventListener("mensta:search", async (e) => {
    const kw = (e.detail && e.detail.keyword) || "";
    // cập nhật URL để F5 giữ nguyên
    try {
      const u = new URL(location.href);
      if (kw) u.searchParams.set("keyword", kw);
      else u.searchParams.delete("keyword");
      history.replaceState(null, "", u);
    } catch {}
    await applySearchKeyword(kw);
  });
})();
