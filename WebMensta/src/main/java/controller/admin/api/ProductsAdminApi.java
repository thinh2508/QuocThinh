package controller.admin.api;

import controller.util.JsonUtil;
import dao.ProductDAO;
import dao.JDBCUtil;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import javax.servlet.ServletException;
import javax.servlet.http.Part;

import java.io.*;
import java.lang.reflect.Type;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.*;
import java.util.*;
import util.UploadUtil;

@WebServlet(urlPatterns = { "/api/admin/products", "/api/products", "/api/products/*" })
@MultipartConfig
public class ProductsAdminApi extends HttpServlet {
	private final ProductDAO dao = new ProductDAO();
	private final Gson gson = new Gson();

	private boolean authed(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession s = req.getSession(false);
		if (s == null || !"admin".equals(String.valueOf(s.getAttribute("role")))) {
			resp.setStatus(401);
			JsonUtil.write(resp, Map.of("ok", false, "error", "UNAUTH"));
			return false;
		}
		return true;
	}

	private String p(HttpServletRequest req, String... keys) {
		for (String k : keys) {
			String v = req.getParameter(k);
			if (v != null)
				return v;
			Object a = req.getAttribute(k);
			if (a != null)
				return String.valueOf(a);
		}
		return null;
	}

	private String pSafe(HttpServletRequest req, String... keys) {
		String v = p(req, keys);
		if (v != null)
			return v;

		try {
			Collection<Part> parts = req.getParts();
			if (parts == null)
				return null;
			for (String k : keys) {
				for (Part part : parts) {
					if (!part.getName().equals(k))
						continue;
					if (part.getContentType() != null)
						continue; // skip file
					try (InputStream in = part.getInputStream()) {
						return new String(in.readAllBytes(), StandardCharsets.UTF_8).trim();
					}
				}
			}
		} catch (Exception ignore) {
		}
		return null;
	}

	private boolean isJson(HttpServletRequest req) {
		String ct = req.getContentType();
		return ct != null && ct.toLowerCase().contains("application/json");
	}

	private static String nz(String s) {
		return s == null ? "" : s.trim();
	}

	private static int toIntFlexible(String s) {
		try {
			if (s == null || s.isBlank())
				return 0;
			s = s.trim();
			if (s.matches("^[+-]?\\d+$"))
				return Integer.parseInt(s);
			return (int) Math.round(Double.parseDouble(s));
		} catch (Exception e) {
			return 0;
		}
	}

	private static BigDecimal toBigDecimalFlexible(Object o) {
		if (o == null)
			return BigDecimal.ZERO;
		if (o instanceof Number)
			return BigDecimal.valueOf(((Number) o).doubleValue());
		String s = String.valueOf(o).trim();
		if (s.isEmpty())
			return BigDecimal.ZERO;
		return new BigDecimal(s);
	}

	private static String shortSize(String size) {
		if (size == null || size.isBlank())
			return "";
		String s = size.trim();
		if (s.equalsIgnoreCase("Freesize"))
			return "F";
		if (s.matches("[A-Za-z]+"))
			return (s.length() > 2 ? s.substring(0, 2) : s).toUpperCase();
		if (s.matches("\\d+"))
			return s.length() > 2 ? s.substring(s.length() - 2) : s;
		return (s.length() > 2 ? s.substring(0, 2) : s).toUpperCase();
	}

	private static String buildPid(String group, int idx, String size) {
		String base = nz(group);
		if (base.length() > 7)
			base = base.substring(0, 7);
		String id = base + (idx % 10) + shortSize(size);
		return id.length() > 10 ? id.substring(0, 10) : id;
	}

	private static String clampGroup(String g) {
		g = nz(g);
		return g.length() <= 7 ? g : g.substring(0, 7);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		final String servletPath = req.getServletPath();

		if ("/api/products".equals(servletPath)
				|| "/api/products".equals(req.getRequestURI().substring(req.getContextPath().length()))) {
			if (req.getPathInfo() != null && req.getPathInfo().length() > 1) {
				handlePublicDetail(req, resp);
				return;
			}
			String flag = Optional.ofNullable(req.getParameter("flag")).orElse("");
			String cat = Optional.ofNullable(req.getParameter("cat")).orElse("");
			int limit = toIntFlexible(req.getParameter("limit"));
			var data = dao.listPublic(flag, cat, limit <= 0 ? 50 : limit);
			JsonUtil.write(resp, Map.of("ok", true, "data", data));
			return;
		}

		if ("/api/products".equals(servletPath) || "/api/products".equals(req.getServletPath())) {
			handlePublicDetail(req, resp);
			return;
		}

		if (!authed(req, resp))
			return;
		var data = dao.list(req.getParameter("filter_madm"), req.getParameter("filter_maloai"),
				req.getParameter("filter_flag"), Optional.ofNullable(req.getParameter("filter_deleted")).orElse("0"));
		JsonUtil.write(resp, Map.of("ok", true, "data", data));
	}

