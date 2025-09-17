// /assets/js/site/header-menu.js
const BACKEND = (window.APP_BASE || "http://localhost:8080/WebMensta").replace(
  /\/$/,
  ""
);
const log = (...a) => console.log("[header-menu]", ...a);

// ---------- helpers ----------
function ensureMenuUl(li, code) {
  let ul =
    li.querySelector(`#menu-${CSS.escape(code)}`) ||
    li.querySelector(".dropdown-menu");
  if (!ul) {
    ul = document.createElement("ul");
    ul.className = "dropdown-menu";
    ul.id = `menu-${code}`;
    li.appendChild(ul);
  }
  return ul;
}

function typeIdOf(t) {
  return t?.typeId || t?.type_id || t?.id || "";
}
function typeNameOf(t) {
  return t?.typeName || t?.type_name || t?.name || "";
}
function catCodeOf(c) {
  return c?.categoryCode || c?.category_code || c?.code || "";
}

function fillMenu(li, cat) {
  const code = catCodeOf(cat);
  const ul = ensureMenuUl(li, code);
  const types = Array.isArray(cat.types)
    ? cat.types
    : Array.isArray(cat.productTypes)
    ? cat.productTypes
    : [];

  const allHref = `/products.html?cat=${encodeURIComponent(code)}`;
  const items = [
    `<li><a class="dropdown-item" href="${allHref}">Tất cả</a></li>`,
    ...types.map((t) => {
      const tid = typeIdOf(t);
      const tname = typeNameOf(t);
      const href = `/products.html?type=${encodeURIComponent(
        tid
      )}&cat=${encodeURIComponent(code)}`;
      return `<li><a class="dropdown-item" href="${href}">${tname}</a></li>`;
    }),
  ];

  ul.innerHTML = items.join("");
}

/**
 * Helper dùng chung: trả URL ảnh sản phẩm
 * - Nếu DB lưu URL tuyệt đối -> trả nguyên
 * - Nếu DB lưu tên file (vd "abc.jpg") -> trỏ /assets/img/products/<file>
 * - Nếu trống -> ảnh mặc định
 */
export function productImgUrl(p) {
  const name =
    p?.image ||
    p?.imageUrl ||
    p?.image_url ||
    p?.file_name ||
    (p?.product && (p.product.image || p.product.imageUrl)) ||
    "";
  if (!name) return "/assets/img/no-image.png";
  if (/^https?:\/\//i.test(name)) return name;
  return `/assets/img/products/${name}`;
}

// ---------- build header menu ----------
export async function buildHeaderMenu() {
  const url = `${BACKEND}/api/public/menu?_=${Date.now()}`;
  let cats = [];
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
    });
    cats = await res.json().catch(() => []);
    if (!Array.isArray(cats)) cats = [];
    log("API", url, res.status, cats);
  } catch (e) {
    console.warn("[header-menu] fetch failed:", e);
    cats = [];
  }

  const FALLBACK_CODES = ["CAT0001", "CAT0002", "CAT0003"];

  if (!cats.length) {
    // placeholder khi BE chưa trả dữ liệu
    FALLBACK_CODES.forEach((code) => {
      const li = document.querySelector(
        `.main-nav-list .dropdown[data-cat="${code}"]`
      );
      if (li) {
        ensureMenuUl(
          li,
          code
        ).innerHTML = `<li class="dropdown-item text-muted small">Đang cập nhật…</li>`;
      }
    });
  } else {
    cats.forEach((cat) => {
      const code = catCodeOf(cat);
      const li = document.querySelector(
        `.main-nav-list .dropdown[data-cat="${code}"]`
      );
      log("fill", code, Boolean(li));
      if (li) fillMenu(li, cat);
    });
  }

  // hover/click mở submenu (không gây nhảy trang khi click lần đầu)
  document.querySelectorAll(".main-nav-list .dropdown").forEach((li) => {
    li.addEventListener("mouseenter", () => li.classList.add("open"));
    li.addEventListener("mouseleave", () => li.classList.remove("open"));
    const a = li.querySelector(":scope > a");
    a?.addEventListener("click", (e) => {
      if (!li.classList.contains("open")) {
        e.preventDefault();
        li.classList.add("open");
      }
    });
  });
}

// ---------- account badge ----------
export async function initAccountHeader() {
  const link = document.querySelector("[data-account-link]");
  const label = link?.querySelector("span:last-child");
  if (!link || !label) return;

  label.textContent = "Tài khoản";
  link.href = "/login.html";

  try {
    const me = await fetch(`${BACKEND}/me`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((r) => r.json())
      .catch(() => null);

    if (me?.authenticated) {
      label.textContent = me.username || "Tài khoản";
      link.href = "/profile.html";
    }
  } catch (e) {
    console.warn("[header-menu] initAccountHeader failed:", e);
  }
}
