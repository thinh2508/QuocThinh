/* ======================= CONFIG / HELPERS ======================= */
const APP_BASE = (window.APP_BASE || "http://localhost:8080/WebMensta")
  .trim()
  .replace(/\/$/, "");
const ASSET_DIR_PRODUCTS = "/assets/img/products/";
const ASSET_NO_IMAGE = "/assets/img/no-image.png";
const PRODUCT_DETAIL_PATH = "/product-detail.html"; // đổi nếu khác

const $ = (s, sc = document) => sc.querySelector(s);
const $$ = (s, sc = document) => Array.from(sc.querySelectorAll(s));

const asAuthed = (x) => x === true || x === 1 || x === "1" || x === "true";
const fmt = (n) => {
  try {
    return Number(n || 0).toLocaleString("vi-VN");
  } catch {
    return n || "0";
  }
};
const val = (sel) => ($(sel)?.value ?? "").trim();
const setVal = (sel, v) => {
  const el = $(sel);
  if (el) el.value = v ?? "";
};

// PATCH: log tiện debug
const _log = (...a) => {
  try {
    console.log("[profile]", ...a);
  } catch {}
};

async function fetchJSON(url, opt = {}) {
  const r = await fetch(url, {
    credentials: "include",
    mode: "cors",
    cache: "no-store",
    headers: { Accept: "application/json", ...(opt.headers || {}) },
    ...opt,
  });
  const t = await r.text();
  try {
    return { ok: r.ok, status: r.status, data: JSON.parse(t) };
  } catch {
    return { ok: r.ok, status: r.status, data: null, raw: t };
  }
}
//////
// === helpers lấy field an toàn theo nhiều tên & hỗ trợ path lồng nhau "a.b.c"
function pick(obj, paths = []) {
  for (const p of paths) {
    const v = p
      .split(".")
      .reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return "";
}
function normSize(v) {
  if (v == null) return "";
  const s = String(v).trim();
  // Có thể map ID -> label nếu BE của bạn dùng ID (tuỳ bảng)
  // const map = { "1":"S","2":"M","3":"L","4":"XL","5":"XXL" };
  // return map[s] || s;
  return s; // để nguyên, tránh đoán sai
}
// Lấy giá trị theo nhiều key, hỗ trợ path lồng nhau "a.b.c"
function deepPick(obj, keys = []) {
  for (const k of keys) {
    const v = k
      .split(".")
      .reduce((o, c) => (o && o[c] !== undefined ? o[c] : undefined), obj);
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return "";
}
const norm = (v) => (v == null ? "" : String(v).trim());
////

function mapGender(g) {
  const s = String(g || "").toLowerCase();
  if (["male", "nam", "m", "1"].includes(s)) return "Nam";
  if (["female", "nu", "nữ", "f", "0"].includes(s)) return "Nữ";
  return g || "";
}
function mapGenderOut(g) {
  const s = String(g || "").toLowerCase();
  if (["nam", "male", "m", "1"].includes(s))
    return { vi: "Nam", en: "male", code: "M" };
  if (["nữ", "nu", "female", "f", "0"].includes(s))
    return { vi: "Nữ", en: "female", code: "F" };
  return { vi: g || "", en: "other", code: "O" };
}

/* ======================= PROFILE ======================= */
function setField(sel, val) {
  const el = $(sel);
  if (!el) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) el.value = val ?? "";
  else el.textContent = val ?? "";
}

async function fetchMyCustomer(me) {
  // Ưu tiên /api/customers/me; nếu có customerId => thử thêm /api/customers/{id}
  const urls = [`${APP_BASE}/api/customers/me`];
  if (me?.customerId)
    urls.push(`${APP_BASE}/api/customers/${encodeURIComponent(me.customerId)}`);

  for (const u of urls) {
    const r = await fetchJSON(u);
    if (r.ok && r.data) {
      const c = r.data.customer || r.data;
      return {
        fullName: c.customer_name || c.fullName || "",
        email: c.email || "",
        phone: c.phone_number || c.phone || "",
        address: c.address || "",
        gender: c.gender || "",
        dob: c.birth_date || c.dob || "",
      };
    }
  }
  return null;
}

// THAY thế hàm cũ
async function loadProfile(opts = {}) {
  const r = await fetchJSON(`${APP_BASE}/me`);
  if (!r.ok || !r.data || !asAuthed(r.data.authenticated)) {
    const u = (localStorage.getItem("auth_username") || "").trim();
    setField("#pfUsername", u);
    setField("#accUsername", u);
    setPfMsg("Phiên đăng nhập chưa hợp lệ. Vui lòng đăng nhập lại.", "err");
    return;
  }

  const me = r.data;
  window.__ME__ = me;

  setField("#accUsername", me.username || "");
  setField("#accEmail", me.email || "");

  const cust = await fetchMyCustomer(me);
  const fullNm = cust?.fullName ?? me.fullName ?? me.full_name ?? "";
  const email = cust?.email ?? me.email ?? "";
  const phone = cust?.phone ?? me.phone ?? me.phone_number ?? "";
  const addr = cust?.address ?? me.address ?? me.shipping_address ?? "";
  const gender = cust?.gender ?? me.gender;
  const dob = cust?.dob ?? me.dob ?? me.date_of_birth ?? "";

  setField("#pfUsername", me.username || "");
  setField("#pfEmail", email);
  setField("#pfFullName", fullNm);
  setField("#pfPhone", phone);
  setField("#pfAddress", addr);
  setField("#pfGender", mapGender(gender));
  setField("#pfDob", dob);

  setField('input[name="username"]', me.username || "");
  setField('input[name="email"]', email);
  setField('input[name="fullName"]', fullNm);
  setField('input[name="phone"]', phone);
  setField('input[name="address"]', addr);
  setField('input[name="gender"]', mapGender(gender));
  setField('input[name="dob"]', dob);

  // 👇 CHỈ xóa message khi không yêu cầu giữ lại
  if (!opts.keepMsg) setPfMsg("");
}

/* ======================= SAVE PROFILE ======================= */
function q1(list) {
  for (const s of list) {
    const el = document.querySelector(s);
    if (el) return el;
  }
  return null;
}
function getProfileEls() {
  return {
    // PATCH: thêm form để bắt submit (khỏi phụ thuộc 1 nút)
    form: q1([
      "#profileForm",
      ".profile-form",
      'form[data-profile="1"]',
      'form[action*="profile"]',
    ]),
    fullName: q1(['input[name="fullName"]', "#pfFullName", "#fullName"]),
    email: q1(['input[name="email"]', "#pfEmail", "#email"]),
    phone: q1(['input[name="phone"]', "#pfPhone", "#phone"]),
    address: q1(['input[name="address"]', "#pfAddress", "#address"]),
    gender: q1([
      'select[name="gender"]',
      'input[name="gender"]',
      "#pfGender",
      "#gender",
    ]),
    dob: q1([
      'input[name="dob"]',
      'input[name="birth_date"]',
      "#pfDob",
      "#dob",
    ]),
    btn: q1([
      "#btnSaveProfile",
      '[data-action="save-profile"]',
      ".save-profile",
      "button#saveProfile",
      'button[type="submit"]',
    ]),
    msg: q1(["#pfMsg", "#pfFormMsg", ".pf-msg"]),
  };
}
function setPfMsg(t, type = "") {
  const { msg } = getProfileEls();
  if (!msg) return;
  msg.textContent = t || "";
  msg.className = `msg ${type}`.trim();
}
function toIsoDate(s) {
  s = (s || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!isNaN(d)) {
    const y = d.getFullYear(),
      m = String(d.getMonth() + 1).padStart(2, "0"),
      day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m) {
    const dd = m[1].padStart(2, "0"),
      mm = m[2].padStart(2, "0"),
      yy = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${yy}-${mm}-${dd}`;
  }
  return s;
}

const PROFILE_ENDPOINT = `${APP_BASE}/api/customers/me`;

function buildProfilePayload() {
  const f = getProfileEls();
  const genderIn = (f.gender?.value ?? f.gender?.textContent ?? "").trim();
  const g = mapGenderOut(genderIn);
  const payload = {
    fullName: (f.fullName?.value ?? f.fullName?.textContent ?? "").trim(),
    email: (f.email?.value ?? "").trim(),
    phone: (f.phone?.value ?? "").trim(),
    address: (f.address?.value ?? "").trim(),
    gender: g.vi,
    dob: toIsoDate(f.dob?.value ?? f.dob?.textContent ?? ""),
  };

  const flat = {
    ...payload,
    full_name: payload.fullName,
    customer_name: payload.fullName,
    phone_number: payload.phone,
    birth_date: payload.dob,
    date_of_birth: payload.dob,
    genderVi: g.vi,
    gender_code: g.code,
  };
  const nestedCustomer = { customer: { ...flat } };
  const accountish = { account: { ...flat } };
  const form = new URLSearchParams({
    fullName: flat.fullName,
    email: flat.email,
    phone: flat.phone,
    address: flat.address,
    gender: flat.gender,
    dob: flat.dob,
  });

  return { flat, nestedCustomer, accountish, form };
}

async function trySaveProfile() {
  const { flat, nestedCustomer, form } = buildProfilePayload();

  // 1) PUT JSON (chuẩn)
  _log("PUT /api/customers/me", flat);
  let r = await fetchJSON(PROFILE_ENDPOINT, {
    method: "PUT",
    headers: { "Content-Type": "application/json; charset=UTF-8" }, // PATCH: thêm charset
    body: JSON.stringify(flat),
  });

  // 1.1) nếu BE yêu cầu bọc {customer:{...}}
  if (!r.ok && (r.status === 400 || r.status === 415 || r.status === 500)) {
    _log("Retry PUT nested {customer:{...}}");
    r = await fetchJSON(PROFILE_ENDPOINT, {
      method: "PUT",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(nestedCustomer),
    });
  }

  // 2) fallback POST nếu server không cho PUT
  if (!r.ok && r.status === 405) {
    _log("Fallback POST JSON (flat)");
    r = await fetchJSON(PROFILE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(flat),
    });
  }

  // 2.1) fallback POST form-urlencoded nếu JSON không nhận
  if (!r.ok && (r.status === 415 || r.status === 400)) {
    _log("Fallback POST form-urlencoded");
    r = await fetchJSON(PROFILE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      },
      body: form.toString(),
    });
  }

  if (r.status === 401) {
    return {
      ok: false,
      msg: "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.",
    };
  }
  if (!r.ok || r.data?.success === false) {
    return { ok: false, msg: r.data?.message || "Cập nhật thất bại." };
  }
  return { ok: true, msg: r.data?.message || "Cập nhật thành công." };
}

async function saveProfile() {
  setPfMsg("Đang lưu…");
  const r = await trySaveProfile().catch(() => ({
    ok: false,
    msg: "Lỗi mạng.",
  }));
  if (!r.ok) return setPfMsg(r.msg || "Cập nhật thất bại.", "err");

  setPfMsg(r.msg || "Cập nhật thành công.", "ok");
  setTimeout(() => setPfMsg("", ""), 4000);
  try {
    await loadProfile({ keepMsg: true });
  } catch {}
}

/* ======================= CHANGE PASSWORD ======================= */
const PW_ENDPOINT = `${APP_BASE}/api/customers/me/password`;

function pwSetMsg(t, type = "") {
  const m = document.querySelector("#pwdMsg"); // thay vì #pwMsg
  if (!m) return;
  m.textContent = t || "";
  m.className = `hint msg ${type}`.trim();
}

(function injectPwToastCss() {
  if (document.getElementById("pw-toast-css")) return;
  const st = document.createElement("style");
  st.id = "pw-toast-css";
  st.textContent = `.toast-ok{position:fixed;right:16px;top:16px;background:#111;color:#fff;
    padding:10px 14px;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.18);
    z-index:9999;opacity:.98;transform:translateY(-6px);transition:opacity .2s}`;
  document.head.appendChild(st);
})();
function toastOk(t) {
  const el = document.createElement("div");
  el.className = "toast-ok";
  el.textContent = t || "Thành công";
  document.body.appendChild(el);
  setTimeout(() => (el.style.opacity = "0"), 1400);
  setTimeout(() => el.remove(), 1700);
}

/* ===== bắt phần tử linh hoạt ===== */
function getPwEls(logWhenMissing = true) {
  const pick = (arr) => arr.map((s) => document.querySelector(s)).find(Boolean);

  // 1) gom các input password/named-password
  const inputs = Array.from(
    document.querySelectorAll(
      'input[type="password"], input[name*="password" i]'
    )
  ).filter((i) => i.offsetParent !== null); // chỉ lấy cái đang hiển thị

  // Heuristic gán vai trò
  const by = (cond) => inputs.find(cond);
  const has = (el, list) =>
    !!el &&
    list.some((kw) =>
      (el.placeholder || el.name || el.id || "").toLowerCase().includes(kw)
    );

  let oldEl =
    by((i) => has(i, ["hiện tại", "current", "old"])) || inputs[0] || null;
  let nwEl =
    by((i) => has(i, ["mới", "new"])) ||
    inputs[1] ||
    (inputs.length >= 2 ? inputs[1] : null);
  let cfEl =
    by((i) => has(i, ["xác nhận", "nhập lại", "confirm", "repeat"])) ||
    inputs[2] ||
    null;

  // 2) tìm container chung để lần nút
  const container =
    (oldEl && oldEl.closest("form, .card, .panel, .pf-view, section")) ||
    document;

  // 3) tìm nút theo id/data-action/type/text
  const btnCandidates = Array.from(
    container.querySelectorAll(
      '#btnChangePw, [data-action="change-password"], .change-password, button, a.button, .btn'
    )
  ).filter((b) => b.offsetParent !== null);

  const btn =
    btnCandidates.find((b) =>
      /đổi\s*mật\s*khẩu|đổi mk|change\s*password/i.test(
        (b.textContent || "").trim()
      )
    ) ||
    btnCandidates.find((b) => b.type === "submit") ||
    btnCandidates[0] ||
    null;

  if ((!oldEl || !nwEl || !cfEl || !btn) && logWhenMissing) {
    console.log("[profile] No password form found");
  }

  // Tạo ô message nếu chưa có
  let msg =
    document.querySelector("#pwMsg") || document.querySelector(".pw-msg");
  if (!msg && btn && btn.parentElement) {
    msg = document.createElement("div");
    msg.id = "pwMsg";
    msg.className = "msg";
    btn.parentElement.appendChild(msg);
  }

  return { oldEl, nwEl, cfEl, btn, container, msg };
}

function validatePwInputs() {
  const { oldEl, nwEl, cfEl, btn } = getPwEls(false);
  if (!oldEl || !nwEl || !cfEl || !btn) return;
  const oldV = oldEl.value || "";
  const newV = nwEl.value || "";
  const cfV = cfEl.value || "";
  btn.disabled = !!(!oldV || newV.length < 6 || newV !== cfV || newV === oldV);
}

/* ===== gọi API đổi mật khẩu ===== */
async function tryChangePassword(payload) {
  const bodyJson = {
    oldPassword: payload.oldPassword,
    newPassword: payload.newPassword,
    confirmPassword: payload.newPassword,
  };

  // 1) PUT JSON
  let r = await fetchJSON(PW_ENDPOINT, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bodyJson),
  });

  // 2) fallback POST nếu 405
  if (!r.ok && r.status === 405) {
    r = await fetchJSON(PW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyJson),
    });
  }

  if (r.status === 401) {
    return {
      success: false,
      message: "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.",
    };
  }
  const okHttp = r.status >= 200 && r.status < 300;
  const success = okHttp && r.data?.success !== false;
  return {
    success,
    message:
      r.data?.message ||
      (success ? "Đổi mật khẩu thành công." : "Đổi mật khẩu thất bại."),
  };
}

/* ===== bind sự kiện (tự rebind nếu DOM render chậm) ===== */
function bindPasswordChange() {
  let tries = 0;
  const attach = () => {
    const { oldEl, nwEl, cfEl, btn, container } = getPwEls();
    if (!oldEl || !nwEl || !cfEl || !btn) {
      if (tries++ < 8) return setTimeout(attach, 600); // thử lại tối đa ~5s
      return;
    }

    const onInput = () => {
      pwSetMsg("");
      validatePwInputs();
    };
    ["input", "change"].forEach((ev) => {
      oldEl.addEventListener(ev, onInput);
      nwEl.addEventListener(ev, onInput);
      cfEl.addEventListener(ev, onInput);
    });
    validatePwInputs();

    // chặn submit form mặc định nếu có
    const form = container.closest("form") || container.querySelector("form");
    if (form && !form._pwBound) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        btn.click();
      });
      form._pwBound = true;
    }

    if (!btn._pwBound) {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        const oldV = oldEl.value.trim();
        const newV = nwEl.value.trim();
        const cfV = cfEl.value.trim();

        if (!oldV) return pwSetMsg("Vui lòng nhập mật khẩu hiện tại.", "err");
        if (newV.length < 6)
          return pwSetMsg("Mật khẩu mới tối thiểu 6 ký tự.", "err");
        if (newV !== cfV)
          return pwSetMsg("Xác nhận mật khẩu chưa khớp.", "err");
        if (newV === oldV)
          return pwSetMsg("Mật khẩu mới không được trùng mật khẩu cũ.", "err");

        btn.disabled = true;
        pwSetMsg("Đang đổi mật khẩu…");
        const r = await tryChangePassword({
          oldPassword: oldV,
          newPassword: newV,
        }).catch(() => ({ success: false, message: "Lỗi mạng." }));
        btn.disabled = false;

        if (!r.success)
          return pwSetMsg(r.message || "Đổi mật khẩu thất bại.", "err");

        pwSetMsg(r.message || "Đổi mật khẩu thành công!", "ok");
        toastOk("Đổi mật khẩu thành công");
        oldEl.value = "";
        nwEl.value = "";
        cfEl.value = "";
        validatePwInputs();
      });
      btn._pwBound = true;
    }
  };

  attach();

  // nếu trang là SPA, khi DOM thay đổi sẽ tự re-bind
  const mo = new MutationObserver(() => attach());
  mo.observe(document.body, { childList: true, subtree: true });
}

/* Enter ở ô xác nhận để submit */
(function bindPwEnter() {
  setTimeout(() => {
    const { cfEl, btn } = getPwEls(false);
    if (!cfEl || !btn) return;
    cfEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !btn.disabled) btn.click();
    });
  }, 600);
})();

/* ======================= ORDERS ======================= */
const ORDERS_API = `${APP_BASE}/api/orders`;
const CANCEL_API = `${APP_BASE}/api/orders/cancel`;

const ORDER_STEPS = [
  "Chờ xử lý",
  "Đã xác nhận",
  "Đang giao hàng",
  "Đã giao hàng",
  "Đã nhận hàng",
];

function badgeClass(s) {
  s = String(s || "").toLowerCase();
  if (s.includes("hủy")) return "cancelled";
  if (s.includes("nhận")) return "received";
  if (s.includes("đã giao")) return "delivered";
  if (s.includes("đang giao")) return "shipping";
  if (s.includes("xác nhận")) return "confirmed";
  return "pending";
}
const stepIndex = (s) =>
  Math.max(
    0,
    ORDER_STEPS.findIndex(
      (x) => x.toLowerCase() === String(s || "").toLowerCase()
    )
  );

function applyTimeline(card, status) {
  const idx = stepIndex(status);
  const pct = (idx / (ORDER_STEPS.length - 1)) * 100;
  const bar = card.querySelector(".tl-bar");
  if (bar) bar.style.setProperty("--pct", `${pct}%`);
  $$(".tl-step", card).forEach((d, i) => d.classList.toggle("on", i <= idx));
}

/* Ảnh */
function pickThumbFromItem(it) {
  return it?.image || it?.imageUrl || it?.image_url || it?.thumbnail || null;
}
function buildImageCandidates(fileName, pid) {
  const f = String(fileName || "").replace(/^\/+/, "");
  const list = [];
  if (pid)
    list.push(
      `${APP_BASE}/api/public/products/image?pid=${encodeURIComponent(pid)}`
    );
  if (f)
    list.push(
      `${APP_BASE}/api/public/products/image?file=${encodeURIComponent(f)}`
    );
  if (f) {
    list.push(`${APP_BASE}/assets/img/products/${f}`);
    list.push(`${APP_BASE}/uploads/products/${f}`);
  }
  if (f) list.push(`/assets/img/products/${f}`);
  list.push(`/assets/img/no-image.png`);
  return [...new Set(list.filter(Boolean))];
}
function imgWithFallback(cands) {
  const first = cands[0] || `/assets/img/no-image.png`;
  const rest = cands.slice(1).join("|");
  return `
    <img class="oc-thumb" src="${first}" alt=""
         data-srcs="${rest}"
         onerror="(function(img){
           var xs=(img.dataset.srcs||'').split('|').filter(Boolean);
           if(!xs.length){ img.onerror=null; img.src='/assets/img/no-image.png'; return; }
           img.src = xs.shift(); img.dataset.srcs = xs.join('|');
         })(this)">
  `;
}

/* Cancel hint */
function startCancelHint(card, statusNow) {
  const btn = card.querySelector(".btn-cancel");
  const timer = card.querySelector(".cancel-timer");
  const isPending = /chờ/i.test(String(statusNow || ""));
  if (btn) btn.disabled = !isPending;
  if (timer)
    timer.textContent = isPending
      ? "Có thể hủy cho đến khi admin xác nhận"
      : "";
}

async function fetchOrderStatus(orderId) {
  try {
    const r = await fetchJSON(`${ORDERS_API}/${encodeURIComponent(orderId)}`);
    const o = r.data?.order || r.data?.data?.order || r.data?.data;
    const st = o?.status || o?.order_status || r.data?.status;
    if (st) return st;
  } catch {}
  try {
    const r2 = await fetchJSON(
      `${ORDERS_API}?id=${encodeURIComponent(orderId)}`
    );
    const o2 = r2.data?.order || r2.data?.data?.order || r2.data?.data;
    return o2?.status || o2?.order_status || r2.data?.status || null;
  } catch {}
  return null;
}

////
async function refreshCardDetails(card, orderId) {
  const r = await fetchJSON(`${ORDERS_API}/${encodeURIComponent(orderId)}`);
  const o =
    (r.ok && (r.data?.order || r.data?.data?.order || r.data?.data)) || null;
  if (!o || !Array.isArray(o.items)) return;

  const rows = o.items
    .map((it) => {
      const qty = it.quantity ?? it.qty ?? 1;
      const price = Number(it.price ?? it.unit_price ?? 0);
      const line = Number(it.totalPrice ?? it.total_price ?? price * qty);

      const name = deepPick(it, [
        "productName",
        "name",
        "product_name",
        "productId",
        "product_id",
      ]);

      // LẤY MÀU: ưu tiên field phẳng rồi fallback đường dẫn lồng
      let color = "";
      if (it && typeof it === "object") {
        const v =
          it.color ??
          it.p_color ??
          it.d_color ??
          it.product_color ??
          it.pColor ??
          it.productColor ??
          "";
        color = (typeof v === "string" ? v : String(v)).trim();
        if (!color) {
          const maybe = deepPick(it, [
            "colorName",
            "color_name",
            "product.color",
            "variant.color",
            "sku.color",
            "attributes.color",
          ]);
          color = maybe ? String(maybe).trim() : "";
        }
      }

      const size = norm(
        deepPick(it, [
          "size",
          "sizeName",
          "size_name",
          "variant.size",
          "sku.size",
          "attributes.size",
        ])
      );

      return `<tr>
        <td>${name || ""}</td>
        <td>${color || "-"}</td>
        <td>${size || "-"}</td>
        <td>${qty}</td>
        <td>${fmt(price)}₫</td>
        <td>${fmt(line)}₫</td>
      </tr>`;
    })
    .join("");

  const tb = card.querySelector(".oc-table tbody");
  if (tb && rows) tb.innerHTML = rows;
}
////
function updateStatusUI(card, status) {
  const bd = card.querySelector(".badge");
  if (bd) {
    bd.textContent = status;
    bd.className = `badge ${badgeClass(status)}`;
  }
  applyTimeline(card, status);
  const c = card.querySelector(".btn-cancel");
  if (c) c.disabled = String(status).toLowerCase() !== "chờ xử lý";
  if (/(đã nhận|đã hủy)/i.test(status) && card._poller) {
    clearInterval(card._poller);
    card._poller = null;
  }
}

function startPolling(card, orderId) {
  if (card._poller) clearInterval(card._poller);
  let lastIdx = stepIndex(card.querySelector(".badge")?.textContent || "");
  let simTimer = null;
  const stopSim = () => {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
  };
  const maybeStartSim = (statusNow) => {
    const idx = stepIndex(statusNow);
    if (
      idx >= stepIndex("Đã xác nhận") &&
      idx < stepIndex("Đã nhận hàng") &&
      !simTimer
    ) {
      simTimer = setInterval(() => {
        const cur = stepIndex(card.querySelector(".badge")?.textContent || "");
        if (cur > lastIdx) lastIdx = cur;
        if (lastIdx < stepIndex("Đã nhận hàng")) {
          const next = ORDER_STEPS[lastIdx + 1];
          applyTimeline(card, next);
          updateStatusUI(card, next);
          lastIdx++;
        } else {
          stopSim();
        }
      }, 10_000);
    }
  };

  card._poller = setInterval(async () => {
    const st = await fetchOrderStatus(orderId);
    if (!st) return;
    updateStatusUI(card, st);
    lastIdx = stepIndex(st);
    if (/(đã nhận|đã hủy)/i.test(st)) {
      clearInterval(card._poller);
      card._poller = null;
      stopSim();
    } else {
      maybeStartSim(st);
    }
  }, 8_000);

  maybeStartSim(card.querySelector(".badge")?.textContent || "");
}

function renderOrderCard(o) {
  // ĐỪNG bỏ tên biến này nữa: dùng "details" xuyên suốt để tránh nhầm
  const details = Array.isArray(o.items)
    ? o.items
    : Array.isArray(o.details)
    ? o.details
    : [];

  const first = details[0] || {};
  const code = o.orderId || o.order_id || o.code || "";
  const status = o.status || o.order_status || "Chờ xử lý";
  const date = o.orderDate || o.created_at || o.createdDate || "";
  const total = fmt(o.totalAmount || o.total || 0);

  const pid = first.productId || first.product_id || "";
  const file = pickThumbFromItem(first);
  const imgCands = buildImageCandidates(file, pid);

  // Fallback cho tên SP, màu, size, đơn giá, tổng
  const rows = details
    .map((it) => {
      const qty = it.quantity ?? it.qty ?? 1;
      const price = Number(it.price ?? it.unit_price ?? 0);
      const line = Number(it.totalPrice ?? it.total_price ?? price * qty);

      const name = deepPick(it, [
        "productName",
        "name",
        "product_name",
        "productId",
        "product_id",
      ]);

      // lấy màu an toàn từ item trả về BE
      let color = "";
      if (it && typeof it === "object") {
        const v =
          it.color ?? // BE đã trả "color"
          it.p_color ?? // alias p_color (products.color)
          it.d_color ?? // nếu sau này có order_details.color
          it.product_color ?? // đề phòng BE đặt tên khác
          it.pColor ?? // thêm vài biến thể hay gặp
          it.productColor ??
          "";

        color = (typeof v === "string" ? v : String(v)).trim();

        if (!color) {
          // fallback lần 2: các đường dẫn lồng
          const maybe = deepPick(it, [
            "colorName",
            "color_name",
            "product.color",
            "variant.color",
            "sku.color",
            "attributes.color",
          ]);
          color = maybe ? String(maybe).trim() : "";
        }
      }

      const size = norm(
        deepPick(it, [
          "size",
          "sizeName",
          "size_name",
          "variant.size",
          "sku.size",
          "attributes.size",
        ])
      );

      return `<tr>
        <td>${name || ""}</td>
        <td>${color || "-"}</td>
        <td>${size || "-"}</td>
        <td>${qty}</td>
        <td>${fmt(price)}₫</td>
        <td>${fmt(line)}₫</td>
      </tr>`;
    })
    .join("");

  const cancelReason =
    o.cancelReason || o.cancel_reason || o.note || o.cancel_note || "";

  return `
  <div class="order-card" data-order-id="${code}">
    <div class="oc-head">
      <div class="oc-left">
        ${imgWithFallback(imgCands)}
        <div class="oc-meta">
          <div class="oc-code">Mã đơn: <b>${code}</b></div>
          <div class="oc-date">${
            date ? new Date(date).toLocaleString("vi-VN") : ""
          }</div>
        </div>
      </div>
      <div class="oc-right">
        <span class="badge ${badgeClass(status)}">${status}</span>
        <div class="oc-money"><b>${total}₫</b></div>
        <div class="oc-actions">
          <button class="btn buy-again" data-pid="${pid}">Mua lại</button>
          <button class="btn-outline-alt toggle-detail">Xem chi tiết</button>
          <button class="btn-outline-alt btn-cancel" ${
            /chờ/i.test(status) ? "" : "disabled"
          }>Hủy đơn</button>
          <span class="cancel-timer">${
            /hủy/i.test(status) && cancelReason ? `Đã hủy: ${cancelReason}` : ""
          }</span>
        </div>
      </div>
    </div>

    <div class="oc-detail" hidden>
      <div class="tl">
        <div class="tl-bar" style="--pct:0%"></div>
        ${ORDER_STEPS.map(
          (s) =>
            `<div class="tl-step"><div class="dot"></div><div class="lbl">${s}</div></div>`
        ).join("")}
      </div>
      <table class="oc-table">
        <thead>
          <tr><th>Sản phẩm</th><th>Màu</th><th>Size</th><th>Số lượng</th><th>Đơn giá</th><th>Tổng</th></tr>
        </thead>
        <tbody>${
          rows ||
          `<tr><td colspan="6" class="muted">Không có chi tiết sản phẩm.</td></tr>`
        }</tbody>
      </table>
    </div>
  </div>`;
}

let ordersLoaded = false;
let __orders = [];

async function ensureOrdersLoaded() {
  if (ordersLoaded) return;
  ordersLoaded = true;

  const wrap = $("#ordersWrap");
  if (!wrap) return;
  wrap.innerHTML = `<div class="skeleton">Đang tải đơn hàng…</div>`;

  const r = await fetchJSON(ORDERS_API);
  const list = r.ok
    ? Array.isArray(r.data?.orders)
      ? r.data.orders
      : Array.isArray(r.data)
      ? r.data
      : []
    : [];
  __orders = list;

  if (!list.length) {
    wrap.innerHTML = `<div class="empty">Bạn chưa có đơn hàng nào.</div>`;
    return;
  }

  wrap.innerHTML = list.map(renderOrderCard).join("");
  $$(".order-card", wrap).forEach((card, idx) => {
    const o = list[idx];
    const st = o.status || o.order_status || "Chờ xử lý";
    applyTimeline(card, st);
    startCancelHint(card, st);
  });

  wrap.addEventListener("click", async (e) => {
    const card = e.target.closest(".order-card");
    if (!card) return;

    // toggle chi tiết
    if (e.target.closest(".toggle-detail")) {
      const d = card.querySelector(".oc-detail");
      d.hidden = !d.hidden;
      e.target.textContent = d.hidden ? "Xem chi tiết" : "Thu gọn";
      const id = card.dataset.orderId;
      // if (!d.hidden) startPolling(card, id);
      // else if (card._poller) {
      //   clearInterval(card._poller);
      //   card._poller = null;
      // }
      if (!d.hidden) {
        startPolling(card, id);
        refreshCardDetails(card, id); // <<< thêm dòng này
      } else if (card._poller) {
        clearInterval(card._poller);
        card._poller = null;
      }

      return;
    }

    // mua lại
    if (e.target.closest(".buy-again")) {
      const pid = e.target.getAttribute("data-pid");
      if (!pid) {
        alert("Không xác định được sản phẩm để mở chi tiết.");
        return;
      }
      location.href = `${PRODUCT_DETAIL_PATH}?id=${encodeURIComponent(pid)}`;
      return;
    }

    // hủy đơn
    if (e.target.closest(".btn-cancel")) {
      const id = card.dataset.orderId;
      if (!id) return;
      const current = card.querySelector(".badge")?.textContent || "";
      if (!/chờ/i.test(current)) {
        alert("Đơn đã được xử lý, không thể hủy.");
        return;
      }

      openCancelModal(id, (reason) => {
        const bd = card.querySelector(".badge");
        bd.textContent = "Đã hủy";
        bd.className = `badge ${badgeClass("Đã hủy")}`;
        applyTimeline(card, "Đã hủy");
        const t = card.querySelector(".cancel-timer");
        if (t) t.textContent = `Đã hủy: ${reason}`;
        const b = card.querySelector(".btn-cancel");
        if (b) b.disabled = true;
        if (card._poller) {
          clearInterval(card._poller);
          card._poller = null;
        }
      });
      return;
    }
  });
}

/* ====== Filter tabs ====== */
const normalize = (s) => String(s || "").toLowerCase();
function applyFilter(kind) {
  const wrap = $("#ordersWrap");
  if (!wrap) return;
  $$(".order-card", wrap).forEach((c) => {
    if (kind === "all") {
      c.style.display = "";
      return;
    }
    const st = normalize(c.querySelector(".badge")?.textContent);
    const ok =
      (kind === "pending" && st.includes("chờ")) ||
      (kind === "confirmed" && st.includes("xác nhận")) ||
      (kind === "shipping" && st.includes("đang giao")) ||
      (kind === "delivered" && st.includes("đã giao")) ||
      (kind === "received" && st.includes("nhận")) ||
      (kind === "cancelled" && st.includes("hủy"));
    c.style.display = ok ? "" : "none";
  });
}
function tagFilters() {
  const map = {
    "tất cả": "all",
    "chờ xử lý": "pending",
    "đã xác nhận": "confirmed",
    "đang giao": "shipping",
    "đã giao": "delivered",
    "đã nhận": "received",
    "đã hủy": "cancelled",
  };
  $$("button, a, .tabs button, .tabs a").forEach((el) => {
    const txt = normalize(el.textContent).trim();
    if (map[txt] && !el.dataset.status) el.dataset.status = map[txt];
  });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-status]");
    if (!t) return;
    const k = t.dataset.status || "all";
    $$("[data-status]").forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
    applyFilter(k);
  });
}

/* ======================= VIP (monochrome) ======================= */
const VIP_TIERS = [
  { key: "diamond", name: "KIM CƯƠNG", min: 20_000_000, icon: "bi-gem" },
  { key: "gold", name: "VÀNG", min: 10_000_000, icon: "bi-award-fill" },
  { key: "silver", name: "BẠC", min: 5_000_000, icon: "bi-trophy" },
  { key: "member", name: "THÀNH VIÊN", min: 0, icon: "bi-person" },
];
const sumCompletedOrders = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((o) =>
      /đã giao|đã nhận/i.test(String(o.status || o.order_status || ""))
    )
    .reduce((s, o) => s + Number(o.totalAmount || o.total || 0), 0);

function tierOf(total) {
  for (const t of VIP_TIERS) if (total >= t.min) return t;
  return VIP_TIERS[VIP_TIERS.length - 1];
}
function nextTier(total) {
  const higher = VIP_TIERS.filter((t) => t.min > total).sort(
    (a, b) => a.min - b.min
  );
  return higher[0] || null;
}

function ensureVipLoaded() {
  if (ensureVipLoaded._done) return;
  ensureVipLoaded._done = true;

  const box = $("#vipWrap");
  if (!box) return;
  document.documentElement.classList.add("no-header-shrink");

  const loadMine =
    Array.isArray(window.__orders) && __orders.length
      ? Promise.resolve(__orders)
      : fetchJSON(ORDERS_API).then((r) => {
          const list = r.ok
            ? Array.isArray(r.data?.orders)
              ? r.data.orders
              : Array.isArray(r.data)
              ? r.data
              : []
            : [];
          window.__orders = list;
          return list;
        });

  box.innerHTML = `<div class="skeleton">Đang tính hạng thành viên…</div>`;

  loadMine
    .then((list) => {
      const total = sumCompletedOrders(list);
      const now = tierOf(total);
      const next = nextTier(total);
      const toNext = next ? Math.max(0, next.min - total) : 0;

      const base = now.min,
        ceil = next ? next.min : base + 1;
      const pct = next
        ? Math.round(((total - base) / (ceil - base)) * 100)
        : 100;

      const steps = VIP_TIERS.slice()
        .sort((a, b) => b.min - a.min)
        .map(
          (t) =>
            `<div class="step ${t.key === now.key ? "active" : ""}">${
              t.name
            }</div>`
        )
        .join("");

      box.innerHTML = `
      <div class="vip-mono">
        <div class="row-top">
          <div class="title"><i class="bi bi-stars"></i> THÀNH VIÊN VIP</div>
          <div class="tier"><span class="icon"><i class="bi ${
            now.icon
          }"></i></span><span>${now.name}</span></div>
        </div>

        <div class="stat-grid">
          <div class="stat"><div class="lbl">Tổng chi tiêu</div><div class="val">${fmt(
            total
          )}₫</div></div>
          <div class="stat"><div class="lbl">Hạng hiện tại</div><div class="val">${
            now.name
          }</div></div>
          <div class="stat"><div class="lbl">${
            next ? "Còn thiếu để lên " + next.name : "Bạn đang ở hạng cao nhất"
          }</div><div class="val">${next ? fmt(toNext) + "₫" : "—"}</div></div>
        </div>

        <div class="progress" style="--pct:${Math.max(0, Math.min(100, pct))}%">
          <div class="barwrap"><div class="bar"></div></div>
          <div class="steps">${steps}</div>
          <div class="note">* Hạng tính theo các đơn <u>đã giao/đã nhận</u>. Quyền lợi áp dụng tự động.</div>
        </div>

        <div class="actions">
          <a class="btn-ghost" href="/membership.html" target="_blank">
            <i class="bi bi-award"></i> Xem quyền lợi thẻ
          </a>
        </div>
      </div>`;
    })
    .catch(() => {
      box.innerHTML = `<div class="alert alert-warning">Không tổng hợp được hạng thành viên.</div>`;
    });
}

/* ======================= AUTO POLL PENDING ======================= */
function autoPollPending() {
  const wrap = $("#ordersWrap");
  if (!wrap) return;
  setInterval(async () => {
    const cards = Array.from(wrap.querySelectorAll(".order-card")).filter((c) =>
      /chờ/i.test(c.querySelector(".badge")?.textContent || "")
    );
    if (!cards.length) return;

    for (const card of cards) {
      const id = card.dataset.orderId;
      const r = await fetchJSON(`${ORDERS_API}/${encodeURIComponent(id)}`);
      const st = r.data?.order?.status || r.data?.order?.order_status;
      if (!st) continue;
      if (!/chờ/i.test(st)) {
        const bd = card.querySelector(".badge");
        bd.textContent = st;
        bd.className = `badge ${badgeClass(st)}`;
        const b = card.querySelector(".btn-cancel");
        if (b) b.disabled = true;
        applyTimeline(card, st);
      } else {
        startCancelHint(card, st);
      }
    }
  }, 7_000);
}

/* ======================= REMOVE VOUCHER TAB & VIEW NAV ======================= */
function stripVoucherUI() {
  $$(`.pf-tab[data-view="vouchers"], .pf-view[data-view="vouchers"]`).forEach(
    (el) => el.remove()
  );
}
function normalizeViewHash(v) {
  v = (v || "").replace(/^#/, "");
  if (v === "vouchers") return "profile";
  return v || "profile";
}
function showView(view) {
  $$(".pf-view").forEach((sec) => {
    sec.hidden = sec.dataset.view !== view;
  });
  $$(".pf-tab").forEach((btn) => {
    const on = btn.dataset.view === view;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
  });
  if (view === "orders") ensureOrdersLoaded();
  if (view === "vip") ensureVipLoaded();

  const hash = view === "profile" ? "" : `#${view}`;
  if (location.hash !== hash) {
    try {
      history.replaceState(null, "", hash || " ");
    } catch {}
  }
}

