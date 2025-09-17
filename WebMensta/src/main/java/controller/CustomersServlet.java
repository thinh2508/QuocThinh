package controller;

import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import dao.JDBCUtil;
import org.mindrot.jbcrypt.BCrypt;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.sql.*;
import java.time.LocalDate;
import java.util.Locale;

@WebServlet("/api/customers/*")
public class CustomersServlet extends HttpServlet {

	private static void json(HttpServletResponse resp, int code, String s) throws IOException {
		resp.setStatus(code);
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
		resp.getWriter().write(s);
	}

	private static String nvl(String s) {
		return s == null ? "" : s;
	}

	private static String ss(HttpSession ss, String k) {
		return ss == null ? null : nvl((String) ss.getAttribute(k));
	}

	private static String escapeJson(String s) {
		if (s == null)
			return "";
		return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\r", "\\r").replace("\n", "\\n");
	}

	private static JsonObject readJson(HttpServletRequest req) {
		try (BufferedReader br = new BufferedReader(
				new InputStreamReader(req.getInputStream(), StandardCharsets.UTF_8))) {
			StringBuilder sb = new StringBuilder();
			String line;
			while ((line = br.readLine()) != null)
				sb.append(line);
			if (sb.length() == 0)
				return null;
			return JsonParser.parseString(sb.toString()).getAsJsonObject();
		} catch (Exception e) {
			return null;
		}
	}

	private static String jstr(JsonObject j, String key) {
		if (j == null || !j.has(key) || j.get(key).isJsonNull())
			return "";
		return nvl(j.get(key).getAsString());
	}

	private static String param(JsonObject j, HttpServletRequest req, String key) {
		String v = req.getParameter(key);
		return v != null ? v : jstr(j, key);
	}

	private static Date toSqlDate(String s) {
		try {
			if (s == null || s.trim().isEmpty())
				return null;
			LocalDate ld = s.matches("^\\d{4}-\\d{2}-\\d{2}$") ? LocalDate.parse(s) : LocalDate.parse(s.trim());
			return Date.valueOf(ld);
		} catch (Exception e) {
			return null;
		}
	}

	private static String normGender(String g) {
		if (g == null)
			return "";
		String s = g.trim().toLowerCase(Locale.ROOT);
		if (s.equals("nam") || s.equals("male") || s.equals("m") || s.equals("1"))
			return "Nam";
		if (s.equals("nữ") || s.equals("nu") || s.equals("female") || s.equals("f") || s.equals("0"))
			return "Nữ";
		return g;
	}

