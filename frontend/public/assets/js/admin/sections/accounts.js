// /public/assets/js/admin/sections/accounts.js
import { APP_BASE } from "../../api/http.js";
const API = `${APP_BASE}/api/admin/accounts`;
const $ = (s, r = document) => r.querySelector(s);
const safe = (v) => (v == null ? "" : String(v));

/* ============== CSS (đen–trắng + fix font + nút căn phải) ============== */
(() => {
  if ($("#acc-clean-css")) return;
  const css = `
  .acc-scope{font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,Noto Sans,sans-serif;
             -webkit-font-smoothing:antialiased}
  .acc-scope *{box-sizing:border-box}
  .card{background:#fff;border:1px solid #e7e7e7;border-radius:12px}
  .card-h{padding:14px 16px;border-bottom:1px solid #eee;font-weight:600}
  .card-b{padding:16px}
  .grid{display:grid;gap:12px}
  /* 5 cột đều nhau; có responsive */
  .cols-5{grid-template-columns: 220px 1fr 1fr 220px 160px}
  @media (max-width: 1100px){.cols-5{grid-template-columns:1fr 1fr}}
  .ctrl label{display:block;font-size:13px;color:#444;margin-bottom:6px}
  .ctrl input,.ctrl select{width:100%;height:38px;border:1px solid #d0d0d0;border-radius:8px;padding:0 10px;background:#fff}
  .ctrl input[readonly]{background:#f6f6f6;color:#555}
  /* Hàng hành động căn phải và span toàn width form */
  .form-actions{grid-column:1 / -1;display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:4px}
  .btn{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;
       height:38px;padding:0 14px;border-radius:8px;border:1px solid #111;background:#111;color:#fff;cursor:pointer}
  .btn.light{background:#fff;color:#111}
  .btn:disabled{opacity:.55;cursor:not-allowed}
  .msg{font-size:13px}
  .msg.ok{color:#0a7e2a}.msg.err{color:#b30000}
  .table{width:100%;border-collapse:collapse}
  .table th,.table td{padding:10px 12px;border-top:1px solid #eee;vertical-align:middle}
  .table thead th{background:#f8f8f8;border-top:none}
  .kbd{display:inline-block;background:#f3f3f3;border:1px solid #dedede;border-radius:6px;padding:2px 8px;font-size:12px}
  .actions{display:flex;gap:8px}
  `;
  const style = document.createElement("style");
  style.id = "acc-clean-css";
  style.textContent = css;
  document.head.appendChild(style);
})();

