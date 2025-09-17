// /public/assets/js/ui/inject.js
// KHÔNG thêm bất cứ biến/const/function include thứ 2 nào trong file này

export async function include(target, url) {
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!el) throw new Error(`include(): không tìm thấy selector ${target}`);

  const res = await fetch(url, { credentials: "omit" });
  if (!res.ok)
    throw new Error(
      `include(): fetch ${url} => ${res.status} ${res.statusText}`
    );

  const html = await res.text();
  el.innerHTML = html;

  // Kích hoạt lại các <script> bên trong phần HTML được chèn (nếu có)
  el.querySelectorAll("script").forEach((old) => {
    const s = document.createElement("script");
    if (old.src) s.src = old.src;
    if (old.type) s.type = old.type;
    s.textContent = old.textContent;
    document.head.appendChild(s);
    s.remove();
  });
}

// Default export để ai import default cũng dùng được
export { include as default };
