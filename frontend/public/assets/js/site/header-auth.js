// /assets/js/site/header-auth.js
import { APP_BASE } from "../api/http.js";

// ---------- helpers (đừng export) ----------
function waitFor(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const t0 = performance.now();
    (function loop() {
      const el = document.querySelector(selector);
      if (el) return resolve(el);
      if (performance.now() - t0 > timeout) {
        return reject(new Error("waitFor timeout " + selector));
      }
      setTimeout(loop, 50);
    })();
  });
}

async function getMe() {
  try {
    const res = await fetch(`${APP_BASE}/me`, {
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const txt = await res.text();
    try {
      return JSON.parse(txt);
    } catch {
      return null;
    }
  } catch {
    return null;
  }
}

function isAuthed(p) {
  if (!p) return false;
  const v = p.authenticated ?? p.ok ?? p.success;
  return v === true || v === "true" || v === 1 || v === "1";
}

function findCartAnchor() {
  return (
    document.querySelector('#header a[href*="cart"]') ||
    document.querySelector('#header a[href*="gio-hang"]') ||
    document.querySelector("#header .fa-cart-shopping")?.closest("a") ||
    document.querySelector('.header-icons a[href*="cart"]') ||
    null
  );
}

function makeLogoutLink() {
  const a = document.createElement("a");
  a.href = "#logout";
  a.className = "header-logout-link";
  a.style.marginLeft = "10px";
  a.innerHTML = `<i class="fa-solid fa-right-from-bracket"></i><span>Đăng xuất</span>`;
  a.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      await fetch(`${APP_BASE}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {}
    localStorage.removeItem("checkoutProduct");
    localStorage.removeItem("auth_username");
    location.href = "/index.html";
  });
  return a;
}

function insertAfter(target, el) {
  if (target?.parentNode) {
    target.parentNode.insertBefore(el, target.nextSibling);
  } else {
    (
      document.querySelector(".header-icons") ||
      document.querySelector("#header") ||
      document.body
    ).appendChild(el);
  }
}

// ---------- export duy nhất ----------
export async function applyAuthUI() {
  try {
    await waitFor(".header-icons"); // chờ header render

    const me = await getMe();
    const authed = isAuthed(me);

    // Cập nhật link tài khoản (data-account-link)
    const accountLink = document.querySelector("[data-account-link]");
    if (accountLink) {
      if (authed) {
        const username = me?.username || "Tài khoản";
        accountLink.href = "./profile.html";
        accountLink.title = username;
        (
          accountLink.querySelector("span:last-child") || accountLink
        ).textContent = username;
      } else {
        accountLink.href = "./login.html";
        (
          accountLink.querySelector("span:last-child") || accountLink
        ).textContent = "Tài khoản";
      }
    }

    // Thêm / gỡ nút Đăng xuất cạnh Giỏ hàng
    const existing = document.querySelector(".header-logout-link");
    if (authed) {
      if (!existing) {
        const cartA = findCartAnchor();
        const logoutA = makeLogoutLink();
        insertAfter(cartA, logoutA);
      }
    } else if (existing) {
      existing.remove();
    }
  } catch {
    // im lặng để tránh “đỏ” console
  }
}