document.addEventListener("click", (e) => {
  const b = e.target.closest(".pf-tab");
  if (!b) return;
  e.preventDefault();
  showView(b.dataset.view || "profile");
});
window.addEventListener("hashchange", () => {
  const v = normalizeViewHash(location.hash);
  showView(v);
});

/* ======================= CANCEL MODAL ======================= */
(function injectCancelCss() {
  if (document.getElementById("cancel-reason-css")) return;
  const st = document.createElement("style");
  st.id = "cancel-reason-css";
  st.textContent = `
  .cr-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;align-items:center;justify-content:center;z-index:9999}
  .cr-wrap{background:#fff;border-radius:12px;max-width:520px;width:92%;box-shadow:0 10px 30px rgba(0,0,0,.15);overflow:hidden}
  .cr-hd{padding:12px 16px;border-bottom:1px solid #eee;font-weight:600}
  .cr-bd{padding:12px 16px}
  .cr-row{display:flex;gap:8px;align-items:center;margin:8px 0}
  .cr-row input{accent-color:#ef4444}
  .cr-note{width:100%;border:1px solid #e5e7eb;border-radius:8px;padding:8px;min-height:72px;resize:vertical}
  .cr-ft{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #eee;background:#fafafa}
  .cr-btn{height:36px;padding:0 14px;border-radius:8px;border:1px solid #e5e7eb;background:#fff;cursor:pointer}
  .cr-btn.primary{background:#ef4444;color:#fff;border-color:#ef4444}`;
  document.head.appendChild(st);
})();
function ensureCancelModal() {
  let bd = document.getElementById("cr-backdrop");
  if (bd) return bd;
  bd = document.createElement("div");
  bd.id = "cr-backdrop";
  bd.className = "cr-backdrop";
  bd.innerHTML = `
    <div class="cr-wrap" role="dialog" aria-modal="true">
      <div class="cr-hd">Hủy đơn hàng</div>
      <div class="cr-bd">
        <div>Vui lòng chọn lý do hủy:</div>
        <label class="cr-row"><input type="radio" name="cr-reason" value="Đổi ý, không muốn mua nữa" checked> <span>Đổi ý, không muốn mua nữa</span></label>
        <label class="cr-row"><input type="radio" name="cr-reason" value="Đặt nhầm sản phẩm/size/màu"> <span>Đặt nhầm sản phẩm/size/màu</span></label>
        <label class="cr-row"><input type="radio" name="cr-reason" value="Muốn thay đổi địa chỉ/SĐT"> <span>Muốn thay đổi địa chỉ/SĐT</span></label>
        <label class="cr-row"><input type="radio" name="cr-reason" value="Thời gian giao không phù hợp"> <span>Thời gian giao không phù hợp</span></label>
        <label class="cr-row"><input type="radio" name="cr-reason" value="Khác"> <span>Khác</span></label>
        <div style="margin-top:6px"><textarea id="cr-note" class="cr-note" placeholder="Ghi chú thêm (không bắt buộc)"></textarea></div>
      </div>
      <div class="cr-ft">
        <button class="cr-btn" id="cr-cancel">Đóng</button>
        <button class="cr-btn primary" id="cr-ok">Xác nhận hủy</button>
      </div>
    </div>`;
  document.body.appendChild(bd);
  bd.addEventListener("click", (e) => {
    if (e.target === bd) hide();
  });
  function hide() {
    bd.style.display = "none";
  }
  function show() {
    bd.style.display = "flex";
  }
  bd._hide = hide;
  bd._show = show;
  return bd;
}
async function openCancelModal(orderId, onDone) {
  const bd = ensureCancelModal();
  bd._show();
  const off = () => {
    $("#cr-ok", bd)?.removeEventListener("click", onOk);
    $("#cr-cancel", bd)?.removeEventListener("click", onClose);
  };
  const onClose = () => {
    off();
    bd._hide();
  };
  const onOk = async () => {
    const sel = document.querySelector('input[name="cr-reason"]:checked');
    let reason = sel ? sel.value : "Khác";
    const note = $("#cr-note")?.value?.trim();
    if (note) reason = `${reason} — ${note}`;
    try {
      const rr = await fetchJSON(CANCEL_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reason }),
      });
      if (!rr.ok || rr.data?.success === false) {
        alert(rr.data?.message || "Hủy đơn thất bại.");
        return;
      }
      onClose();
      onDone && onDone(reason);
    } catch {
      alert("Không thể hủy đơn lúc này.");
    }
  };
  $("#cr-ok", bd).addEventListener("click", onOk);
  $("#cr-cancel", bd).addEventListener("click", onClose);
}

