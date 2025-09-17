// /public/assets/js/admin/sections/categories.js
import { CategoriesApi } from "../../api/categoriesApi.js";

export async function renderCategories(view, ctx) {
  console.log("[admin/categories] render start");

  view.innerHTML = `
    <div class="form-section p-3">
      <h5 class="mb-3" id="form-title">Thêm danh mục</h5>
      <form id="cat-form" class="row g-2">
        <input type="hidden" name="editing_code" />
        <div class="col-md-6">
          <label class="form-label">Tên danh mục <span class="text-danger">*</span></label>
          <input class="form-control" name="category_name" required placeholder="Ví dụ: Áo, Quần, Phụ kiện...">
        </div>
        <div class="col-md-6">
          <label class="form-label">Mô tả</label>
          <input class="form-control" name="description" placeholder="Mô tả ngắn">
        </div>
        <div class="col-12 d-flex gap-2 mt-2">
          <button class="btn btn-primary" id="btn-save" type="submit">Lưu mới</button>
          <button class="btn btn-secondary d-none" id="btn-cancel" type="button">Hủy chỉnh sửa</button>
        </div>
      </form>
    </div>

    <div class="table-section p-3">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h5 class="mb-0">Danh sách danh mục</h5>
        <div class="d-flex gap-2">
          <input id="search" class="form-control" placeholder="Tìm mã hoặc tên..." />
          <button id="reload-categories" class="btn btn-outline-secondary">Tải lại</button>
        </div>
      </div>
      <div class="table-responsive">
        <table class="table align-middle">
          <thead>
            <tr><th style="width:120px">Mã</th><th>Tên</th><th>Mô tả</th><th style="width:160px">Thao tác</th></tr>
          </thead>
          <tbody id="cat-body"><tr><td colspan="4">Đang tải…</td></tr></tbody>
        </table>
      </div>
    </div>
  `;

  const form = document.getElementById("cat-form");
  const btnSave = document.getElementById("btn-save");
  const btnCancel = document.getElementById("btn-cancel");
  const title = document.getElementById("form-title");
  const inputName = form.category_name;
  const inputDesc = form.description;
  const inputEditing = form.editing_code;
  const search = document.getElementById("search");

  function setModeCreate() {
    inputEditing.value = "";
    title.textContent = "Thêm danh mục";
    btnSave.textContent = "Lưu mới";
    btnCancel.classList.add("d-none");
    form.reset();
    inputName.focus();
  }
  function setModeEdit(code, name, desc) {
    inputEditing.value = code;
    title.textContent = `Chỉnh sửa: ${code}`;
    btnSave.textContent = "Cập nhật";
    btnCancel.classList.remove("d-none");
    inputName.value = name || "";
    inputDesc.value = desc || "";
    inputName.focus();
  }
  btnCancel.onclick = setModeCreate;

  function normalizeList(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.items)) return payload.items;
    if (payload && Array.isArray(payload.data)) return payload.data;
    return [];
  }

  async function loadCategories(q = "") {
    const tbody = document.getElementById("cat-body");
    try {
      const raw = await CategoriesApi.list(q);
      const list = normalizeList(raw);
      console.log("[admin/categories] list size =", list.length);

      tbody.innerHTML = list.length
        ? list
            .map(
              (c) => `
            <tr>
              <td><span class="badge bg-dark">${
                c.categoryCode ?? ""
              }</span></td>
              <td>${c.categoryName ?? ""}</td>
              <td>${c.description ?? ""}</td>
              <td class="d-flex gap-2">
                <button class="btn btn-sm btn-outline-primary btn-edit" data-code="${
                  c.categoryCode
                }">Sửa</button>
                <button class="btn btn-sm btn-outline-danger btn-del"  data-code="${
                  c.categoryCode
                }">Xóa</button>
              </td>
            </tr>`
            )
            .join("")
        : `<tr><td colspan="4">Chưa có dữ liệu</td></tr>`;

      // bind actions
      tbody.querySelectorAll(".btn-edit").forEach((btn) => {
        btn.onclick = () => {
          const code = btn.dataset.code;
          const item = list.find((x) => x.categoryCode === code);
          setModeEdit(code, item?.categoryName, item?.description);
        };
      });
      tbody.querySelectorAll(".btn-del").forEach((btn) => {
        btn.onclick = async () => {
          const code = btn.dataset.code;
          if (!confirm(`Xóa danh mục ${code}?`)) return;
          try {
            await CategoriesApi.remove(code);
            ctx.showAlert("Đã xóa!", "success");
            if (inputEditing.value === code) setModeCreate();
            loadCategories(search.value.trim());
          } catch (e) {
            console.error("[admin/categories] delete error:", e);
            ctx.showAlert("Xóa thất bại: " + (e.message || e), "danger");
          }
        };
      });
    } catch (e) {
      console.error("[admin/categories] list error:", e);
      ctx.showAlert(
        e.message === "UNAUTH"
          ? "Bạn không có quyền hoặc phiên đã hết hạn."
          : "Không tải được dữ liệu: " + (e.message || e),
        "danger"
      );
      document.getElementById(
        "cat-body"
      ).innerHTML = `<tr><td colspan="4" class="text-danger">Không tải được dữ liệu.</td></tr>`;
    }
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const payload = {
      category_name: inputName.value.trim(),
      description: inputDesc.value.trim(),
    };
    try {
      if (!payload.category_name) {
        inputName.focus();
        return;
      }
      if (inputEditing.value) {
        await CategoriesApi.update(inputEditing.value, payload);
        ctx.showAlert("Đã cập nhật!", "success");
      } else {
        await CategoriesApi.create(payload);
        ctx.showAlert("Đã thêm mới!", "success");
      }
      setModeCreate();
      loadCategories(search.value.trim());
    } catch (err) {
      console.error("[admin/categories] save error:", err);
      ctx.showAlert("Lỗi: " + (err.message || "Failed to fetch"), "danger");
    }
  });

  // tìm kiếm có debounce
  let timer = null;
  search.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => loadCategories(search.value.trim()), 300);
  };
  document.getElementById("reload-categories").onclick = () =>
    loadCategories(search.value.trim());

  // init
  setModeCreate();
  await loadCategories();
  console.log("[admin/categories] render done");
}
