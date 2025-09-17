
package controller.admin.api;

import entity.ProductType;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;

import dao.ProductTypeDAO;

import java.io.*;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@WebServlet(urlPatterns = { "/api/admin/product-types", "/api/admin/product-types/*" })
public class ProductTypeAdminApi extends HttpServlet {

	private void setCors(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin == null || origin.isBlank())
			origin = "http://localhost:5500";
		if (!origin.startsWith("http://localhost:5500") && !origin.startsWith("http://127.0.0.1:5500")) {
			origin = "http://localhost:5500"; 
		}
		resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
		resp.setHeader("Vary", "Origin");
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json;charset=UTF-8");
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		setCors(req, resp);
		resp.setStatus(204);
	}

	private boolean requireAdmin(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession s = req.getSession(false);
		String role = (s == null) ? null : (String) s.getAttribute("role");
		if (role == null || !role.equalsIgnoreCase("admin")) {
			resp.setStatus(401);
			writeJson(resp, Map.of("error", "UNAUTHORIZED"));
			return false;
		}
		return true;
	}

	private static String readBody(HttpServletRequest req) throws IOException {
		req.setCharacterEncoding("UTF-8");
		StringBuilder sb = new StringBuilder();
		try (BufferedReader br = req.getReader()) {
			String line;
			while ((line = br.readLine()) != null)
				sb.append(line);
		}
		return sb.toString();
	}

	private static String jsonGetString(String body, String key) {
		if (body == null)
			return null;
		Pattern p = Pattern.compile("\"" + Pattern.quote(key) + "\"\\s*:\\s*\"(.*?)\"");
		Matcher m = p.matcher(body);
		if (!m.find())
			return null;
		String v = m.group(1);
		return unescapeJson(v).trim();
	}

	private static Integer jsonGetInt(String body, String key) {
		if (body == null)
			return null;
		Pattern p = Pattern.compile("\"" + Pattern.quote(key) + "\"\\s*:\\s*([0-9]+)");
		Matcher m = p.matcher(body);
		if (!m.find())
			return null;
		try {
			return Integer.parseInt(m.group(1));
		} catch (Exception e) {
			return null;
		}
	}

	private static String unescapeJson(String s) {
		return s.replace("\\\"", "\"").replace("\\\\", "\\");
	}

	private static String esc(String s) {
		if (s == null)
			return null;
		return s.replace("\\", "\\\\").replace("\"", "\\\"");
	}

	private static void writeJson(HttpServletResponse resp, Object obj) throws IOException {
		if (obj instanceof Map) {
			@SuppressWarnings("unchecked")
			Map<String, ?> map = (Map<String, ?>) obj;
			StringBuilder sb = new StringBuilder("{");
			boolean first = true;
			for (var e : map.entrySet()) {
				if (!first)
					sb.append(',');
				first = false;
				sb.append('"').append(esc(e.getKey())).append('"').append(':');
				Object v = e.getValue();
				if (v == null)
					sb.append("null");
				else if (v instanceof Number || v instanceof Boolean)
					sb.append(v.toString());
				else
					sb.append('"').append(esc(String.valueOf(v))).append('"');
			}
			sb.append('}');
			resp.getWriter().write(sb.toString());
		} else {
			resp.getWriter().write(String.valueOf(obj));
		}
	}

	private static String pathId(HttpServletRequest req) {
		String pi = req.getPathInfo(); // e.g. "/L001"
		if (pi == null || pi.length() <= 1)
			return null;
		return pi.substring(1);
	}

	private static String optTrim(String s) {
		return s == null ? null : s.trim();
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		setCors(req, resp);
		if (!requireAdmin(req, resp))
			return;

		String q = req.getParameter("q");
		List<ProductType> list = new ProductTypeDAO().selectAll();

		if (q != null && !q.isBlank()) {
			final String qq = q.toLowerCase(Locale.ROOT);
			list.removeIf(pt -> (pt.getTypeId() == null || !pt.getTypeId().toLowerCase(Locale.ROOT).contains(qq))
					&& (pt.getTypeName() == null || !pt.getTypeName().toLowerCase(Locale.ROOT).contains(qq))
					&& (pt.getCategoryCode() == null || !pt.getCategoryCode().toLowerCase(Locale.ROOT).contains(qq)));
		}

		StringBuilder sb = new StringBuilder("[");
		for (int i = 0; i < list.size(); i++) {
			ProductType p = list.get(i);
			if (i > 0)
				sb.append(',');
			sb.append('{').append("\"typeId\":\"").append(esc(p.getTypeId())).append("\",").append("\"typeName\":")
					.append(p.getTypeName() == null ? "null" : "\"" + esc(p.getTypeName()) + "\"").append(',')
					.append("\"categoryCode\":")
					.append(p.getCategoryCode() == null ? "null" : "\"" + esc(p.getCategoryCode()) + "\"").append(',')
					.append("\"sortOrder\":").append(p.getSortOrder()).append('}');
		}
		sb.append(']');
		resp.getWriter().write(sb.toString());
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		setCors(req, resp);
		if (!requireAdmin(req, resp))
			return;

		String ct = Optional.ofNullable(req.getContentType()).orElse("");
		String name = null, category = null;
		Integer sort = null;

		if (ct.toLowerCase().contains("application/json")) {
			String body = readBody(req);
			System.out.println("[ProductTypeAdminApi] POST ct=" + ct + " body=" + body);
			name = jsonGetString(body, "type_name");
			category = jsonGetString(body, "category_code");
			sort = jsonGetInt(body, "sort_order");
		} else { // form-urlencoded
			name = optTrim(req.getParameter("type_name"));
			category = optTrim(req.getParameter("category_code"));
			try {
				sort = Integer.parseInt(optTrim(req.getParameter("sort_order")));
			} catch (Exception ignore) {
				sort = 0;
			}
		}

		if (name == null || name.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Tên loại sản phẩm bắt buộc"));
			return;
		}
		if (category == null || category.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Mã danh mục bắt buộc"));
			return;
		}
		if (sort == null)
			sort = 0;

		try {
			ProductType p = new ProductType();
			p.setTypeName(name.trim());
			p.setCategoryCode(category.trim());
			p.setSortOrder(sort);

			int n = new ProductTypeDAO().insertAutoId(p); // DAO tự sinh L001
			if (n <= 0)
				throw new RuntimeException("No rows inserted");

			resp.setStatus(201);
			writeJson(resp, Map.of("success", true, "type_id", p.getTypeId()));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			writeJson(resp, Map.of("error", "DB: " + ex.getMessage()));
		}
	}

	@Override
	protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		setCors(req, resp);
		if (!requireAdmin(req, resp))
			return;

		String id = pathId(req);
		if (id == null || id.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Thiếu mã loại trong URL"));
			return;
		}

		String ct = Optional.ofNullable(req.getContentType()).orElse("");
		String name = null, category = null;
		Integer sort = null;

		if (ct.toLowerCase().contains("application/json")) {
			String body = readBody(req);
			System.out.println("[ProductTypeAdminApi] PUT  ct=" + ct + " body=" + body);
			name = jsonGetString(body, "type_name");
			category = jsonGetString(body, "category_code");
			sort = jsonGetInt(body, "sort_order");
		} else {
			name = optTrim(req.getParameter("type_name"));
			category = optTrim(req.getParameter("category_code"));
			try {
				sort = Integer.parseInt(optTrim(req.getParameter("sort_order")));
			} catch (Exception ignore) {
				sort = 0;
			}
		}

		if (name == null || name.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Tên loại sản phẩm bắt buộc"));
			return;
		}
		if (category == null || category.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Mã danh mục bắt buộc"));
			return;
		}
		if (sort == null)
			sort = 0;

		try {
			ProductType p = new ProductType();
			p.setTypeId(id);
			p.setTypeName(name.trim());
			p.setCategoryCode(category.trim());
			p.setSortOrder(sort);

			int n = new ProductTypeDAO().update(p);
			if (n <= 0) {
				resp.setStatus(404);
				writeJson(resp, Map.of("error", "Không tìm thấy loại: " + id));
				return;
			}
			writeJson(resp, Map.of("success", true));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			writeJson(resp, Map.of("error", "DB: " + ex.getMessage()));
		}
	}

	@Override
	protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		setCors(req, resp);
		if (!requireAdmin(req, resp))
			return;

		String id = pathId(req);
		if (id == null || id.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Thiếu mã loại trong URL"));
			return;
		}

		try {
			int n = new ProductTypeDAO().delete(new ProductType(id));
			if (n <= 0) {
				resp.setStatus(404);
				writeJson(resp, Map.of("error", "Không tìm thấy loại: " + id));
				return;
			}
			writeJson(resp, Map.of("success", true));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			writeJson(resp, Map.of("error", "DB: " + ex.getMessage()));
		}
	}
}
