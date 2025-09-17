// products-page.js (full)

const BACKEND = (window.APP_BASE || "http://localhost:8080/WebMensta")
  .trim()
  .replace(/\/$/, "");

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const fmt = (n) => Number(n || 0).toLocaleString("vi-VN");
const el = (tag, attrs = {}, html = "") => {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) =>
    v != null ? e.setAttribute(k, v) : 0
  );
  if (html) e.innerHTML = html;
  return e;
};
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

function isDeleted(p) {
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
}

function hasFlag(p, flag) {
  const truthy = (v) => {
    if (v === undefined || v === null) return false;
    const s = String(v).trim().toLowerCase();
    return (
      v === 1 ||
      v === true ||
      s === "1" ||
      s === "true" ||
      s === flag ||
      s === "yes" ||
      s === "y" ||
      s === "on"
    );
  };

  const keys =
    flag === "hot"
      ? ["is_hot", "isHot", "hot", "flag_hot", "hotFlag", "badge_hot"]
      : ["is_new", "isNew", "new", "flag_new", "newFlag", "badge_new"];

  for (const k of keys) if (truthy(p?.[k])) return true;

  const bags = [p?.flags, p?.labels, p?.tags, p?.status, p?.badge];
  for (const b of bags) {
    if (!b) continue;
    if (typeof b === "string" && b.toLowerCase().includes(flag)) return true;
    if (
      Array.isArray(b) &&
      b.some((x) => String(x).toLowerCase().includes(flag))
    )
      return true;
  }
  return false;
}

/* ---------- Ảnh: chuẩn hoá & fallback ---------- */
function buildImgCandidates(s) {
  if (!s) return [];
  const be = BACKEND.replace(/\/$/, "");
  const x = String(s).trim();

  // URL tuyệt đối
  if (/^https?:\/\//i.test(x)) return [x];

  // Bắt đầu bằng "/"
  if (x.startsWith("/")) {
    const rel = x.replace(/^\/+/, "");
    return [`${be}/${rel}`, `/${rel}`];
  }

  // Chỉ tên file
  const f = x.replace(/^\/+/, "");
  return [
    `${be}/assets/img/products/${f}`,
    `${be}/uploads/${f}`,
    `${be}/uploads/products/${f}`,
    `${be}/uploads/product_images/${f}`,
    `${be}/product_images/${f}`,
    `${be}/images/${f}`,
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

/* ---------- Gộp biến thể (ưu tiên is_main) ---------- */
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
    `${p.productName ?? p.name ?? ""}::${
      p.imageUrl ?? p.image ?? p.image_url ?? ""
    }`;

  const isMain = (p) => {
    const v = p.is_main ?? p.isMain ?? p.main;
    return v === 1 || v === true || v === "1" || v === "true";
  };

  const map = new Map();

  for (const p of items || []) {
    const k = String(keyOf(p) ?? "");
    if (!k) continue;

    const prev = map.get(k);
    const base = !prev || isMain(p) ? p : prev;

    // Kết hợp cờ từ prev + p
    const agg = { ...base };
    const hot = (prev && hasFlag(prev, "hot")) || hasFlag(p, "hot");
    const neu = (prev && hasFlag(prev, "new")) || hasFlag(p, "new");
    if (hot) agg.is_hot = 1;
    if (neu) agg.is_new = 1;

    map.set(k, agg);
  }
  return [...map.values()];
}

const CATS = {
  CAT0001: { name: "Áo nam" },
  CAT0002: { name: "Quần nam" },
  CAT0003: { name: "Phụ kiện" },
};

const TYPES = {
  CAT0001: [
    { id: "CAT0001004", name: "Áo thun" },
    { id: "CAT0001001", name: "Áo polo" },
    { id: "CAT0001005", name: "Áo sơ mi" },
  ],
  CAT0002: [
    { id: "CAT0002002", name: "Quần kaki" },
    { id: "CAT0002003", name: "Quần jean" },
    { id: "CAT0002004", name: "Quần short" },
  ],
  CAT0003: [
    { id: "CAT0003001", name: "Ví" },
    { id: "CAT0003002", name: "Cà vạt & Nơ" },
    { id: "CAT0003003", name: "Thắt lưng" },
    { id: "CAT0003004", name: "Nón" },
  ],
};

// Nếu BE thêm type mới mà không có trong map trên, auto gắn tên dựa theo product_name/loại
function guessTypeLabel(p) {
  const name = String(p.product_name ?? p.productName ?? "").toLowerCase();
  if (/polo/.test(name)) return "Áo polo";
  if (/sơ mi|so mi|shirt/.test(name)) return "Áo sơ mi";
  if (/thun|tee|t-shirt|áo phông|ao phong/.test(name)) return "Áo thun";
  if (/jean|denim/.test(name)) return "Quần jean";
  if (/kaki|chino/.test(name)) return "Quần kaki";
  if (/short|sooc/.test(name)) return "Quần short";
  if (/nón|non|mũ|mu|cap|hat/.test(name)) return "Nón";
  if (/thắt lưng|that lung|belt/.test(name)) return "Thắt lưng";
  if (/ví\b|vi\b|wallet/.test(name)) return "Ví";
  if (/cà vạt|ca vat|nơ|no|tie|bow/.test(name)) return "Cà vạt & Nơ";
  return "Khác";
}

/* ================== State ================== */
let STATE = {
  raw: [],
  view: [],
  q: "",
  sort: "",
  flag: "",
  cat: "",
  type: "",
};

/* ================== UI: Tabs ================== */
function buildCatTabs() {
  const wrap = $("#catTabs");
  if (!wrap) return;

  wrap.innerHTML = "";
  const url = new URL(location.href);

  const add = (code, label) => {
    const a = el("a", { href: "#", "data-cat": code, class: "tab" }, label);
    if (STATE.cat === code || (!STATE.cat && !code)) a.classList.add("active");
    a.addEventListener("click", (e) => {
      e.preventDefault();
      url.searchParams.set("cat", code || "");
      url.searchParams.delete("type");
      history.replaceState({}, "", url.toString());
      // reload filters
      STATE.cat = code || "";
      STATE.type = "";
      buildCatTabs();
      buildTypeTabs();
      bootReload();
    });
    wrap.appendChild(a);
  };

  add("", "Tất cả");
  Object.entries(CATS).forEach(([code, info]) => add(code, info.name));
}

function buildTypeTabs() {
  const wrap = $("#typeTabs");
  if (!wrap) return;

  wrap.innerHTML = "";
  const url = new URL(location.href);

  // Không có cat -> ẩn tab type
  if (!STATE.cat || !TYPES[STATE.cat]) {
    wrap.style.display = "none";
    return;
  }
  wrap.style.display = "";

  const list = TYPES[STATE.cat] || [];
  const add = (id, label) => {
    const a = el(
      "a",
      { href: "#", "data-type": id || "", class: "tab small" },
      label
    );
    if ((STATE.type || "") === (id || "")) a.classList.add("active");
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (id) url.searchParams.set("type", id);
      else url.searchParams.delete("type");
      history.replaceState({}, "", url.toString());
      STATE.type = id || "";
      buildTypeTabs();
      bootReload();
    });
    wrap.appendChild(a);
  };

  add("", "Tất cả");
  list.forEach((t) => add(t.id, t.name));
}

