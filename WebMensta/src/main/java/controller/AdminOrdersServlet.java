package controller;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import dao.JDBCUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@WebServlet("/api/admin/orders/*")
public class AdminOrdersServlet extends HttpServlet {

	private static String nvl(String s) {
		return s == null ? "" : s;
	}

	private static String ts2str(Timestamp ts) {
		return ts == null ? "" : ts.toLocalDateTime().toString();
	}

	private static void ensureUtf8(HttpServletRequest req, HttpServletResponse resp) {
		try {
			req.setCharacterEncoding("UTF-8");
		} catch (Exception ignore) {
		}
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
	}

	private static boolean looksMojibake(String s) {
		return s != null && (s.contains("Ã") || s.contains("Â") || s.contains("áº") || s.contains("á»"));
	}

	private static String readBodyUtf8(HttpServletRequest req) throws IOException {
		byte[] buf = req.getInputStream().readAllBytes();
		String s = new String(buf, StandardCharsets.UTF_8);
		if (looksMojibake(s)) {
			String alt = new String(new String(buf, StandardCharsets.ISO_8859_1).getBytes(StandardCharsets.ISO_8859_1),
					StandardCharsets.UTF_8);
			if (!looksMojibake(alt))
				return alt;
		}
		return s;
	}

	private static void writeJson(HttpServletResponse resp, int code, String json) throws IOException {
		resp.setStatus(code);
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
		resp.getWriter().write(json);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		ensureUtf8(req, resp);

		String path = req.getPathInfo();
		if (path == null || "/".equals(path)) {
			listOrders(req, resp);
			return;
		}

		String[] parts = path.split("/");
		if (parts.length >= 3 && "timeline".equals(parts[2])) {
			String orderId = parts[1];
			timelineOf(orderId, resp);
			return;
		}

		writeJson(resp, 404, "{\"success\":false,\"message\":\"Invalid endpoint\"}");
	}

	private void listOrders(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		String status = req.getParameter("status");
		boolean filter = status != null && !status.isBlank() && !"all".equalsIgnoreCase(status);

		Map<String, JsonObject> map = new LinkedHashMap<>();
		String sql = "SELECT o.order_id, o.order_date, o.status, o.total_amount, o.payment_method, o.is_confirmed, "
				+ "       o.full_name, o.phone_number, o.address, "
				+ "       c.customer_name, c.email, c.phone_number AS c_phone, c.address AS c_addr, "
				+ "       d.id AS detail_id, d.product_id, d.size, d.quantity, d.price, d.total_price, "
				+ "       p.product_name, p.color " + "FROM orders o "
				+ "LEFT JOIN customers c ON c.customer_id = o.customer_id "
				+ "LEFT JOIN order_details d ON d.order_id = o.order_id "
				+ "LEFT JOIN products p ON p.product_id = d.product_id " + (filter ? "WHERE o.status = ? " : "")
				+ "ORDER BY o.order_date DESC, d.id ASC";

		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {

			if (filter)
				st.setString(1, status);

			try (ResultSet rs = st.executeQuery()) {
				while (rs.next()) {
					String orderId = rs.getString("order_id");
					JsonObject o = map.get(orderId);
					if (o == null) {
						o = new JsonObject();
						o.addProperty("orderId", orderId);
						o.addProperty("orderDate", ts2str(rs.getTimestamp("order_date")));
						o.addProperty("status", nvl(rs.getString("status")));
						o.addProperty("totalAmount", rs.getBigDecimal("total_amount"));
						o.addProperty("paymentMethod", nvl(rs.getString("payment_method")));
						o.addProperty("isConfirmed", rs.getBoolean("is_confirmed"));

						JsonObject cust = new JsonObject();
						cust.addProperty("fullName", nvl(rs.getString("customer_name")));
						cust.addProperty("email", nvl(rs.getString("email")));
						cust.addProperty("phone", nvl(rs.getString("c_phone")));
						cust.addProperty("address", nvl(rs.getString("c_addr")));
						o.add("customer", cust);

						o.add("items", new JsonArray());
						map.put(orderId, o);
					}

					String pid = rs.getString("product_id");
					if (pid != null) {
						JsonObject it = new JsonObject();
						it.addProperty("productId", pid);
						it.addProperty("name", nvl(rs.getString("product_name")));
						it.addProperty("color", nvl(rs.getString("color")));
						it.addProperty("size", nvl(rs.getString("size")));
						it.addProperty("quantity", rs.getInt("quantity"));
						it.addProperty("price", rs.getBigDecimal("price"));
						it.addProperty("totalPrice", rs.getBigDecimal("total_price"));
						o.getAsJsonArray("items").add(it);
					}
				}
			}
		} catch (Exception e) {
			e.printStackTrace();
			writeJson(resp, 500, "{\"success\":false,\"message\":\"" + e.getMessage().replace("\"", "\\\"") + "\"}");
			return;
		}

		JsonArray data = new JsonArray();
		for (JsonObject o : map.values())
			data.add(o);

		JsonObject out = new JsonObject();
		out.addProperty("success", true);
		out.add("data", data);
		writeJson(resp, 200, out.toString());
	}

