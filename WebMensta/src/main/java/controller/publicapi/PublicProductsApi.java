
package controller.publicapi;

import dao.JDBCUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.*;
import java.util.*;

@WebServlet(urlPatterns = { "/api/public/products", "/api/public/products/*" })
public class PublicProductsApi extends HttpServlet {

	private void cors(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin == null || origin.isBlank())
			origin = "http://localhost:5500";
		resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Vary", "Origin");
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Cache-Control, Authorization");
		resp.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json;charset=UTF-8");
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		cors(req, resp);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		cors(req, resp);
		req.setCharacterEncoding("UTF-8");

		String id = trimOrNull(req.getParameter("id"));

		if (id == null) {
			String path = req.getPathInfo();
			if (path != null && path.length() > 1)
				id = path.substring(1);
		}

		if (id != null) {
			getProductDetail(req, resp, id);
			return;
		}

		loadProductList(req, resp);
	}

	private void loadProductList(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		final String flag = Optional.ofNullable(req.getParameter("flag")).map(String::trim).map(String::toLowerCase)
				.orElse("");
		final String cat = trimOrNull(req.getParameter("cat"));
		final String type = trimOrNull(req.getParameter("type"));

		int limit = 8;
		try {
			String s = req.getParameter("limit");
			if (s != null)
				limit = Math.max(1, Math.min(64, Integer.parseInt(s)));
		} catch (Exception ignore) {
		}

		final String flagWhere = switch (flag) {
		case "hot" -> "(COALESCE(p.is_hot,0)=1)";
		case "new" -> "(COALESCE(p.is_new,0)=1)";
		default -> "(COALESCE(p.is_hot,0)=0 AND COALESCE(p.is_new,0)=0)";
		};

		StringBuilder sb = new StringBuilder();
		sb.append("""
				SELECT p.product_id, p.product_name, p.price, p.category_code, p.type_id,
				       p.image AS main_image
				FROM products p
				WHERE (p.is_deleted=0 OR p.is_deleted IS NULL) AND """).append(flagWhere);

		if (cat != null)
			sb.append(" AND p.category_code=? ");
		if (type != null)
			sb.append(" AND p.type_id=? ");
		sb.append(" ORDER BY p.id DESC LIMIT ?");

		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sb.toString())) {

			int idx = 1;
			if (cat != null)
				st.setString(idx++, cat);
			if (type != null)
				st.setString(idx++, type);
			st.setInt(idx, limit);

			try (ResultSet rs = st.executeQuery()) {
				StringBuilder out = new StringBuilder("[");
				boolean first = true;
				while (rs.next()) {
					if (!first)
						out.append(",");
					first = false;

					String productId = nv(rs.getString("product_id"));
					String productName = nv(rs.getString("product_name"));
					int price = rs.getInt("price");
					String categoryCode = nv(rs.getString("category_code"));
					String typeId = nv(rs.getString("type_id"));
					String imageUrl = toAbsoluteImageUrl(req, nv(rs.getString("main_image")));

					out.append("{").append("\"productId\":").append(js(productId)).append(",")
							.append("\"productName\":").append(js(productName)).append(",").append("\"price\":")
							.append(price).append(",").append("\"categoryCode\":").append(js(categoryCode)).append(",")
							.append("\"type_id\":").append(js(typeId)).append(",").append("\"imageUrl\":")
							.append(js(imageUrl)).append("}");
				}
				out.append("]");
				resp.getWriter().write(out.toString());
			}
		} catch (Exception e) {
			e.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write("{\"error\":\"SERVER_ERROR\",\"message\":" + js(e.getMessage()) + "}");
		}
	}

	private void getProductDetail(HttpServletRequest req, HttpServletResponse resp, String id) throws IOException {
		try (Connection con = JDBCUtil.getConnection()) {
			String sqlProd = """
					  SELECT p.product_id, p.product_name, p.price, p.description,
					         p.category_code, p.type_id, p.color,
					         p.image AS main_image,
					         COALESCE(p.product_group,p.product_id) AS g
					  FROM products p
					  WHERE p.product_id=? AND (p.is_deleted=0 OR p.is_deleted IS NULL)
					  LIMIT 1
					""";

			String productId = "", productName = "", typeId = "", desc = "", mainImg = "", group = "", colorStr = "";
			int price = 0;

			try (PreparedStatement st = con.prepareStatement(sqlProd)) {
				st.setString(1, id);
				try (ResultSet rs = st.executeQuery()) {
					if (!rs.next()) {
						resp.setStatus(404);
						resp.getWriter().write("{\"error\":\"NOT_FOUND\"}");
						return;
					}
					productId = rs.getString("product_id");
					productName = rs.getString("product_name");
					price = rs.getInt("price");
					desc = rs.getString("description");
					typeId = rs.getString("type_id");
					colorStr = rs.getString("color");
					mainImg = rs.getString("main_image");
					group = rs.getString("g");
				}
			}

			String sqlSku = "SELECT size, product_id, stock_quantity FROM products "
					+ "WHERE product_group=? AND (is_deleted=0 OR is_deleted IS NULL)";
			Map<String, String> skuBySize = new LinkedHashMap<>();
			Map<String, Integer> stockMap = new LinkedHashMap<>();
			try (PreparedStatement st = con.prepareStatement(sqlSku)) {
				st.setString(1, group);
				try (ResultSet rs = st.executeQuery()) {
					while (rs.next()) {
						String sz = rs.getString("size");
						String pid2 = rs.getString("product_id");
						int qty = rs.getInt("stock_quantity");
						if (sz != null && !sz.isBlank()) {
							skuBySize.put(sz, pid2);
							stockMap.put(sz, qty);
						}
					}
				}
			}

			String imageAbs = toAbsoluteImageUrl(req, mainImg);
			StringBuilder out = new StringBuilder("{");
			out.append("\"productId\":").append(js(productId)).append(",").append("\"productName\":")
					.append(js(productName)).append(",").append("\"price\":").append(price).append(",")
					.append("\"description\":").append(js(desc)).append(",").append("\"type_id\":").append(js(typeId))
					.append(",").append("\"color\":").append(arrayJs(colorStr)).append(",").append("\"stock\":")
					.append(mapJs(stockMap)).append(",").append("\"skuMap\":").append(mapStrJs(skuBySize)).append(",") // <---
																														// THÊM
																														// DÒNG
																														// NÀY
					.append("\"imageUrl\":").append(js(imageAbs)).append(",").append("\"images\":[")
					.append(js(imageAbs)).append("]").append("}");
			resp.getWriter().write(out.toString());

		} catch (Exception e) {
			e.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write("{\"error\":\"SERVER_ERROR\",\"message\":" + js(e.getMessage()) + "}");
		}
	}

	private static String nv(String s) {
		return s == null ? "" : s;
	}

	private static String esc(String s) {
		return s.replace("\\", "\\\\").replace("\"", "\\\"");
	}

	private static String js(String s) {
		return s == null ? "null" : "\"" + esc(s) + "\"";
	}

	private static String arrayJs(String s) {
		if (s == null || s.isBlank())
			return "[]";
		String[] arr = s.split(",");
		StringBuilder sb = new StringBuilder("[");
		boolean first = true;
		for (String x : arr) {
			if (!first)
				sb.append(",");
			first = false;
			sb.append(js(x.trim()));
		}
		sb.append("]");
		return sb.toString();
	}

	private static String mapJs(Map<String, Integer> map) {
		if (map == null || map.isEmpty())
			return "{}";
		StringBuilder sb = new StringBuilder("{");
		boolean first = true;
		for (Map.Entry<String, Integer> e : map.entrySet()) {
			if (!first)
				sb.append(",");
			first = false;
			sb.append(js(e.getKey())).append(":").append(e.getValue());
		}
		sb.append("}");
		return sb.toString();
	}

	private static String mapStrJs(Map<String, String> map) {
		if (map == null || map.isEmpty())
			return "{}";
		StringBuilder sb = new StringBuilder("{");
		boolean first = true;
		for (Map.Entry<String, String> e : map.entrySet()) {
			if (!first)
				sb.append(",");
			first = false;
			sb.append(js(e.getKey())).append(":").append(js(e.getValue()));
		}
		sb.append("}");
		return sb.toString();
	}

	private static String toAbsoluteImageUrl(HttpServletRequest req, String file) {
		String f = (file == null ? "" : file.trim());
		String base = req.getScheme() + "://" + req.getServerName()
				+ ((req.getServerPort() != 80 && req.getServerPort() != 443) ? (":" + req.getServerPort()) : "")
				+ req.getContextPath();

		if (f.isEmpty()) {
			return base + "/assets/img/no-image.png";
		}

		if (f.startsWith("http://") || f.startsWith("https://")) {
			return f;
		}

		if (f.contains("/")) {
			return base + (f.startsWith("/") ? f : ("/" + f));
		}

		return base + "/assets/img/products/" + f;
	}

	private static String trimOrNull(String s) {
		if (s == null)
			return null;
		String t = s.trim();
		return t.isEmpty() ? null : t;
	}
}