/* ======================= BOOT ======================= */
document.addEventListener("DOMContentLoaded", () => {
  stripVoucherUI();

  loadProfile().catch(() => {});
  bindPasswordChange();

  // (giữ nguyên) click cho các nút lưu rời
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(
      '#btnSaveProfile,[data-action="save-profile"],.save-profile,button#saveProfile'
    );
    if (!btn) return;
    e.preventDefault();
    saveProfile();
  });

  // ✅ THÊM: chặn submit của form hồ sơ
  const pfForm = document.getElementById("formProfile");
  if (pfForm) {
    pfForm.addEventListener("submit", (e) => {
      e.preventDefault();
      saveProfile();
    });
  }

  // ✅ THÊM: chặn submit của form đổi mật khẩu (nếu bạn muốn giống nhau)
  const pwForm = document.getElementById("formPassword");
  if (pwForm) {
    pwForm.addEventListener("submit", (e) => {
      e.preventDefault();
      // nếu bindPasswordChange đã gắn click riêng thì không cần gì thêm
      // hoặc tự gọi lại hàm đổi mật khẩu ở đây nếu bạn muốn
    });
  }

  tagFilters();
  const v = normalizeViewHash(location.hash);
  showView(v);
  autoPollPending();
});

// PATCH: nếu trang dùng <form> → bắt submit luôn
//   document.addEventListener("submit", (e) => {
//     const f = e.target;
//     if (
//       f.matches(
//         "#profileForm, .profile-form, form[action*='profile'], form[data-profile='1']"
//       )
//     ) {
//       e.preventDefault();
//       saveProfile();
//     }
//   });