/* ================= API ================= */
async function apiList(q = "") {
  const url = q ? `${API}?q=${encodeURIComponent(q)}` : API;
  try {
    const res = await fetch(url, { credentials: "include", cache: "no-store" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`);
    return { ok: true, data: Array.isArray(json.data) ? json.data : [] };
  } catch (e) {
    return { ok: false, data: [], message: e.message || String(e) };
  }
}
async function apiUpdate(accountId, payload) {
  const res = await fetch(`${API}/${encodeURIComponent(accountId)}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => ({ success: false, message: "Bad JSON" }));
}

/* ================= STATE & helpers ================= */
const state = { selected: null };
const debounce = (fn, ms = 300) => {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
};
const setMsg = (root, t, type = "") => {
  const m = $("#msg", root);
  m.textContent = t || "";
  m.className = `msg ${type}`;
};
const setEnable = (root, on) => {
  $("#btnUpdate", root).disabled = !on;
  $("#btnCancel", root).disabled = !on;
};

function rowHtml(a) {
  const role = a.role || "user";
  return `<tr data-id="${safe(a.accountId)}" data-role="${safe(
    role
  )}" data-cid="${safe(a.customerId || "")}">
    <td><span class="kbd">${safe(a.accountId)}</span></td>
    <td>${safe(a.username)}</td>
    <td>${
      a.customerId
        ? `<span class="kbd">${safe(a.customerId)}</span>`
        : `<span class="kbd">-</span>`
    }</td>
    <td><span class="kbd">${safe(role)}</span></td>
    <td class="actions"><button class="btn light btn-edit" type="button">Sửa</button></td>
  </tr>`;
}
function fillForm(acc, root) {
  state.selected = acc ? { ...acc } : null;
  $("#f-id", root).value = safe(acc?.accountId || "");
  $("#f-username", root).value = safe(acc?.username || "");
  $("#f-password", root).value = "";
  $("#f-customer", root).value = safe(acc?.customerId || "");
  $("#f-role", root).value = safe(acc?.role || "user");
  setEnable(root, !!acc);
  setMsg(root, "", "");
}

/* ================= ENTRY ================= */
export async function renderAccounts(view) {
  view.innerHTML = `
  <div class="acc-scope">
    <!-- FORM -->
    <div class="card">
      <div class="card-h">Tài khoản người dùng</div>
      <div class="card-b ctrl">
        <div class="grid cols-5">
          <div>
            <label>Mã tài khoản</label>
            <input id="f-id" readonly placeholder="Chọn ở bảng để hiển thị">
          </div>
          <div>
            <label>Tên đăng nhập *</label>
            <input id="f-username" placeholder="vd: thinh">
          </div>
          <div>
            <label>Mật khẩu (để trống nếu không đổi)</label>
            <input id="f-password" type="password" placeholder="••••••">
          </div>
          <div>
            <label>Mã khách hàng (chỉ hiển thị)</label>
            <input id="f-customer" readonly placeholder="Cxxxxx">
          </div>
          <div>
            <label>Vai trò</label>
            <select id="f-role">
              <option value="user">user</option>
              <option value="admin">admin</option>
              <option value="staff">staff</option>
            </select>
          </div>

          <!-- Hành động: căn phải, span toàn form -->
          <div class="form-actions">
            <button id="btnUpdate" class="btn" type="button" disabled>Cập nhật</button>
            <button id="btnCancel" class="btn light" type="button" disabled>Hủy chọn</button>
            <span id="msg" class="msg"></span>
          </div>
        </div>
      </div>
    </div>

    <div style="height:12px"></div>

    <!-- BẢNG -->
    <div class="card">
      <div class="card-h">Danh sách tài khoản</div>
      <div class="card-b">
        <input id="q" style="width:320px;height:38px;padding:0 10px;border:1px solid #d0d0d0;border-radius:8px"
               placeholder="Tìm username / accountId / MAKH / email">
        <div style="height:10px"></div>
        <div class="table-responsive">
          <table class="table">
            <thead><tr><th>MATK</th><th>Tên đăng nhập</th><th>MAKH</th><th>Vai trò</th><th>Hành động</th></tr></thead>
            <tbody id="tb"><tr><td colspan="5">Đang tải…</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>
  </div>`;

  const tb = $("#tb", view);
  const qEl = $("#q", view);

  async function refresh() {
    tb.innerHTML = `<tr><td colspan="5">Đang tải…</td></tr>`;
    const { ok, data, message } = await apiList(qEl.value.trim());
    if (!ok) {
      tb.innerHTML = `<tr><td colspan="5" style="color:#b30000">Lỗi tải: ${
        message || ""
      }</td></tr>`;
      return;
    }
    if (!data.length) {
      tb.innerHTML = `<tr><td colspan="5">Không có tài khoản.</td></tr>`;
      return;
    }
    data.forEach((d) => {
      if (!d.role) d.role = "user";
    });
    tb.innerHTML = data.map(rowHtml).join("");
  }

  // bấm Sửa → đổ form
  tb.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    if (e.target.classList.contains("btn-edit")) {
      const acc = {
        accountId: tr.dataset.id,
        username: tr.children[1].textContent.trim(),
        customerId: tr.dataset.cid || "",
        role: tr.dataset.role || "user",
      };
      fillForm(acc, view);
    }
  });

  // cập nhật
  $("#btnUpdate", view).addEventListener("click", async () => {
    const accountId = $("#f-id", view).value.trim();
    const username = $("#f-username", view).value.trim();
    const password = $("#f-password", view).value;
    const role = $("#f-role", view).value;
    const customerId = $("#f-customer", view).value.trim(); // readonly; gửi nếu có

    if (!accountId) return setMsg(view, "Chưa chọn tài khoản", "err");
    if (username.length < 3)
      return setMsg(view, "Username tối thiểu 3 ký tự", "err");

    const payload = { username, role };
    if (customerId) payload.customerId = customerId; // chỉ kèm khi có
    if (password) payload.password = password;

    $("#btnUpdate", view).disabled = true;
    setMsg(view, "Đang cập nhật…");
    const r = await apiUpdate(accountId, payload).catch(() => ({
      success: false,
      message: "Lỗi mạng",
    }));
    $("#btnUpdate", view).disabled = false;

    if (!r?.success)
      return setMsg(view, r?.message || "Cập nhật thất bại", "err");

    setMsg(view, "Đã cập nhật.", "ok");
    $("#f-password", view).value = "";
    await refresh();
    fillForm(r.data || { accountId, username, role, customerId }, view);
  });

  $("#btnCancel", view).addEventListener("click", () => fillForm(null, view));
  qEl.addEventListener("input", debounce(refresh, 320));
  await refresh();
}