	private void handlePublicDetail(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		String path = nz(req.getPathInfo());
		if (path.startsWith("/"))
			path = path.substring(1);
		if (path.isEmpty()) {
			resp.setStatus(404);
			JsonUtil.write(resp, Map.of("ok", false, "error", "not_found"));
			return;
		}

		String group = null;
		Map<String, Object> main = null;
		List<Map<String, Object>> variants = new ArrayList<>();

		try (Connection c = JDBCUtil.getConnection()) {
			try (PreparedStatement ps = c
					.prepareStatement("SELECT product_group FROM products WHERE product_id=? LIMIT 1")) {
				ps.setString(1, path);
				try (ResultSet rs = ps.executeQuery()) {
					if (rs.next())
						group = rs.getString(1);
				}
			}
			if (group == null || group.isBlank())
				group = path;

			try (PreparedStatement ps = c.prepareStatement("""
					    SELECT p.*, c.category_name, t.type_name
					    FROM products p
					    LEFT JOIN categories c ON p.category_code=c.category_code
					    LEFT JOIN product_types t ON p.type_id=t.type_id
					    WHERE p.product_group=? AND p.is_deleted=0
					    ORDER BY p.is_main DESC, p.id ASC
					""")) {
				ps.setString(1, group);
				try (ResultSet rs = ps.executeQuery()) {
					variants = dao.read(rs);
				}
			}
			if (variants.isEmpty()) {
				resp.setStatus(404);
				JsonUtil.write(resp, Map.of("ok", false, "error", "not_found"));
				return;
			}
			main = variants.get(0);
			JsonUtil.write(resp, Map.of("ok", true, "group", group, "product", main, "variants", variants));
		} catch (SQLException e) {
			resp.setStatus(500);
			JsonUtil.write(resp, Map.of("ok", false, "error", "server", "detail", e.getMessage()));
		}
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		req.setCharacterEncoding("UTF-8");
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json;charset=UTF-8");

		if (isJson(req)) {
			try {
				Type t = new TypeToken<Map<String, Object>>() {
				}.getType();
				Map<String, Object> body = gson.fromJson(req.getReader(), t);
				if (body != null)
					body.forEach((k, v) -> req.setAttribute(k, v == null ? null : String.valueOf(v)));
			} catch (Exception ignore) {
			}
		}

		String action = Optional.ofNullable(p(req, "action")).orElse("add");
		switch (action) {
		case "add" -> {
			if (authed(req, resp))
				add(req, resp);
		}
		case "delete" -> {
			if (authed(req, resp))
				del(req, resp);
		}
		case "restore" -> {
			if (authed(req, resp))
				restore(req, resp);
		}
		case "edit", "update_group" -> {
			if (authed(req, resp))
				updateGroup(req, resp);
		}
		default -> {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", "bad_action"));
		}
		}
	}