//   tagFilters();
//   const v = normalizeViewHash(location.hash);
//   showView(v);
//   autoPollPending();
// });
(function bindPwEnter() {
  const cfEl = document.querySelector("#pwConfirm");
  const btn = document.querySelector("#btnChangePw");
  if (!cfEl || !btn) return;
  cfEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !btn.disabled) btn.click();
  });
})();
// Bắt mọi nút submit bên trong view hồ sơ
document.addEventListener("click", (e) => {
  const btn = e.target.closest(
    '#btnSaveProfile,[data-action="save-profile"],.save-profile,button#saveProfile,' +
      '.pf-view[data-view="profile"] button[type="submit"]'
  );
  if (!btn) return;
  e.preventDefault();
  saveProfile();
});

// Bắt mọi form submit có vẻ là form hồ sơ (an toàn, chỉ chặn form có field hồ sơ)
document.addEventListener("submit", (e) => {
  const f = e.target;
  const isProfileForm =
    f.closest('.pf-view[data-view="profile"]') ||
    [
      "fullName",
      "email",
      "phone",
      "address",
      "dob",
      "birth_date",
      "gender",
    ].some((n) => f.querySelector(`[name="${n}"]`));
  if (!isProfileForm) return;
  e.preventDefault();
  saveProfile();
});

