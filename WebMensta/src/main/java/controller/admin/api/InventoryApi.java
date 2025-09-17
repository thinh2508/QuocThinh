package controller.admin.api;

import com.google.gson.Gson;
import dao.JDBCUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.sql.*;
import java.util.*;

@WebServlet("/api/admin/inventory")
public class InventoryApi extends HttpServlet {
	private static final Gson GSON = new Gson();

	private void writeJson(HttpServletResponse resp, Object body, int status) throws IOException {
		resp.setStatus(status);
		resp.setContentType("application/json; charset=UTF-8");
		try (Writer w = new OutputStreamWriter(resp.getOutputStream(), StandardCharsets.UTF_8)) {
			GSON.toJson(body, w);
		}
	}

	private boolean isAdmin(HttpServletRequest req) {
		HttpSession s = req.getSession(false);
		if (s == null)
			return false;
		Object role = s.getAttribute("role");
		return role != null && "admin".equalsIgnoreCase(String.valueOf(role));
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin != null)
			resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
		resp.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException, ServletException {
		req.setCharacterEncoding("UTF-8");

		if (!isAdmin(req)) {
			writeJson(resp, Map.of("success", false, "message", "FORBIDDEN"), 403);
			return;
		}

		String q = Optional.ofNullable(req.getParameter("q")).orElse("").trim();
		boolean low = "1".equals(req.getParameter("low")) || "true".equalsIgnoreCase(req.getParameter("low"));
		int threshold;
		try {
			threshold = Integer.parseInt(Optional.ofNullable(req.getParameter("threshold")).orElse("10"));
		} catch (Exception e) {
			threshold = 10;
		}
		threshold = Math.max(0, threshold);

		int page, pageSize;
		try {
			page = Integer.parseInt(Optional.ofNullable(req.getParameter("page")).orElse("1"));
		} catch (Exception e) {
			page = 1;
		}
		try {
			pageSize = Integer.parseInt(Optional.ofNullable(req.getParameter("pageSize")).orElse("20"));
		} catch (Exception e) {
			pageSize = 20;
		}
		page = Math.max(1, page);
		pageSize = Math.min(100, Math.max(5, pageSize));
		int offset = (page - 1) * pageSize;

		String sort = Optional.ofNullable(req.getParameter("sort")).orElse("stock_asc");
		String orderBy = "p.stock_quantity ASC";
		if ("stock_desc".equalsIgnoreCase(sort))
			orderBy = "p.stock_quantity DESC";

		StringBuilder where = new StringBuilder(" WHERE 1=1 ");
		List<Object> params = new ArrayList<>();

		where.append(" AND (p.is_deleted IS NULL OR p.is_deleted=0) ");

		if (!q.isEmpty()) {
			where.append(" AND (p.product_id LIKE ? OR p.product_name LIKE ? OR p.color LIKE ? OR p.size LIKE ?) ");
			String like = "%" + q + "%";
			params.add(like);
			params.add(like);
			params.add(like);
			params.add(like);
		}
		if (low) {
			where.append(" AND (p.stock_quantity <= ?) ");
			params.add(threshold);
		}

		String sqlCount = "SELECT COUNT(*) FROM products p " + where;
		String sql = "SELECT p.product_id, p.product_name, p.color, p.size, p.stock_quantity, p.category_code, p.is_deleted "
				+ "FROM products p " + where + " ORDER BY " + orderBy + " LIMIT ? OFFSET ?";

		try (Connection c = JDBCUtil.getConnection()) {
			int total = 0;
			try (PreparedStatement ps = c.prepareStatement(sqlCount)) {
				for (int i = 0; i < params.size(); i++)
					ps.setObject(i + 1, params.get(i));
				try (ResultSet rs = ps.executeQuery()) {
					if (rs.next())
						total = rs.getInt(1);
				}
			}

			List<Map<String, Object>> items = new ArrayList<>();
			try (PreparedStatement ps = c.prepareStatement(sql)) {
				int i = 1;
				for (Object param : params)
					ps.setObject(i++, param);
				ps.setInt(i++, pageSize);
				ps.setInt(i, offset);

				try (ResultSet rs = ps.executeQuery()) {
					while (rs.next()) {
						Map<String, Object> row = new LinkedHashMap<>();
						row.put("product_id", rs.getString("product_id"));
						row.put("product_name", rs.getString("product_name"));
						row.put("color", rs.getString("color"));
						row.put("size", rs.getString("size"));
						row.put("stock_quantity", rs.getInt("stock_quantity"));
						row.put("category_code", rs.getString("category_code"));
						row.put("is_deleted", rs.getInt("is_deleted"));
						items.add(row);
					}
				}
			}

			Map<String, Object> out = new LinkedHashMap<>();
			out.put("success", true);
			out.put("total", total);
			out.put("page", page);
			out.put("pageSize", pageSize);
			out.put("items", items);
			writeJson(resp, out, 200);

		} catch (Exception e) {
			e.printStackTrace();
			writeJson(resp, Map.of("success", false, "message", "SERVER"), 500);
		}
	}
}
