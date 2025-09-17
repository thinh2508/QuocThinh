// frontend/public/assets/js/layout.js

// Tính URL gốc (thư mục public/) từ vị trí hiện tại (assets/js/layout.js)
const ROOT = new URL("../..", import.meta.url); // assets/js -> assets -> public

// Hàm inject fragment: urlPath là đường dẫn TƯƠNG ĐỐI so với ROOT
async function inject(selector, urlPath) {
  const el = document.querySelector(selector);
  if (!el) return;

  // Thử ưu tiên lấy trong /components/, nếu fail sẽ fallback sang cạnh index.html
  const candidates = [
    new URL("components/" + urlPath, ROOT),
    new URL(urlPath, ROOT),
  ];

  let html = null,
    okUrl = null,
    lastErr = null;
  for (const u of candidates) {
    try {
      const res = await fetch(u, { cache: "no-cache" });
      if (res.ok) {
        html = await res.text();
        okUrl = u;
        break;
      } else {
        lastErr = `HTTP ${res.status} @ ${u}`;
      }
    } catch (e) {
      lastErr = e;
    }
  }

  if (!html) {
    console.error("Không load được fragment:", urlPath, lastErr);
    return;
  }
  el.innerHTML = html;
}

// Util bù khoảng trống khi header fixed
function px(n) {
  return (n || 0) + "px";
}
function recalcOffset() {
  const top = document.querySelector(".topbar");
  const head = document.querySelector(".main-header");
  const nav = document.querySelector(".main-nav-bar");
  const mnav = document.getElementById("mobileNav");

  const tb =
    top && getComputedStyle(top).display !== "none" ? top.offsetHeight : 0;
  const hh = head ? head.offsetHeight : 0;
  const nv =
    nav && getComputedStyle(nav).display !== "none" ? nav.offsetHeight : 0;

  document.body.style.paddingTop = px(tb + hh + nv);
  if (mnav) mnav.style.top = px(tb + hh);
}

// Một ít hành vi cơ bản cho header (nếu bạn chưa tách header.js)
function initBasicHeaderBehaviors() {
  // Toggle mobile nav
  const btn = document.querySelector(".menu-toggle");
  const mnav = document.getElementById("mobileNav");
  if (btn && mnav) {
    btn.addEventListener("click", () => {
      mnav.classList.toggle("open");
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", (!expanded).toString());
    });
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  // Nạp header & footer (tên file fragment bạn giữ nguyên: header.html, footer.html)
  await inject("#header", "header.html");
  await inject("#footer", "footer.html");

  // Bù khoảng trống cho header fixed
  recalcOffset();
  window.addEventListener("load", recalcOffset);
  window.addEventListener("resize", recalcOffset);

  // Khởi tạo hành vi header cơ bản (nếu bạn chưa có header.js riêng)
  initBasicHeaderBehaviors();
  initHeaderEffects();
  // Nếu bạn có file header.js và expose hàm initHeader() thì gọi thêm:
  if (typeof window.initHeader === "function") {
    try {
      window.initHeader();
    } catch {}
  }
});

// Hiệu ứng cuộn header
function initHeaderEffects() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  function apply() {
    const y = window.scrollY;
    const delta = y - lastY;

    // Bật nền mờ + bóng khi cuộn xuống một chút
    if (y > 8) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled", "is-compact", "slide-up");

    // Thu nhỏ khi cuộn xa hơn
    if (y > 120) header.classList.add("is-compact");
    else header.classList.remove("is-compact");

    // Cuộn nhanh xuống -> ẩn bớt header; cuộn lên -> hiện lại
    if (delta > 6 && y > 140) header.classList.add("slide-up");
    if (delta < -6) header.classList.remove("slide-up");

    lastY = y;
    ticking = false;
  }

  // rAF để mượt và tiết kiệm CPU
  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(apply);
      ticking = true;
    }
  }

  apply(); // set trạng thái ban đầu
  window.addEventListener("scroll", onScroll, { passive: true });
}
