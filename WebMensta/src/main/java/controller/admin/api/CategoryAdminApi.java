package controller.admin.api;

import dao.CategoryDAO;
import entity.Category;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@WebServlet(urlPatterns = { "/api/admin/categories", "/api/admin/categories/*" })
public class CategoryAdminApi extends HttpServlet {

	private void setCors(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin == null || origin.isBlank())
			origin = "http://localhost:5500";
		if (!origin.equals("http://localhost:5500") && !origin.equals("http://127.0.0.1:5500")) {
			origin = "http://localhost:5500";
		}

		String reqHeaders = req.getHeader("Access-Control-Request-Headers");
		if (reqHeaders == null || reqHeaders.isBlank())
			reqHeaders = "Content-Type";

		resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Vary", "Origin");
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
		resp.setHeader("Access-Control-Allow-Headers", reqHeaders);
		resp.setHeader("Access-Control-Max-Age", "86400");
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json;charset=UTF-8");
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		setCors(req, resp);
		resp.setStatus(204);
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

	private static String pathCode(HttpServletRequest req) {
		String pi = req.getPathInfo(); // e.g. "/CAT0001"
		if (pi == null || pi.length() <= 1)
			return null;
		return pi.substring(1);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		setCors(req, resp);
		if (!requireAdmin(req, resp))
			return;

		String q = req.getParameter("q");
		List<Category> list = new CategoryDAO().selectAll();

		if (q != null && !q.isBlank()) {
			final String qq = q.toLowerCase(Locale.ROOT);
			list.removeIf(c -> (c.getCategoryCode() == null
					|| !c.getCategoryCode().toLowerCase(Locale.ROOT).contains(qq))
					&& (c.getCategoryName() == null || !c.getCategoryName().toLowerCase(Locale.ROOT).contains(qq)));
		}

		StringBuilder sb = new StringBuilder("[");
		for (int i = 0; i < list.size(); i++) {
			Category c = list.get(i);
			if (i > 0)
				sb.append(',');
			sb.append('{').append("\"categoryCode\":\"").append(esc(c.getCategoryCode())).append("\",")
					.append("\"categoryName\":")
					.append(c.getCategoryName() == null ? "null" : "\"" + esc(c.getCategoryName()) + "\"").append(',')
					.append("\"description\":")
					.append(c.getDescription() == null ? "null" : "\"" + esc(c.getDescription()) + "\"").append('}');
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
		String name = null, desc = null;

		if (ct.toLowerCase().contains("application/json")) {
			String body = readBody(req);
			System.out.println("[CategoryAdminApi] POST ct=" + ct + " body=" + body);
			name = jsonGetString(body, "category_name");
			desc = jsonGetString(body, "description");
		} else {
			name = optTrim(req.getParameter("category_name"));
			desc = optTrim(req.getParameter("description"));
		}

		if (name == null || name.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Tên danh mục bắt buộc"));
			return;
		}

		try {
			Category c = new Category();
			c.setCategoryName(name.trim());
			c.setDescription(desc == null ? null : desc.trim());

			int n = new CategoryDAO().insertAutoCode(c); // DAO tự sinh code
			if (n <= 0)
				throw new RuntimeException("No rows inserted");

			resp.setStatus(201);
			writeJson(resp, Map.of("success", true, "category_code", c.getCategoryCode()));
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

		String code = pathCode(req);
		if (code == null || code.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Thiếu mã danh mục trong URL"));
			return;
		}

		String ct = Optional.ofNullable(req.getContentType()).orElse("");
		String name = null, desc = null;

		if (ct.toLowerCase().contains("application/json")) {
			String body = readBody(req);
			System.out.println("[CategoryAdminApi] PUT  ct=" + ct + " body=" + body);
			name = jsonGetString(body, "category_name");
			desc = jsonGetString(body, "description");
		} else {
			name = optTrim(req.getParameter("category_name"));
			desc = optTrim(req.getParameter("description"));
		}

		if (name == null || name.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Tên danh mục bắt buộc"));
			return;
		}

		try {
			Category c = new Category();
			c.setCategoryCode(code);
			c.setCategoryName(name.trim());
			c.setDescription(desc == null ? null : desc.trim());

			int n = new CategoryDAO().update(c);
			if (n <= 0) {
				resp.setStatus(404);
				writeJson(resp, Map.of("error", "Không tìm thấy danh mục: " + code));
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

		String code = pathCode(req);
		if (code == null || code.isBlank()) {
			resp.setStatus(400);
			writeJson(resp, Map.of("error", "Thiếu mã danh mục trong URL"));
			return;
		}

		try {
			int n = new CategoryDAO().delete(new Category(code));
			if (n <= 0) {
				resp.setStatus(404);
				writeJson(resp, Map.of("error", "Không tìm thấy danh mục: " + code));
				return;
			}
			writeJson(resp, Map.of("success", true));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			writeJson(resp, Map.of("error", "DB: " + ex.getMessage()));
		}
	}

	private static String optTrim(String s) {
		return s == null ? null : s.trim();
	}

	private boolean requireAdmin(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession s = req.getSession(false);
		String role = (s == null) ? null : (String) s.getAttribute("role");
		System.out.println("[CategoryAdminApi] role=" + role + ", sid=" + (s == null ? null : s.getId()));
		if (role == null || !role.equalsIgnoreCase("admin")) {
			resp.setStatus(401);
			writeJson(resp, Map.of("error", "UNAUTHORIZED"));
			return false;
		}
		return true;
	}

}
