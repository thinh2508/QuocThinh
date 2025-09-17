// /public/assets/js/admin/sections/productTypes.js
import { ProductTypesApi } from "../../api/productTypesApi.js";
import { CategoriesApi } from "../../api/categoriesApi.js";

export async function renderProductTypes(view, ctx) {
  const categories = await CategoriesApi.list("");
  const catMap = Object.fromEntries(
    (categories || []).map((c) => [
      c.categoryCode,
      c.categoryName || c.categoryCode,
    ])
  );

  view.innerHTML = `
    <div class="form-section">
      <h5 class="mb-3" id="pt-form-title">Thêm loại sản phẩm</h5>
      <form id="pt-form" class="row g-2">
        <input type="hidden" name="editing_id" />
        <div class="col-md-4">
          <label class="form-label">Tên loại <span class="text-danger">*</span></label>
          <input class="form-control" name="type_name" required placeholder="Ví dụ: Áo thun, Quần jean...">
        </div>
        <div class="col-md-4">
          <label class="form-label">Danh mục <span class="text-danger">*</span></label>
          <select class="form-select" name="category_code" required>
            <option value="">-- Chọn danh mục --</option>
            ${categories
              .map(
                (c) =>
                  `<option value="${c.categoryCode}">${
                    c.categoryName ?? c.categoryCode
                  }</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label">Thứ tự</label>
          <input class="form-control" name="sort_order" type="number" value="0" min="0">
        </div>
        <div class="col-md-12 d-flex gap-2">
          <button class="btn btn-primary" id="pt-btn-save" type="submit">Lưu mới</button>
          <button class="btn btn-secondary d-none" id="pt-btn-cancel" type="button">Hủy chỉnh sửa</button>
        </div>
      </form>
    </div>

    <div class="table-section">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h5 class="mb-0">Danh sách loại sản phẩm</h5>
        <div class="d-flex gap-2">
          <input id="pt-search" class="form-control" placeholder="Tìm mã, tên, hoặc danh mục..." />
          <button id="reload-product-types" class="btn btn-outline-secondary">Tải lại</button>
        </div>
      </div>
      <div class="table-responsive">
        <table class="table align-middle">
          <thead>
            <tr>
              <th style="width:120px">Mã loại</th>
              <th>Tên loại</th>
              <th style="width:200px">Danh mục</th>
              <th style="width:110px">Thứ tự</th>
              <th style="width:160px">Thao tác</th>
            </tr>
          </thead>
          <tbody id="pt-body"><tr><td colspan="5">Đang tải…</td></tr></tbody>
        </table>
      </div>
    </div>
  `;

  const form = document.getElementById("pt-form");
  const title = document.getElementById("pt-form-title");
  const btnSave = document.getElementById("pt-btn-save");
  const btnCancel = document.getElementById("pt-btn-cancel");
  const inputEditing = form.editing_id;
  const inputName = form.type_name;
  const inputCat = form.category_code;
  const inputSort = form.sort_order;
  const search = document.getElementById("pt-search");

  function setModeCreate() {
    inputEditing.value = "";
    title.textContent = "Thêm loại sản phẩm";
    btnSave.textContent = "Lưu mới";
    btnCancel.classList.add("d-none");
    form.reset();
    inputSort.value = 0;
    inputName.focus();
  }
  function setModeEdit(id, name, cat, sort) {
    inputEditing.value = id;
    title.textContent = `Chỉnh sửa: ${id}`;
    btnSave.textContent = "Cập nhật";
    btnCancel.classList.remove("d-none");
    inputName.value = name || "";
    inputCat.value = cat || "";
    inputSort.value =
      typeof sort === "number" ? sort : parseInt(sort || "0", 10) || 0;
    inputName.focus();
  }
  btnCancel.onclick = setModeCreate;

  async function loadProductTypes(q = "") {
    try {
      const list = await ProductTypesApi.list(q);
      const tbody = document.getElementById("pt-body");
      tbody.innerHTML = list.length
        ? list
            .map(
              (p) => `
              <tr>
                <td><span class="badge bg-dark">${p.typeId}</span></td>
                <td>${p.typeName || ""}</td>
                <td>${catMap[p.categoryCode] ?? p.categoryCode ?? ""}</td>
                <td>${p.sortOrder ?? 0}</td>
                <td class="d-flex gap-2">
                  <button class="btn btn-sm btn-outline-primary pt-btn-edit" data-id="${
                    p.typeId
                  }">Sửa</button>
                  <button class="btn btn-sm btn-outline-danger pt-btn-del" data-id="${
                    p.typeId
                  }">Xóa</button>
                </td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="5">Chưa có dữ liệu</td></tr>`;

      tbody.querySelectorAll(".pt-btn-edit").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.id;
          const item = list.find((x) => x.typeId === id);
          setModeEdit(id, item?.typeName, item?.categoryCode, item?.sortOrder);
        };
      });
      tbody.querySelectorAll(".pt-btn-del").forEach((btn) => {
        btn.onclick = async () => {
          const id = btn.dataset.id;
          if (!confirm(`Xóa loại sản phẩm ${id}?`)) return;
          try {
            await ProductTypesApi.remove(id);
            ctx.showAlert("Đã xóa!", "success");
            if (inputEditing.value === id) setModeCreate();
            loadProductTypes(search.value.trim());
          } catch (e) {
            ctx.showAlert("Xóa thất bại: " + e.message);
          }
        };
      });
    } catch (e) {
      console.error("list error:", e);
      ctx.showAlert(
        e.message === "UNAUTH"
          ? "Bạn không có quyền hoặc phiên hết hạn."
          : "Không tải được dữ liệu: " + e.message
      );
    }
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const payload = {
      type_name: inputName.value.trim(),
      category_code: inputCat.value.trim(),
      sort_order: parseInt(inputSort.value || "0", 10) || 0,
    };
    if (!payload.type_name || !payload.category_code) {
      ctx.showAlert("Vui lòng nhập đủ Tên loại và chọn Danh mục");
      return;
    }
    try {
      if (inputEditing.value) {
        await ProductTypesApi.update(inputEditing.value, payload);
        ctx.showAlert("Đã cập nhật!", "success");
      } else {
        await ProductTypesApi.create(payload);
        ctx.showAlert("Đã thêm mới!", "success");
      }
      setModeCreate();
      loadProductTypes(search.value.trim());
    } catch (err) {
      ctx.showAlert("Lỗi: " + err.message);
    }
  });

  let timer = null;
  search.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => loadProductTypes(search.value.trim()), 300);
  };
  document.getElementById("reload-product-types").onclick = () =>
    loadProductTypes(search.value.trim());

  setModeCreate();
  loadProductTypes();
}
