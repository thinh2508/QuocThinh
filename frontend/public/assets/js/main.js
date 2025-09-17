// /assets/js/main.js
import { include } from "./ui/inject.js";
import { buildHeaderMenu, initAccountHeader } from "./site/header-menu.js";
import { applyAuthUI } from "./site/header-auth.js";
import { APP_BASE, httpJson } from "/assets/js/api/http.js";

/* ================= Admin ================= */
async function guardAdmin() {
  try {
    const me = await httpJson(`${APP_BASE}/me`, { method: "GET" });
    if (!me?.authenticated || String(me.role || "").toLowerCase() !== "admin") {
      location.href =
        "/login.html?error=" + encodeURIComponent("Bạn cần quyền admin");
      return false;
    }
    return true;
  } catch {
    location.href =
      "/login.html?error=" + encodeURIComponent("Không truy cập được máy chủ");
    return false;
  }
}
function mountNav() {
  const view = document.getElementById("admin-view");
  document.querySelectorAll(".admin-sidebar nav a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      view.innerHTML = `<h1>${a.textContent}</h1><p>Đang phát triển…</p>`;
    });
  });
  document
    .getElementById("logoutAdmin")
    ?.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        await httpJson(`${APP_BASE}/logout`, { method: "POST" });
      } catch {}
      location.href = "/index.html";
    });
}

/* ================= Helpers ================= */
const isHome = () => {
  const p = location.pathname.replace(/\/+$/, "");
  return p === "" || p === "/" || p.endsWith("/index.html");
};

async function includeIf(sel, url) {
  const host = document.querySelector(sel);
  if (!host) return;
  try {
    await include(sel, url);
  } catch (e) {
    console.warn(`[include] fail ${url}`, e);
  }
}

/* ========== Header affix (co/đổ bóng/ẩn khi cuộn) ========== */
function initHeaderAffix() {
  const header = document.querySelector(".site-header");
  if (!header) return () => {};

  const applyBodyPadding = () => {
    const h = header.offsetHeight || 0;
    document.body.style.paddingTop = `${h}px`;
  };
  applyBodyPadding();
  window.addEventListener("resize", applyBodyPadding, { passive: true });
  new ResizeObserver(applyBodyPadding).observe(header);

  let lastY = window.scrollY || 0;
  const SCROLLED_AT = 30;
  const COMPACT_AT = 120;

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    header.classList.toggle("is-scrolled", y > SCROLLED_AT);
    header.classList.toggle("is-compact", y > COMPACT_AT);
    header.classList.toggle("slide-up", y > lastY && y > COMPACT_AT + 40);
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  window.addEventListener("recalc-header", applyBodyPadding);
  return applyBodyPadding;
}

// ... giữ nguyên phần khác của main.js

async function loadCarouselModule() {
  const candidates = [
    new URL("/assets/js/carousel.js", location.origin).toString(), // đúng đường dẫn
    new URL("assets/js/carousel.js", location.href).toString(), // phòng trang con
    new URL("/assets/js/ui/carousel.js", location.origin).toString(), // fallback cũ (nếu còn)
  ];
  for (const url of candidates) {
    try {
      const mod = await import(/* @vite-ignore */ url);
      if (typeof mod.initCarousel === "function") return mod.initCarousel;
    } catch (e) {
      console.warn("[carousel] miss ->", url);
    }
  }
  throw new Error("Không tìm thấy module carousel.js");
}

async function initCarouselIfNeeded() {
  const p = location.pathname.replace(/\/+$/, "");
  const isHome = p === "" || p === "/" || p.endsWith("/index.html");
  if (!isHome) return;
  if (!document.querySelector(".banner-carousel")) return;

  try {
    const initCarousel = await loadCarouselModule();
    // 5 giây / slide (mặc định)
    initCarousel(document, { interval: 5000 });
  } catch (e) {
    console.warn("[carousel]", e);
  }
}

/* ================= Boot ================= */
document.addEventListener("DOMContentLoaded", async () => {
  // 1) include layout
  await includeIf("#header", "/components/header.html");
  if (isHome()) await includeIf("#banner", "/components/banner.html"); // chỉ index mới include banner
  await includeIf("#footer", "/components/footer.html");
  await applyAuthUI();

  // 2) header affix + header UI
  const recalcPaddingTop = initHeaderAffix();
  await buildHeaderMenu();
  await initAccountHeader();
  if (typeof recalcPaddingTop === "function") recalcPaddingTop();

  // 3) Carousel (sau khi banner đã include xong)
  await initCarouselIfNeeded();

  // 4) Admin page
  if (document.getElementById("admin-app")) {
    if (await guardAdmin()) mountNav();
  }

  // 5) đảm bảo padding-top chuẩn sau mọi thay đổi
  window.dispatchEvent(new Event("recalc-header"));
});
