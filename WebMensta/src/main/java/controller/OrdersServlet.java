
package controller;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import dao.JDBCUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@WebServlet("/api/orders/*")
public class OrdersServlet extends HttpServlet {

	private static String nvl(String s) {
		return s == null ? "" : s;
	}

	private static String pick(String a, String b) {
		return (a != null && !a.isBlank()) ? a : nvl(b);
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

	private static String currentCustomerId(HttpSession ss) {
		if (ss == null)
			return null;
		Object v = ss.getAttribute("customerId");
		if (v == null)
			v = ss.getAttribute("accId");
		return v == null ? null : String.valueOf(v);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		ensureUtf8(req, resp);

		String customerId = currentCustomerId(req.getSession(false));
		if (customerId == null) {
			resp.setStatus(401);
			resp.getWriter().write("{\"success\":false,\"message\":\"Chưa đăng nhập\"}");
			return;
		}

		String path = req.getPathInfo();
		if (path != null && path.length() > 1) {
			writeSingleOrder(resp, customerId, path.substring(1));
			return;
		}
		String id = req.getParameter("id");
		if (id != null && !id.isBlank()) {
			writeSingleOrder(resp, customerId, id.trim());
			return;
		}

		String status = req.getParameter("status");
		boolean filter = (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status));

		String sql = "SELECT o.order_id, o.order_date, o.status, o.total_amount, o.payment_method, o.is_confirmed, "
				+ "       o.full_name AS o_full_name, o.phone_number AS o_phone, o.address AS o_address, "
				+ "       o.cancel_reason, "
				+ "       c.customer_name AS c_name, c.phone_number AS c_phone, c.address AS c_address, c.email AS c_email, "
				+ "       d.product_id, d.size AS od_size, d.quantity, d.price AS d_price, d.total_price, "
				+ "       p.product_name, p.color AS p_color, p.image AS p_image " + "FROM orders o "
				+ "LEFT JOIN customers c ON c.customer_id = o.customer_id "
				+ "LEFT JOIN order_details d ON d.order_id = o.order_id "
				+ "LEFT JOIN products p ON p.product_id = d.product_id " + "WHERE o.customer_id = ? "
				+ (filter ? "AND o.status = ? " : "") + "ORDER BY o.order_date DESC, d.id ASC";

		Map<String, JsonObject> ordersMap = new LinkedHashMap<>();

		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {

			st.setString(1, customerId);
			if (filter)
				st.setString(2, status);

			try (ResultSet rs = st.executeQuery()) {
				while (rs.next()) {
					String orderId = rs.getString("order_id");
					JsonObject order = ordersMap.get(orderId);
					if (order == null) {
						order = new JsonObject();
						order.addProperty("orderId", orderId);
						order.addProperty("orderDate", nvl(ts2str(rs.getTimestamp("order_date"))));
						order.addProperty("status", nvl(rs.getString("status")));
						order.addProperty("totalAmount",
								rs.getBigDecimal("total_amount") == null ? 0 : rs.getBigDecimal("total_amount"));
						order.addProperty("paymentMethod", nvl(rs.getString("payment_method")));
						order.addProperty("isConfirmed", rs.getBoolean("is_confirmed"));
						order.addProperty("cancelReason", nvl(rs.getString("cancel_reason")));

						JsonObject customer = new JsonObject();
						customer.addProperty("fullName", pick(rs.getString("c_name"), rs.getString("o_full_name")));
						customer.addProperty("phone", pick(rs.getString("c_phone"), rs.getString("o_phone")));
						customer.addProperty("address", pick(rs.getString("c_address"), rs.getString("o_address")));
						customer.addProperty("email", nvl(rs.getString("c_email")));
						order.add("customer", customer);

						order.add("items", new JsonArray());
						ordersMap.put(orderId, order);
					}

					String productId = rs.getString("product_id");
					if (productId != null) {
						JsonObject it = new JsonObject();
						it.addProperty("productId", productId);
						it.addProperty("name", nvl(rs.getString("product_name")));
						it.addProperty("color", nvl(rs.getString("p_color"))); // ✅ màu từ products
						it.addProperty("size", nvl(rs.getString("od_size"))); // size từ order_details
						it.addProperty("quantity", rs.getInt("quantity"));
						it.addProperty("price", rs.getBigDecimal("d_price") == null ? 0 : rs.getBigDecimal("d_price"));
						it.addProperty("totalPrice",
								rs.getBigDecimal("total_price") == null ? 0 : rs.getBigDecimal("total_price"));
						it.addProperty("image", nvl(rs.getString("p_image")));
						order.getAsJsonArray("items").add(it);
					}
				}
			}
		} catch (SQLException e) {
			e.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write("{\"success\":false,\"message\":\"DB error: " + nvl(e.getMessage()) + "\"}");
			return;
		}

		JsonArray list = new JsonArray();
		for (JsonObject o : ordersMap.values())
			list.add(o);

		JsonObject out = new JsonObject();
		out.addProperty("success", true);
		out.add("orders", list);
		resp.getWriter().write(out.toString());
	}

