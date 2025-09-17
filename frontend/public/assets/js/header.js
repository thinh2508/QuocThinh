/** ===================== CONFIG ===================== **/
const PROFILE_PAGE_PATH = "/profile.html";

// Tự dò đường tới trang products nếu có link trong navbar (an toàn hơn)
function detectProductsPath() {
  const a1 = document.querySelector('a[href*="products.html"]');
  if (a1) {
    try {
      const u = new URL(a1.getAttribute("href"), location.href);
      return u.pathname + (u.search || "");
    } catch {}
  }
  return "/products.html";
}
let PRODUCTS_PAGE_PATH = detectProductsPath();

/** ===================== APP BASE ===================== **/
function resolveAppBase() {
  const g = (window.APP_BASE || "").trim();
  if (g) return g.replace(/\/$/, "");
  const meta = document.querySelector('meta[name="app-base"]')?.content?.trim();
  if (meta) return meta.replace(/\/$/, "");
  return `${location.origin}/WebMensta`;
}
const APP_BASE = resolveAppBase();
const APP_ORIGIN = new URL(APP_BASE).origin;
const IS_CROSS_ORIGIN = APP_ORIGIN !== location.origin;

console.log("[header] APP_BASE =", APP_BASE, "crossOrigin:", IS_CROSS_ORIGIN);
console.log("[header] PRODUCTS_PAGE_PATH =", PRODUCTS_PAGE_PATH);

/** ===================== UTILS ===================== **/
async function getJSONSafe(url, opts = {}) {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      ...opts,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {}
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}
function escapeHtml(s) {
  return String(s || "").replace(
    /[&<>"']/g,
    (m) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[m])
  );
}

/** ===================== MENU (public) ===================== **/
async function buildHeaderMenu() {
  const r = await getJSONSafe(`${APP_BASE}/api/public/menu?_=${Date.now()}`, {
    credentials: "omit",
  });
  if (!r.ok || !Array.isArray(r.data) || !r.data.length) {
    paintMenusFallback("Đang cập nhật…");
    return;
  }
  r.data.forEach((cat) => {
    const ul = document.getElementById(`menu-${cat.categoryCode}`);
    if (!ul) return;
    ul.innerHTML = [
      `<li><a class="dropdown-item" href="${PRODUCTS_PAGE_PATH}?cat=${encodeURIComponent(
        cat.categoryCode
      )}">Tất cả</a></li>`,
      ...(cat.types || []).map(
        (t) =>
          `<li><a class="dropdown-item" href="${PRODUCTS_PAGE_PATH}?type=${encodeURIComponent(
            t.typeId
          )}&cat=${encodeURIComponent(cat.categoryCode)}">${
            t.typeName || ""
          }</a></li>`
      ),
    ].join("");
  });
  document.querySelectorAll(".main-nav-list .dropdown").forEach((li) => {
    li.addEventListener("mouseenter", () => li.classList.add("open"));
    li.addEventListener("mouseleave", () => li.classList.remove("open"));
  });
}
function paintMenusFallback(msg) {
  ["CAT0001", "CAT0002", "CAT0003"].forEach((code) => {
    const ul = document.getElementById(`menu-${code}`);
    if (ul)
      ul.innerHTML = `<li class="dropdown-item text-muted small">${msg}</li>`;
  });
}

/** ===================== ACCOUNT ===================== **/
const LS_KEY_USERNAME = "auth_username";
async function initAccountHeader() {
  const link = document.querySelector("[data-account-link]");
  if (!link) return;
  const label = link.querySelector("span:last-child");

  if (IS_CROSS_ORIGIN) {
    const uname = (localStorage.getItem(LS_KEY_USERNAME) || "").trim();
    if (uname) {
      setUser(link, label, uname);
      link.href = `${APP_BASE}${PROFILE_PAGE_PATH}`;
      ensureLogoutButton();
    } else {
      setGuest(link, label);
      link.href = "./login.html";
      removeLogoutButton();
    }
    return;
  }

  const r = await getJSONSafe(`${APP_BASE}/me`, { credentials: "include" });
  if (r.ok && r.data && r.data.authenticated) {
    setUser(link, label, r.data.username || "Tài khoản");
    ensureLogoutButton();
    return;
  }
  setGuest(link, label);
  removeLogoutButton();
}
function setGuest(link, label) {
  link.href = "./login.html";
  link.title = "Đăng nhập";
  label.textContent = "Tài khoản";
}
function setUser(link, label, username) {
  link.href = "./profile.html";
  link.title = "Hồ sơ";
  label.textContent = username || "Tài khoản";
}
function ensureLogoutButton() {
  const wrap = document.querySelector(".header-icons");
  if (!wrap || document.getElementById("logoutBtn")) return;
  const btn = document.createElement("a");
  btn.id = "logoutBtn";
  btn.href = "#";
  btn.className = "header-icon-item icon-stack";
  btn.innerHTML = `<span class="icon-wrap"><i class="fas fa-sign-out-alt" aria-hidden="true"></i></span><span>Đăng xuất</span>`;
  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    await getJSONSafe(`${APP_BASE}/logout`, {
      method: "POST",
      credentials: "include",
    });
    localStorage.removeItem(LS_KEY_USERNAME);
    location.href = "./index.html";
  });
  wrap.appendChild(btn);
}
function removeLogoutButton() {
  const btn = document.getElementById("logoutBtn");
  if (btn) btn.remove();
}

