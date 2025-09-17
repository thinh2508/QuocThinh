import { APP_BASE } from "/assets/js/api/http.js";
const BACKEND = (APP_BASE || "").replace(/\/$/, "");

/* ===== helpers ===== */
async function getJSON(url) {
  const r = await fetch(`${url}&_=${Date.now()}`, {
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
  if (s === "DELETED") return true;
  const keys = ["is_deleted", "deleted", "isDeleted", "hidden", "hide"];
  return keys.some((k) => ["1", 1, true, "true"].includes(p?.[k]));
};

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
    `${p.productName ?? p.name ?? ""}::${p.imageUrl ?? ""}`;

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

/* ===== UI scaffolding ===== */
const BLOCKS = [
  { key: "hot", title: "Nổi bật" },
  { key: "new", title: "Hàng mới" },
  { key: "sale", title: "Đang giảm giá" },
];

function ensureScaffold(root) {
  if (root.querySelector(".product-panels")) return;
  root.innerHTML = BLOCKS.map(
    (b) => `
      <section class="product-panels">
        <h2 class="panel-title">${b.title}</h2>
        <div id="grid-${b.key}" class="product-grid"></div>
        <div id="empty-${b.key}" class="panel-empty text-muted">Chưa có sản phẩm.</div>
      </section>`
  ).join("");
}

function cardHtml(p) {
  const img = p.imageUrl || p.image || "/assets/img/placeholder.png";
  const name = p.productName || p.name || "";
  const price = Number(p.price ?? p.base_price ?? 0).toLocaleString("vi-VN");
  return `
    <a class="product-card" href="/product.html?id=${encodeURIComponent(
      p.productId ?? p.id ?? ""
    )}">
      <div class="thumb"><img src="${img}" alt=""></div>
      <div class="meta">
        <div class="name">${name}</div>
        <div class="price">${price}₫</div>
      </div>
    </a>`;
}

/* ===== fill one block ===== */
async function fillBlock(flag) {
  const grid = document.getElementById(`grid-${flag}`);
  const empty = document.getElementById(`empty-${flag}`);
  if (!grid || !empty) return;

  grid.innerHTML = `<div class="text-muted">Đang tải…</div>`;
  empty.style.display = "none";

  try {
    const res = await getJSON(
      `${BACKEND}/api/public/products?flag=${flag}&limit=32`
    );
    let list = pickGroups(toList(res).filter((x) => !isDeleted(x))).slice(0, 8);

    if (list.length) {
      grid.innerHTML = list.map(cardHtml).join("");
      empty.style.display = "none";
    } else {
      grid.innerHTML = "";
      empty.style.display = "block";
    }
  } catch (e) {
    console.error(`[home-panels] ${flag}`, e);
    grid.innerHTML = "";
    empty.textContent = "Không tải được sản phẩm.";
    empty.style.display = "block";
  }
}

/* ===== public API ===== */
export async function renderHomePanels(rootSelector = "#home-products") {
  const root = document.querySelector(rootSelector);
  if (!root) return;
  ensureScaffold(root);
  for (const b of BLOCKS) await fillBlock(b.key);
}
