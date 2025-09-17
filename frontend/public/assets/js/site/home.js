const APP_BASE = (window.APP_BASE || "http://localhost:8080/WebMensta").replace(
  /\/$/,
  ""
);

// --- helpers
async function getJSON(url, opts = {}) {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    ...opts,
  });
  const ct = res.headers.get("Content-Type") || "";
  const data = ct.includes("json") ? await res.json().catch(() => null) : null;
  if (!res.ok)
    throw Object.assign(new Error(`${res.status} ${res.statusText}`), {
      res,
      data,
    });
  return data;
}
const pick = (...x) => x.find((v) => v !== undefined && v !== null && v !== "");
const first = (a) => (Array.isArray(a) && a.length ? a[0] : null);

function normalizeProduct(p) {
  const id = pick(p.productId, p.product_id, p.id, p.code, "");
  const name = pick(p.productName, p.product_name, p.name, "");
  const price = Number(p.price ?? p.base_price ?? p.min_price ?? 0);
  const img = pick(
    p.imageUrl,
    p.image_url,
    p.mainImageUrl,
    p.main_image,
    p.thumbnail,
    p.thumb,
    first(p.images)?.url,
    first(p.images),
    "/assets/img/placeholder.jpg"
  );
  const cat = pick(p.category_code, p.categoryCode, p.madm, "");
  const type = pick(p.type_id, p.typeId, p.MALOAI, "");
  const link = `/products.html?cat=${encodeURIComponent(cat)}${
    type ? `&type=${encodeURIComponent(type)}` : ""
  }`;
  return { id, name, price, img, link };
}

function cardHTML(it) {
  return `
    <a class="product-card" href="${it.link}" title="${it.name}">
      <img loading="lazy" src="${it.img}" alt="${it.name}">
      <div class="p">
        <div class="name">${it.name}</div>
        <div class="price">${it.price.toLocaleString("vi-VN")}₫</div>
      </div>
    </a>`;
}

function renderGrid(id, list) {
  const el = document.getElementById(id);
  if (!el) return;
  const items = (list || []).map(normalizeProduct);
  el.innerHTML = items.length
    ? items.map(cardHTML).join("")
    : `<div class="sub">Chưa có sản phẩm.</div>`;
}

async function loadHome() {
  // 1) Thử API tổng hợp
  try {
    const data = await getJSON(
      `${APP_BASE}/api/public/home-products?_=${Date.now()}`
    );
    renderGrid("grid-hot", data.hot || data.HOT || data.hotProducts || []);
    renderGrid("grid-new", data.new || data.NEW || data.newProducts || []);
    renderGrid("grid-sale", data.sale || data.SALE || data.saleProducts || []);
    return;
  } catch (e) {
    /* fallback tiếp */
  }

  // 2) Thử theo flag riêng lẻ
  async function byFlag(flag) {
    try {
      return await getJSON(
        `${APP_BASE}/api/public/products?flag=${flag}&limit=8&_=${Date.now()}`
      );
    } catch (_) {
      return [];
    }
  }
  let hot = await byFlag("hot");
  let neu = await byFlag("new");
  let sale = await byFlag("sale");

  // 3) Fallback theo danh mục nếu vẫn rỗng (để trang không trống)
  if (!hot || !hot.length || !neu || !neu.length || !sale || !sale.length) {
    try {
      const cats = await getJSON(`${APP_BASE}/api/public/menu?_=${Date.now()}`);
      const idOf = (name) =>
        cats.find((c) => (c.categoryName || "").toUpperCase().includes(name))
          ?.categoryCode;
      const catAo = idOf("ÁO") || "CAT0001";
      const catQuan = idOf("QUẦN") || "CAT0002";
      const catPK = idOf("PHỤ") || "CAT0003";
      if (!hot?.length)
        hot = await getJSON(
          `${APP_BASE}/api/public/products?cat=${encodeURIComponent(
            catAo
          )}&limit=8`
        );
      if (!neu?.length)
        neu = await getJSON(
          `${APP_BASE}/api/public/products?cat=${encodeURIComponent(
            catQuan
          )}&limit=8`
        );
      if (!sale?.length)
        sale = await getJSON(
          `${APP_BASE}/api/public/products?cat=${encodeURIComponent(
            catPK
          )}&limit=8`
        );
    } catch (_) {}
  }

  renderGrid("grid-hot", Array.isArray(hot) ? hot : hot?.data || []);
  renderGrid("grid-new", Array.isArray(neu) ? neu : neu?.data || []);
  renderGrid("grid-sale", Array.isArray(sale) ? sale : sale?.data || []);
}

document.addEventListener("DOMContentLoaded", loadHome);