/* ================== Read URL & Title ================== */
function readParamsAndTitle() {
  const url = new URL(location.href);
  STATE.flag = (url.searchParams.get("flag") || "").toLowerCase();
  if (!["hot", "new"].includes(STATE.flag)) STATE.flag = "";
  STATE.cat = (url.searchParams.get("cat") || "").toUpperCase();
  STATE.type = (url.searchParams.get("type") || "").toUpperCase();

  const h1 = $("#pageTitle");
  if (!h1) return;

  if (STATE.type) {
    const all = Object.values(TYPES).flat();
    const found = all.find((x) => x.id === STATE.type);
    if (found) {
      h1.textContent = found.name;
      return;
    }
  }
  if (STATE.cat && CATS[STATE.cat]) {
    h1.textContent = CATS[STATE.cat].name;
    return;
  }
  if (STATE.flag === "hot") {
    h1.textContent = "Nổi bật";
    return;
  }
  if (STATE.flag === "new") {
    h1.textContent = "Hàng mới";
    return;
  }
  h1.textContent = "Tất cả sản phẩm";
}

async function fetchJSON(url) {
  const r = await fetch(url, {
    headers: { Accept: "application/json" },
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

async function tryFetchJSON(urls) {
  for (const url of urls) {
    try {
      const data = await fetchJSON(url);
      if (data != null) return data;
    } catch {}
  }
  throw new Error("fetch failed");
}

async function fetchAll() {
  const grid = $("#productGrid");
  if (grid) grid.innerHTML = `<div class="loading">Đang tải…</div>`;

  const base = `${BACKEND}/api/public/products`;
  const common = new URLSearchParams({ limit: 256, _: Date.now() });
  if (STATE.cat) common.set("cat", STATE.cat);

  const qNormal = new URLSearchParams(common);
  const qHot = new URLSearchParams(common);
  qHot.set("flag", "hot");
  const qNew = new URLSearchParams(common);
  qNew.set("flag", "new");

  const urls = [`${base}?${qNormal}`, `${base}?${qHot}`, `${base}?${qNew}`];

  const [a, b, c] = await Promise.all(urls.map((u) => tryFetchJSON([u])));
  const normal = toList(a);
  const hot = toList(b).map((x) => ({ ...x, is_hot: x.is_hot ?? 1 }));
  const neu = toList(c).map((x) => ({ ...x, is_new: x.is_new ?? 1 }));

  // Gom & khử trùng theo productId
  const map = new Map();
  for (const p of [...normal, ...hot, ...neu]) {
    const k = p.productId || p.product_id || p.id;
    if (!k) continue;

    if (!map.has(k)) {
      map.set(k, p);
    } else {
      const prev = map.get(k);
      // nếu 1 trong 2 có cờ -> giữ lại cờ
      const merged = {
        ...prev,
        ...p,
        is_hot:
          (prev.is_hot ?? prev.hot ?? 0) || (p.is_hot ?? p.hot ?? 0) ? 1 : 0,
        is_new:
          (prev.is_new ?? prev.new ?? 0) || (p.is_new ?? p.new ?? 0) ? 1 : 0,
      };
      map.set(k, merged);
    }
  }

  STATE.raw = Array.from(map.values());
}

/* ================== Lọc & Render ================== */
function applyFilters() {
  const q = (STATE.q || "").toLowerCase().trim();
  let arr = STATE.raw.filter((x) => !isDeleted(x));

  // Nếu đang ở 1 cat cụ thể, đảm bảo lọc theo category_code (phòng trường hợp BE đủ cả danh mục)
  if (STATE.cat) {
    arr = arr.filter(
      (p) =>
        (p.category_code || p.categoryCode || "").toUpperCase() === STATE.cat
    );
  }
  // Nếu đang ở 1 type cụ thể
  if (STATE.type) {
    arr = arr.filter(
      (p) => (p.type_id || p.typeId || "").toUpperCase() === STATE.type
    );
  }

  // Tìm theo tên
  if (q) {
    arr = arr.filter((p) =>
      String(p.productName ?? p.product_name ?? p.name ?? "")
        .toLowerCase()
        .includes(q)
    );
  }

  // Gộp biến thể
  arr = pickGroups(arr);

  // Sắp xếp
  if (STATE.sort === "price_asc")
    arr.sort((a, b) => (+a.price || 0) - (+b.price || 0));
  if (STATE.sort === "price_desc")
    arr.sort((a, b) => (+b.price || 0) - (+a.price || 0));

  STATE.view = arr;
}

function productCard(p) {
  const id = p.productId ?? p.id ?? "";
  const name = p.productName ?? p.name ?? "Sản phẩm";
  const price = Number(p.price ?? p.base_price ?? 0);

  const card = el("a", {
    class: "product-card",
    href: `/product-detail.html?id=${encodeURIComponent(id)}`,
    title: name,
  });

  const imgWrap = el("div", { class: "product-card__img" });
  const img = el("img", { alt: name, loading: "lazy" });
  imgWrap.appendChild(img);

  // ===== BADGES =====
  const isHot = hasFlag(p, "hot");
  const isNew = hasFlag(p, "new");

  // dataset để CSS có thể render fallback ::before/::after
  card.dataset.hot = isHot ? "1" : "0";
  card.dataset.new = isNew ? "1" : "0";

  // badge DOM bình thường (nếu bị CSS đè, fallback vẫn chạy)
  if (isHot)
    imgWrap.appendChild(el("div", { class: "product-card__badge" }, "HOT"));
  if (isNew)
    imgWrap.appendChild(
      el("div", { class: "product-card__badge badge-new" }, "NEW")
    );
  // ===================

  card.append(
    imgWrap,
    el("h3", { class: "product-card__name" }, name),
    el("div", { class: "product-card__price" }, `${fmt(price)}₫`)
  );

  attachImgFallback(
    img,
    buildImgCandidates(p.imageUrl || p.image || p.image_url)
  );
  return card;
}

function renderGrid() {
  const grid = $("#productGrid");
  if (!grid) return;
  grid.innerHTML = STATE.view.length
    ? ""
    : `<div class="empty">Chưa có sản phẩm.</div>`;
  STATE.view.forEach((p) => grid.appendChild(productCard(p)));
}

/* ================== Events & Boot ================== */
function wireEvents() {
  const $q = $("#q");
  const $sort = $("#sort");

  if ($q) {
    let id;
    $q.addEventListener("input", () => {
      clearTimeout(id);
      id = setTimeout(() => {
        STATE.q = $q.value || "";
        applyFilters();
        renderGrid();
      }, 250);
    });
  }

  if ($sort) {
    $sort.addEventListener("change", () => {
      STATE.sort = $sort.value || "";
      applyFilters();
      renderGrid();
    });
  }
}

async function bootReload() {
  try {
    await fetchAll();
    applyFilters();
    renderGrid();
    // >>> thêm dòng này:
    window.dispatchEvent(new Event("recalc-header"));
  } catch (e) {
    console.error("[products-page] load error:", e);
    const grid = $("#productGrid");
    if (grid)
      grid.innerHTML = `<div class="error">Không tải được dữ liệu.</div>`;
  }
}

async function boot() {
  readParamsAndTitle();
  buildCatTabs();
  buildTypeTabs();
  wireEvents();
  await bootReload();
}

document.addEventListener("DOMContentLoaded", boot);