// === Toast mini (chỉ tạo nếu chưa có) ===
// === Toast mini (bản chậm hơn + pause on hover + nút đóng) ===
(function ensureToast() {
  if (typeof window.toastOk === "function") return;

  if (!document.getElementById("toast-css")) {
    const st = document.createElement("style");
    st.id = "toast-css";
    st.textContent = `
      .toast-ok{
        position:fixed; right:16px; top:16px; z-index:9999;
        background:#111; color:#fff; padding:10px 14px 10px 12px;
        border-radius:10px; box-shadow:0 6px 18px rgba(0,0,0,.18);
        display:inline-flex; align-items:center; gap:10px;
        opacity:1; transform:translateY(0);
        transition:opacity .25s, transform .25s;
        max-width: min(92vw, 420px);
      }
      .toast-ok.out{ opacity:0; transform:translateY(-6px) }
      .toast-ok .x{
        border:0; background:transparent; color:#fff; cursor:pointer;
        font-size:16px; line-height:1; opacity:.7; padding:2px 6px;
      }
      .toast-ok .x:hover{ opacity:1 }
    `;
    document.head.appendChild(st);
  }

  window.toastOk = function (text, ms = 4500) {
    const el = document.createElement("div");
    el.className = "toast-ok";
    el.innerHTML = `<span>${
      text || "Thành công"
    }</span><button class="x" aria-label="Đóng">✕</button>`;
    document.body.appendChild(el);

    const hide = () => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 300);
    };

    let t = setTimeout(hide, ms);
    el.addEventListener("mouseenter", () => clearTimeout(t));
    el.addEventListener("mouseleave", () => (t = setTimeout(hide, 1200)));
    el.querySelector(".x").addEventListener("click", hide);
  };
})();