/** ===================== HEADER AFFIX ===================== **/
function initHeaderAffix() {
  document.body.classList.add("has-fixed-header");
  const mount = () => {
    const header = document.querySelector(".site-header");
    if (!header) return false;
    let lastY = window.scrollY || 0;
    const SCROLLED_AT = 30,
      COMPACT_AT = 120;
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      header.classList.toggle("is-scrolled", y > SCROLLED_AT);
      header.classList.toggle("is-compact", y > COMPACT_AT);
      header.classList.toggle("slide-up", y > lastY && y > COMPACT_AT + 40);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return true;
  };
  if (!mount()) {
    const mo = new MutationObserver(() => {
      if (mount()) mo.disconnect();
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
}

/** ===================== SEARCH ===================== **/
const SEARCH_HISTORY_KEY = "search_history";
const MAX_HISTORY = 8;

const readHist = () => {
  try {
    return JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
};
const writeHist = (arr) =>
  localStorage.setItem(
    SEARCH_HISTORY_KEY,
    JSON.stringify(arr.slice(0, MAX_HISTORY))
  );

// >>> Thêm: phát hiện "bể nhận kết quả" để render tại chỗ
function hasSearchSink() {
  return !!document.querySelector(
    "[data-search-sink], #allProducts, #productsGrid, #productList, .products-grid, .home-grid"
  );
}

function navToSearch(q) {
  const kw = String(q || "").trim();
  if (!kw) return;

  // lưu lịch sử
  const hist = readHist().filter((x) => x.toLowerCase() !== kw.toLowerCase());
  hist.unshift(kw);
  writeHist(hist);

  // Nếu trang hiện tại có bể nhận kết quả → phát sự kiện & KHÔNG redirect
  if (hasSearchSink()) {
    // cập nhật URL để F5 giữ keyword
    try {
      const u = new URL(location.href);
      u.searchParams.set("keyword", kw);
      history.replaceState(null, "", u);
    } catch {}
    // bắn event để trang (index/products) tự render kết quả
    window.dispatchEvent(
      new CustomEvent("mensta:search", { detail: { keyword: kw } })
    );
    return;
  }

  // Không có bể → điều hướng về trang listing
  const enc = encodeURIComponent(kw);
  const target = `${PRODUCTS_PAGE_PATH}${
    PRODUCTS_PAGE_PATH.includes("?") ? "&" : "?"
  }keyword=${enc}&q=${enc}&kw=${enc}`;
  console.log("[search] redirect ->", target);
  location.href = target;
}

async function fetchSuggest(kw) {
  if (!kw) return [];
  const qs = encodeURIComponent(kw);
  const endpoints = [
    `${APP_BASE}/api/public/products/suggest?kw=${qs}`,
    `${APP_BASE}/api/products/suggest?kw=${qs}`,
    `${APP_BASE}/api/search?q=${qs}`,
  ];
  for (const url of endpoints) {
    const r = await getJSONSafe(url, {
      credentials: IS_CROSS_ORIGIN ? "omit" : "include",
      cache: "no-store",
    });
    if (!r.ok || !r.data) continue;
    let list = [];
    if (Array.isArray(r.data)) list = r.data;
    else if (Array.isArray(r.data.suggestions)) list = r.data.suggestions;
    else if (Array.isArray(r.data.products))
      list = r.data.products
        .map((p) => p.product_name || p.name || p.title)
        .filter(Boolean);
    list = (list || []).filter(Boolean).map(String);
    if (list.length) return list.slice(0, 8);
  }
  return [];
}

function mountHeaderSearchOnce() {
  const input = document.getElementById("searchInput");
  const btn = document.getElementById("btnSearch");
  const box = document.getElementById("historyList");
  if (!input || !btn || !box) return false;

  // Đảm bảo button không submit form
  if (!btn.getAttribute("type")) btn.setAttribute("type", "button");

  box.setAttribute("role", "listbox");
  input.setAttribute("aria-controls", box.id);

  let open = false,
    activeIdx = -1,
    delay = null;

  const openBox = () => {
    box.style.display = "block";
    open = true;
  };
  const closeBox = () => {
    box.style.display = "none";
    open = false;
    setActive(-1);
  };
  const setActive = (i) => {
    activeIdx = i;
    const items = box.querySelectorAll(".sh-item");
    items.forEach((el, idx) => {
      el.classList.toggle("active", idx === i);
      if (idx === i) input.setAttribute("aria-activedescendant", el.id);
    });
  };

  function render(suggest = [], history = []) {
    const frag = document.createDocumentFragment();
    const makeItem = (text, icon) => {
      const div = document.createElement("div");
      const id = `sopt-${Math.random().toString(36).slice(2, 8)}`;
      div.id = id;
      div.className = "sh-item";
      div.setAttribute("role", "option");
      div.dataset.q = text;
      div.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i><span>${escapeHtml(
        text
      )}</span>`;
      div.addEventListener("mousedown", (e) => e.preventDefault());
      div.addEventListener("click", () => {
        navToSearch(text);
        closeBox();
      });
      frag.appendChild(div);
    };

    box.innerHTML = "";
    if (suggest.length) {
      suggest.forEach((s) => makeItem(s, "fa-search"));
    } else if (history.length) {
      history.forEach((h) => makeItem(h, "fa-history"));
      const clear = document.createElement("div");
      clear.className = "sh-clear";
      clear.innerHTML = `<button type="button" aria-label="Xóa lịch sử tìm kiếm">Xóa lịch sử</button>`;
      clear.querySelector("button").addEventListener("click", () => {
        localStorage.removeItem(SEARCH_HISTORY_KEY);
        render([], []);
        closeBox();
      });
      frag.appendChild(clear);
    } else {
      const empty = document.createElement("div");
      empty.className = "sh-empty";
      empty.textContent = "Nhập từ khóa để tìm sản phẩm…";
      frag.appendChild(empty);
    }
    box.replaceChildren(frag);
    setActive(-1);
  }

  // Gõ để gợi ý / lịch sử
  input.addEventListener("input", () => {
    const q = input.value.trim();
    clearTimeout(delay);
    if (!q) {
      render([], readHist());
      openBox();
      return;
    }
    delay = setTimeout(async () => {
      const s = await fetchSuggest(q);
      render(s, []);
      openBox();
    }, 200);
  });

  input.addEventListener("focus", () => {
    if (!input.value.trim()) {
      render([], readHist());
      openBox();
    }
  });
  input.addEventListener("blur", () => setTimeout(closeBox, 100));

  // Nút tìm + phím Enter
  btn.addEventListener("click", () => navToSearch(input.value));
  input.addEventListener("keydown", (e) => {
    const items = box.querySelectorAll(".sh-item");
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setActive((activeIdx + 1) % items.length);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setActive((activeIdx - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      if (open && activeIdx >= 0 && items[activeIdx])
        navToSearch(items[activeIdx].dataset.q);
      else navToSearch(input.value);
      closeBox();
    } else if (e.key === "Escape") {
      closeBox();
    }
  });

  // CSS gợi ý (nhẹ)
  if (!document.getElementById("search-css")) {
    const st = document.createElement("style");
    st.id = "search-css";
    st.textContent = `
      .search-container{ position:relative; }
      .search-history-dropdown{ position:absolute; background:#fff; border:1px solid #e5e7eb; border-radius:8px;
        margin-top:6px; width:100%; max-height:340px; overflow:auto; display:none; box-shadow:0 8px 24px rgba(0,0,0,.08); z-index:999; }
      .search-history-dropdown .sh-item{ display:flex; align-items:center; gap:8px; padding:8px 10px; cursor:pointer; }
      .search-history-dropdown .sh-item i{ opacity:.6; width:16px; }
      .search-history-dropdown .sh-item:hover, .search-history-dropdown .sh-item.active{ background:#f3f4f6; }
      .search-history-dropdown .sh-empty{ padding:10px; color:#6b7280; }
      .search-history-dropdown .sh-clear{ padding:8px 10px; text-align:right; border-top:1px solid #eee; }
      .search-history-dropdown .sh-clear button{ background:#fff; border:1px solid #e5e7eb; border-radius:6px; padding:6px 10px; cursor:pointer; }
    `;
    document.head.appendChild(st);
  }

  console.log("[search] bound");
  return true;
}

function initHeaderSearch() {
  if (mountHeaderSearchOnce()) return;
  const mo = new MutationObserver(() => {
    if (mountHeaderSearchOnce()) mo.disconnect();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => mountHeaderSearchOnce(), 700);
}

/** ===================== BOOT ===================== **/
(function bootHeader() {
  const run = () => {
    try {
      initHeaderAffix();
    } catch {}
    try {
      initHeaderSearch();
    } catch {}
    try {
      buildHeaderMenu();
    } catch {}
    try {
      initAccountHeader();
    } catch {}
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run);
  else run();

  window.buildHeaderMenu = buildHeaderMenu;
  window.initAccountHeader = initAccountHeader;
  window.initHeaderAffix = initHeaderAffix;
  window.initHeaderSearch = initHeaderSearch;
})();