	private void writeSingleOrder(HttpServletResponse resp, String customerId, String orderId) throws IOException {
		String sql = "SELECT o.order_id, o.order_date, o.status, o.total_amount, o.payment_method, o.is_confirmed, "
				+ "       o.full_name AS o_full_name, o.phone_number AS o_phone, o.address AS o_address, "
				+ "       o.cancel_reason, "
				+ "       c.customer_name AS c_name, c.phone_number AS c_phone, c.address AS c_address, c.email AS c_email, "
				+ "       d.product_id, d.size AS od_size, d.quantity, d.price AS d_price, d.total_price, "
				+ "       p.product_name, p.color AS p_color, p.image AS p_image " + "FROM orders o "
				+ "LEFT JOIN customers c ON c.customer_id = o.customer_id "
				+ "LEFT JOIN order_details d ON d.order_id = o.order_id "
				+ "LEFT JOIN products p ON p.product_id = d.product_id " + "WHERE o.customer_id = ? AND o.order_id = ? "
				+ "ORDER BY d.id ASC";

		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {

			st.setString(1, customerId);
			st.setString(2, orderId);

			JsonObject order = null;

			try (ResultSet rs = st.executeQuery()) {
				while (rs.next()) {
					if (order == null) {
						order = new JsonObject();
						order.addProperty("orderId", orderId);
						order.addProperty("orderDate", ts2str(rs.getTimestamp("order_date")));
						order.addProperty("status", nvl(rs.getString("status")));
						order.addProperty("totalAmount", rs.getBigDecimal("total_amount"));
						order.addProperty("paymentMethod", nvl(rs.getString("payment_method")));
						order.addProperty("isConfirmed", rs.getBoolean("is_confirmed"));
						order.addProperty("cancelReason", nvl(rs.getString("cancel_reason")));

						JsonObject customer = new JsonObject();
						customer.addProperty("fullName", pick(rs.getString("c_name"), rs.getString("o_full_name")));
						customer.addProperty("phone", pick(rs.getString("c_phone"), rs.getString("o_phone")));
						customer.addProperty("address", pick(rs.getString("c_address"), rs.getString("o_address")));
						customer.addProperty("email", nvl(rs.getString("c_email")));
						order.add("customer", customer);

						order.add("items", new JsonArray());
					}

					String pid = rs.getString("product_id");
					if (pid != null) {
						JsonObject it = new JsonObject();
						it.addProperty("productId", pid);
						it.addProperty("name", nvl(rs.getString("product_name")));
						it.addProperty("color", nvl(rs.getString("p_color"))); // ✅ màu từ products
						it.addProperty("size", nvl(rs.getString("od_size")));
						it.addProperty("quantity", rs.getInt("quantity"));
						it.addProperty("price", rs.getBigDecimal("d_price"));
						it.addProperty("totalPrice", rs.getBigDecimal("total_price"));
						it.addProperty("image", nvl(rs.getString("p_image")));
						order.getAsJsonArray("items").add(it);
					}
				}
			}

			if (order == null) {
				resp.setStatus(404);
				resp.getWriter().write("{\"success\":false,\"message\":\"Không tìm thấy đơn hoặc không thuộc bạn\"}");
				return;
			}

			JsonObject out = new JsonObject();
			out.addProperty("success", true);
			out.add("order", order);
			resp.getWriter().write(out.toString());

		} catch (SQLException e) {
			e.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write("{\"success\":false,\"message\":\"DB error: " + nvl(e.getMessage()) + "\"}");
		}
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		ensureUtf8(req, resp);

		String customerId = currentCustomerId(req.getSession(false));
		if (customerId == null) {
			resp.setStatus(401);
			resp.getWriter().write("{\"success\":false,\"message\":\"Chưa đăng nhập\"}");
			return;
		}

		String jsonText = readBodyUtf8(req);
		JsonObject body = JsonParser.parseString(jsonText).getAsJsonObject();

		String fullName = nvl(body.has("fullName") ? body.get("fullName").getAsString() : "");
		String phone = nvl(body.has("phone") ? body.get("phone").getAsString() : "");
		String address = nvl(body.has("address") ? body.get("address").getAsString() : "");
		String payment = nvl(body.has("paymentMethod") ? body.get("paymentMethod").getAsString() : "");
		String note = nvl(body.has("note") ? body.get("note").getAsString() : "");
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
					"INSERT INTO orders (order_id, customer_id, order_date, total_amount, shipping_fee, status, "
							+ "full_name, phone_number, address, payment_method, note, is_confirmed) "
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
				st.setString(10, payment);
				st.setString(11, note);
				st.setBoolean(12, false);
				st.executeUpdate();
			}

			try (PreparedStatement st = con.prepareStatement(
					"INSERT INTO order_details (order_id, product_id, size, quantity, price, total_price) "
							+ "VALUES (?, ?, ?, ?, ?, ?)")) {
				for (int i = 0; i < items.size(); i++) {
					JsonObject it = items.get(i).getAsJsonObject();
					String productId = it.get("productId").getAsString();

					String size = "";
					if (it.has("size") && !it.get("size").isJsonNull()) {
						size = nvl(it.get("size").getAsString());
					} else if (it.has("sizes") && it.get("sizes").isJsonArray()
							&& it.getAsJsonArray("sizes").size() > 0) {
						size = nvl(it.getAsJsonArray("sizes").get(0).getAsString());
					}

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

			JsonObject res = new JsonObject();
			res.addProperty("success", true);
			res.addProperty("orderId", orderId);
			resp.getWriter().write(res.toString());

		} catch (Exception e) {
			if (con != null)
				try {
					con.rollback();
				} catch (Exception ignore) {
				}
			e.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write("{\"success\":false,\"error\":\"" + nvl(e.getMessage()) + "\"}");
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