	private void timelineOf(String orderId, HttpServletResponse resp) throws IOException {
		final String[] steps = { "Chờ xử lý", "Đã xác nhận", "Đang giao hàng", "Đã giao hàng", "Đã nhận hàng",
				"Đã hủy" };
		String status = null;

		try (Connection con = JDBCUtil.getConnection();
				PreparedStatement st = con.prepareStatement("SELECT status FROM orders WHERE order_id=?")) {
			st.setString(1, orderId);
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next())
					status = rs.getString(1);
			}
		} catch (Exception e) {
			e.printStackTrace();
			writeJson(resp, 500, "{\"success\":false,\"message\":\"" + e.getMessage().replace("\"", "\\\"") + "\"}");
			return;
		}

		if (status == null) {
			writeJson(resp, 404, "{\"success\":false,\"message\":\"Không tìm thấy đơn\"}");
			return;
		}

		JsonArray tl = new JsonArray();
		for (String s : steps) {
			tl.add(s);
			if (s.equalsIgnoreCase(status))
				break;
		}
		JsonObject out = new JsonObject();
		out.addProperty("success", true);
		out.addProperty("orderId", orderId);
		out.add("timeline", tl);
		writeJson(resp, 200, out.toString());
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		ensureUtf8(req, resp);

		String path = req.getPathInfo();
		if (path == null || "/".equals(path)) {
			createOrder(req, resp);
			return;
		}

		String[] p = path.split("/");
		if (p.length < 3) {
			writeJson(resp, 400, "{\"success\":false,\"message\":\"Invalid action\"}");
			return;
		}

		String orderId = p[1];
		String action = p[2];

		try {
			switch (action) {
			case "confirm": {
				int n = updateStatus(orderId, "Đã xác nhận", Boolean.TRUE);
				writeJson(resp, 200, "{\"success\":" + (n > 0) + "}");
				return;
			}
			case "cancel": {
				int n = updateStatus(orderId, "Đã hủy", null);
				writeJson(resp, 200, "{\"success\":" + (n > 0) + "}");
				return;
			}
			case "advance": {
				String to = nvl(req.getParameter("to"));
				if (to.isBlank()) {
					writeJson(resp, 400, "{\"success\":false,\"message\":\"Missing ?to=...\"}");
					return;
				}
				Boolean confirmed = "Đã xác nhận".equalsIgnoreCase(to) ? Boolean.TRUE : null;
				int n = updateStatus(orderId, to, confirmed);
				writeJson(resp, 200, "{\"success\":" + (n > 0) + "}");
				return;
			}
			default:
				writeJson(resp, 404, "{\"success\":false,\"message\":\"Unknown action\"}");
			}
		} catch (Exception e) {
			e.printStackTrace();
			writeJson(resp, 500, "{\"success\":false,\"message\":\"" + e.getMessage().replace("\"", "\\\"") + "\"}");
		}
	}

	private int updateStatus(String orderId, String status, Boolean isConfirmed) throws Exception {
		boolean markDone = "Đã nhận hàng".equalsIgnoreCase(status);
		StringBuilder sb = new StringBuilder("UPDATE orders SET status=?");
		if (isConfirmed != null)
			sb.append(", is_confirmed=?");
		if (markDone)
			sb.append(", completed_at=NOW()");
		sb.append(" WHERE order_id=?");

		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sb.toString())) {
			int i = 1;
			st.setString(i++, status);
			if (isConfirmed != null)
				st.setBoolean(i++, isConfirmed);
			st.setString(i, orderId);
			return st.executeUpdate();
		}
	}

	private void createOrder(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		String bodyText = readBodyUtf8(req);
		JsonObject body;
		try {
			body = JsonParser.parseString(bodyText).getAsJsonObject();
		} catch (Exception e) {
			writeJson(resp, 400, "{\"success\":false,\"message\":\"Body không phải JSON\"}");
			return;
		}

		String customerId = nvl(body.has("customerId") ? body.get("customerId").getAsString() : "");
		String fullName = nvl(body.has("fullName") ? body.get("fullName").getAsString() : "");
		String phone = nvl(body.has("phone") ? body.get("phone").getAsString() : "");
		String address = nvl(body.has("address") ? body.get("address").getAsString() : "");
		String paymentMethod = nvl(body.has("paymentMethod") ? body.get("paymentMethod").getAsString() : "");
		JsonArray items = body.getAsJsonArray("items");

		String orderId = "ORD" + System.currentTimeMillis();

		BigDecimal totalAmount = BigDecimal.ZERO;
		for (int i = 0; i < items.size(); i++) {
			JsonObject it = items.get(i).getAsJsonObject();
			BigDecimal price = it.get("price").getAsBigDecimal();
			int qty = it.get("qty").getAsInt();
			totalAmount = totalAmount.add(price.multiply(BigDecimal.valueOf(qty)));
		}

		Connection con = null;
		try {
			con = JDBCUtil.getConnection();
			con.setAutoCommit(false);

			try (PreparedStatement st = con.prepareStatement(
					"INSERT INTO orders (order_id, customer_id, order_date, total_amount, shipping_fee, status,"
							+ " full_name, phone_number, address, payment_method, note, is_confirmed) "
							+ "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")) {
				st.setString(1, orderId);
				st.setString(2, customerId);
				st.setTimestamp(3, Timestamp.valueOf(LocalDateTime.now()));
				st.setBigDecimal(4, totalAmount);
				st.setBigDecimal(5, BigDecimal.ZERO);
				st.setString(6, "Chờ xử lý");
				st.setString(7, fullName);
				st.setString(8, phone);
				st.setString(9, address);
				st.setString(10, paymentMethod);
				st.setString(11, "");
				st.setBoolean(12, false);
				st.executeUpdate();
			}

			try (PreparedStatement st = con.prepareStatement(
					"INSERT INTO order_details (order_id, product_id, size, quantity, price, total_price) VALUES (?, ?, ?, ?, ?, ?)")) {
				for (int i = 0; i < items.size(); i++) {
					JsonObject it = items.get(i).getAsJsonObject();
					String productId = it.get("productId").getAsString();
					String size = it.has("size") ? nvl(it.get("size").getAsString()) : "";
					int qty = it.get("qty").getAsInt();
					BigDecimal price = it.get("price").getAsBigDecimal();

					st.setString(1, orderId);
					st.setString(2, productId);
					st.setString(3, size);
					st.setInt(4, qty);
					st.setBigDecimal(5, price);
					st.setBigDecimal(6, price.multiply(BigDecimal.valueOf(qty)));
					st.addBatch();
				}
				st.executeBatch();
			}

			con.commit();
			writeJson(resp, 200, "{\"success\":true,\"orderId\":\"" + orderId + "\"}");
		} catch (Exception e) {
			if (con != null)
				try {
					con.rollback();
				} catch (Exception ignore) {
				}
			e.printStackTrace();
			writeJson(resp, 500, "{\"success\":false,\"message\":\"" + e.getMessage().replace("\"", "\\\"") + "\"}");
		} finally {
			if (con != null)
				try {
					con.setAutoCommit(true);
					con.close();
				} catch (Exception ignore) {
				}
		}
	}
}