	private void add(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		try {
			final String name = nz(pSafe(req, "name", "product_name"));
			final String categoryCode = nz(pSafe(req, "madm", "category_code"));
			if (name.isEmpty() || categoryCode.isEmpty()) {
				resp.setStatus(400);
				JsonUtil.write(resp, Map.of("ok", false, "error", "Thiếu tên/danh mục"));
				return;
			}
			final String typeId = nz(pSafe(req, "MALOAI", "type_id"));
			final String desc = nz(pSafe(req, "desc", "description"));
			final String flag = nz(pSafe(req, "flag"));

			int hot = "hot".equalsIgnoreCase(flag) ? 1 : 0;
			int news = "new".equalsIgnoreCase(flag) ? 1 : 0;
			if (hot == 1)
				news = 0;

			String color = nz(pSafe(req, "color", "colors[]"));
			if (color.isEmpty()) {
				resp.setStatus(400);
				JsonUtil.write(resp, Map.of("ok", false, "error", "Thiếu màu (color)"));
				return;
			}

			Part imagePart = null;
			for (Part prt : req.getParts()) {
				if (("images[]".equals(prt.getName()) || "image".equals(prt.getName())) && prt.getSize() > 0) {
					imagePart = prt;
					break;
				}
			}
			if (imagePart == null || imagePart.getSize() <= 0) {
				resp.setStatus(400);
				JsonUtil.write(resp, Map.of("ok", false, "error", "Thiếu ảnh chính"));
				return;
			}
			String file;
			try {
				file = UploadUtil.saveImage(req, imagePart);
			} catch (Exception ex) {
				file = "";
			}

			String priceStr = nz(pSafe(req, "price", "prices[]"));
			String qtyStr = nz(pSafe(req, "qty", "qtys[]"));
			BigDecimal priceBD = toBigDecimalFlexible(priceStr);
			int qtyInt = toIntFlexible(qtyStr);

			String[] sizes = dao.sizesByCategoryName(categoryCode);
			if (sizes == null || sizes.length == 0)
				sizes = new String[] { "S", "M", "L", "XL" };

			final String group = clampGroup(dao.nextGroup());
			boolean mainSet = false;
			int colorIndex = 0;

			for (String sz : sizes) {
				boolean isMain = !mainSet;
				insertVariant(group, name, color, colorIndex, sz, priceBD, qtyInt, desc, file, categoryCode, typeId,
						hot, news, 0, isMain);
				if (isMain)
					mainSet = true;
			}

			JsonUtil.write(resp, Map.of("ok", true, "group", group));
		} catch (IllegalArgumentException iae) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", iae.getMessage()));
		} catch (ServletException se) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", "multipart_error", "detail", se.getMessage()));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			JsonUtil.write(resp, Map.of("ok", false, "error", "server", "detail",
					ex.getClass().getSimpleName() + ": " + String.valueOf(ex.getMessage())));
		}
	}

	private void insertVariant(String group, String name, String color, int colorIndex, String size, BigDecimal priceBD,
			int qtyInt, String desc, String file, String categoryCode, String typeId, int hot, int news, int sale,
			boolean isMain) {
		String pid = buildPid(group, colorIndex, size);
		Map<String, Object> rec = new LinkedHashMap<>();
		rec.put("product_id", pid);
		rec.put("product_name", name);
		rec.put("color", color);
		rec.put("size", size);
		rec.put("price", priceBD);
		rec.put("description", desc);
		rec.put("image", file);
		rec.put("category_code", categoryCode);
		rec.put("type_id", (typeId == null || typeId.isBlank()) ? null : typeId);
		rec.put("is_hot", hot);
		rec.put("is_new", news);
		rec.put("is_outsale", sale);
		rec.put("stock_quantity", qtyInt);
		rec.put("product_group", group);
		rec.put("is_main", isMain ? 1 : 0);
		dao.insertVariant(rec);
	}

	private void del(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		String[] ids = Optional.ofNullable(req.getParameterValues("selected_products[]")).orElse(new String[0]);
		if (ids.length == 0) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", "no_selection"));
			return;
		}
		int n = dao.softDelete(Arrays.asList(ids));
		JsonUtil.write(resp, Map.of("ok", true, "deleted", n));
	}

	private void restore(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		String masp = nz(p(req, "masp"));
		List<String> list = Arrays.stream(masp.split(",")).map(String::trim).filter(s -> !s.isEmpty())
				.map(String::toUpperCase).toList();
		if (list.isEmpty()) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", "no_code"));
			return;
		}

		String in = String.join(",", Collections.nCopies(list.size(), "?"));
		List<String> can = new ArrayList<>(), oos = new ArrayList<>();
		try (Connection c = JDBCUtil.getConnection();
				PreparedStatement ps = c
						.prepareStatement("SELECT product_id, stock_quantity FROM products WHERE product_id IN (" + in
								+ ") AND is_deleted=1")) {
			for (int i = 0; i < list.size(); i++)
				ps.setString(i + 1, list.get(i));
			try (ResultSet rs = ps.executeQuery()) {
				while (rs.next())
					(rs.getInt("stock_quantity") > 0 ? can : oos).add(rs.getString("product_id"));
			}
		} catch (Exception e) {
			resp.setStatus(500);
			JsonUtil.write(resp, Map.of("ok", false, "error", "server", "detail", e.getMessage()));
			return;
		}
		int restored = can.isEmpty() ? 0 : dao.restore(can);
		JsonUtil.write(resp, Map.of("ok", true, "restored", restored, "out_of_stock", oos.size()));
	}

	private void updateGroup(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		String group = nz(pSafe(req, "product_group"));
		if (group.isEmpty()) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", "missing_group"));
			return;
		}

		Map<String, Object> chg = new LinkedHashMap<>();
		chg.put("product_group", group);
		putIfNonBlank(chg, "product_name", pSafe(req, "product_name", "name"));
		putIfNonBlank(chg, "description", pSafe(req, "description", "desc"));
		putIfNonBlank(chg, "category_code", pSafe(req, "category_code", "madm"));
		putIfNonBlank(chg, "type_id", pSafe(req, "type_id", "MALOAI"));

		int isHot = "1".equals(nz(pSafe(req, "is_hot"))) || "true".equalsIgnoreCase(nz(pSafe(req, "is_hot"))) ? 1 : 0;
		int isNew = "1".equals(nz(pSafe(req, "is_new"))) || "true".equalsIgnoreCase(nz(pSafe(req, "is_new"))) ? 1 : 0;
		if (isHot == 1)
			isNew = 0;
		chg.put("is_hot", isHot);
		chg.put("is_new", isNew);

		int n = dao.updateGroup(chg);
		JsonUtil.write(resp, Map.of("ok", true, "updated", n));
	}

	private void putIfNonBlank(Map<String, Object> m, String key, String v) {
		if (v != null && !v.isBlank())
			m.put(key, v.trim());
	}
}