	private static String resolveCustomerId(HttpSession session, Connection con) {
		String cid = session == null ? null : (String) session.getAttribute("customerId");
		if (cid != null && !cid.isBlank())
			return cid;

		String username = session == null ? null : (String) session.getAttribute("username");
		if (username == null || username.isBlank())
			return null;

		String q1 = "SELECT customer_id FROM accounts WHERE username=? AND customer_id IS NOT NULL LIMIT 1";
		try (PreparedStatement st = con.prepareStatement(q1)) {
			st.setString(1, username);
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next())
					return rs.getString(1);
			}
		} catch (Exception ignore) {
		}

		String q2 = "SELECT c.customer_id FROM customers c JOIN accounts a ON a.customer_id=c.customer_id WHERE a.username=? LIMIT 1";
		try (PreparedStatement st = con.prepareStatement(q2)) {
			st.setString(1, username);
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next())
					return rs.getString(1);
			}
		} catch (Exception ignore) {
		}

		return null;
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {

	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		req.setCharacterEncoding("UTF-8");
		String path = req.getPathInfo();
		System.out.println("[CustomersServlet][GET] path=" + path);

		try (Connection con = JDBCUtil.getConnection()) {
			String customerId;
			if (path == null || "/".equals(path) || "/me".equalsIgnoreCase(path)) {
				customerId = resolveCustomerId(req.getSession(false), con);
			} else {
				customerId = path.startsWith("/") ? path.substring(1) : path;
			}
			if (customerId == null || customerId.isBlank()) {
				json(resp, 401, "{\"success\":false,\"message\":\"Chưa đăng nhập\"}");
				return;
			}

			String sql = "SELECT customer_id, customer_name, gender, birth_date, address, phone_number, email FROM customers WHERE customer_id=?";
			try (PreparedStatement st = con.prepareStatement(sql)) {
				st.setString(1, customerId);
				try (ResultSet rs = st.executeQuery()) {
					if (!rs.next()) {
						json(resp, 404, "{\"success\":false,\"message\":\"Không tìm thấy khách hàng\"}");
						return;
					}
					JsonObject cus = new JsonObject();
					cus.addProperty("customerId", rs.getString("customer_id"));
					cus.addProperty("customer_name", nvl(rs.getString("customer_name")));
					cus.addProperty("gender", nvl(rs.getString("gender")));
					cus.addProperty("birth_date", rs.getString("birth_date"));
					cus.addProperty("address", nvl(rs.getString("address")));
					cus.addProperty("phone_number", nvl(rs.getString("phone_number")));
					cus.addProperty("email", nvl(rs.getString("email")));

					JsonObject out = new JsonObject();
					out.addProperty("success", true);
					out.add("customer", cus);
					json(resp, 200, out.toString());
				}
			}
		} catch (Exception e) {
			e.printStackTrace();
			json(resp, 500, "{\"success\":false,\"message\":\"" + escapeJson(e.getMessage()) + "\"}");
		}
	}

	@Override
	protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		routeWrite(req, resp);
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		routeWrite(req, resp);
	}

	private void routeWrite(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		final String path = nvl(req.getPathInfo());
		System.out.println("[CustomersServlet][" + req.getMethod() + "] path=" + path);
		if (path.endsWith("/password")) {
			changeMyPassword(req, resp);
			return;
		}
		if (path.equalsIgnoreCase("/me") || path.isBlank() || "/".equals(path)) {
			updateProfileFor(req, resp, true);
			return;
		}
		updateProfileFor(req, resp, false);
	}

	private void updateProfileFor(HttpServletRequest req, HttpServletResponse resp, boolean isMe) throws IOException {
		HttpSession ss = req.getSession(false);

		try (Connection con = JDBCUtil.getConnection()) {
			String targetCustomerId;
			if (isMe) {
				targetCustomerId = resolveCustomerId(ss, con);
				if (targetCustomerId == null || targetCustomerId.isBlank()) {
					json(resp, 401, "{\"success\":false,\"message\":\"Chưa gắn khách hàng cho tài khoản hiện tại\"}");
					return;
				}
			} else {
				String path = nvl(req.getPathInfo());
				targetCustomerId = path.startsWith("/") ? path.substring(1) : path;
				if (targetCustomerId.isBlank()) {
					json(resp, 400, "{\"success\":false,\"message\":\"Thiếu customerId\"}");
					return;
				}
				String role = ss(ss, "role");
				String meCid = resolveCustomerId(ss, con);
				if (!targetCustomerId.equals(meCid) && !"admin".equalsIgnoreCase(role)) {
					json(resp, 403, "{\"success\":false,\"message\":\"Không có quyền sửa khách hàng khác\"}");
					return;
				}
			}

			JsonObject body = readJson(req);
			String customerName = param(body, req, "fullName");
			if (customerName.isBlank())
				customerName = param(body, req, "customer_name");
			String email = param(body, req, "email");
			String phone = param(body, req, "phone");
			if (phone.isBlank())
				phone = param(body, req, "phone_number");
			String address = param(body, req, "address");
			String gender = normGender(param(body, req, "gender"));
			String dob = param(body, req, "dob");
			if (dob.isBlank())
				dob = param(body, req, "birth_date");
			Date birthDate = toSqlDate(dob);

			String sql = "UPDATE customers SET customer_name=?, gender=?, birth_date=?, address=?, phone_number=?, email=? WHERE customer_id=?";
			try (PreparedStatement st = con.prepareStatement(sql)) {
				st.setString(1, nvl(customerName));
				st.setString(2, nvl(gender));
				if (birthDate != null)
					st.setDate(3, birthDate);
				else
					st.setNull(3, Types.DATE);
				st.setString(4, nvl(address));
				st.setString(5, nvl(phone));
				st.setString(6, nvl(email));
				st.setString(7, targetCustomerId);
				int n = st.executeUpdate();
				if (n == 0) {
					json(resp, 404, "{\"success\":false,\"message\":\"Không tìm thấy khách hàng để cập nhật\"}");
					return;
				}
			} catch (SQLIntegrityConstraintViolationException dup) {
				json(resp, 409, "{\"success\":false,\"message\":\"Email đã tồn tại\"}");
				return;
			}

			json(resp, 200, "{\"success\":true,\"message\":\"Cập nhật thành công\"}");
		} catch (Exception e) {
			e.printStackTrace();
			json(resp, 500, "{\"success\":false,\"message\":\"" + escapeJson(e.getMessage()) + "\"}");
		}
	}

	private void changeMyPassword(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession ss = req.getSession(false);

		try (Connection con = JDBCUtil.getConnection()) {
			String customerId = resolveCustomerId(ss, con);
			String username = ss(ss, "username");
			if ((customerId == null || customerId.isBlank()) && (username == null || username.isBlank())) {
				json(resp, 401, "{\"success\":false,\"message\":\"Chưa đăng nhập\"}");
				return;
			}

			JsonObject body = readJson(req);
			String oldPw = param(body, req, "oldPassword");
			if (oldPw.isBlank())
				oldPw = param(body, req, "currentPassword");
			String newPw = param(body, req, "newPassword");
			if (newPw.isBlank())
				newPw = param(body, req, "password");
			String confirm = param(body, req, "confirmPassword");
			if (confirm.isBlank())
				confirm = newPw;

			if (newPw == null || newPw.length() < 6) {
				json(resp, 400, "{\"success\":false,\"message\":\"Mật khẩu mới tối thiểu 6 ký tự\"}");
				return;
			}
			if (!newPw.equals(confirm)) {
				json(resp, 400, "{\"success\":false,\"message\":\"Xác nhận mật khẩu chưa khớp\"}");
				return;
			}

			Integer id = null;
			String accountId = null;
			String hashed = null;

			if (customerId != null && !customerId.isBlank()) {
				String q = "SELECT id, account_id, username, password FROM accounts WHERE customer_id=? LIMIT 1";
				try (PreparedStatement st = con.prepareStatement(q)) {
					st.setString(1, customerId);
					try (ResultSet rs = st.executeQuery()) {
						if (rs.next()) {
							id = (Integer) rs.getObject("id");
							accountId = rs.getString("account_id");
							hashed = rs.getString("password");
						}
					}
				}
			}
			if (id == null && username != null && !username.isBlank()) {
				String q = "SELECT id, account_id, username, password FROM accounts WHERE username=? LIMIT 1";
				try (PreparedStatement st = con.prepareStatement(q)) {
					st.setString(1, username);
					try (ResultSet rs = st.executeQuery()) {
						if (rs.next()) {
							id = (Integer) rs.getObject("id");
							accountId = rs.getString("account_id");
							hashed = rs.getString("password");
						}
					}
				}
			}
			if (id == null && (accountId == null || accountId.isBlank())) {
				json(resp, 404, "{\"success\":false,\"message\":\"Không tìm thấy tài khoản để đổi mật khẩu\"}");
				return;
			}

			boolean isBcrypt = hashed != null && hashed.startsWith("$2");
			boolean okOld = false;
			if (hashed != null) {
				okOld = isBcrypt ? BCrypt.checkpw(nvl(oldPw), hashed) : nvl(oldPw).equals(hashed);
			}
			if (!okOld) {
				json(resp, 400, "{\"success\":false,\"message\":\"Mật khẩu hiện tại không đúng\"}");
				return;
			}

			String newHash = BCrypt.hashpw(newPw, BCrypt.gensalt(10));
			int updated = 0;
			if (id != null) {
				try (PreparedStatement up = con.prepareStatement("UPDATE accounts SET password=? WHERE id=?")) {
					up.setString(1, newHash);
					up.setInt(2, id);
					updated = up.executeUpdate();
				}
			}
			if (updated == 0 && accountId != null) {
				try (PreparedStatement up = con.prepareStatement("UPDATE accounts SET password=? WHERE account_id=?")) {
					up.setString(1, newHash);
					up.setString(2, accountId);
					updated = up.executeUpdate();
				}
			}
			if (updated == 0) {
				json(resp, 500, "{\"success\":false,\"message\":\"Không cập nhật được mật khẩu\"}");
				return;
			}

			json(resp, 200, "{\"success\":true,\"message\":\"Đổi mật khẩu thành công\"}");
		} catch (Exception e) {
			e.printStackTrace();
			json(resp, 500, "{\"success\":false,\"message\":\"" + escapeJson(e.getMessage()) + "\"}");
		}
	}
}
