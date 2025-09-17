
package controller.publicapi;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import dao.JDBCUtil;
import util.MailUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.lang.reflect.Type;
import java.math.BigDecimal;
import java.sql.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.*;

@WebServlet("/api/orders")
public class OrdersApi extends HttpServlet {
	private final Gson gson = new Gson();
	private static final ExecutorService MAIL_EXEC = Executors.newFixedThreadPool(2);

	static class Item {
		String productId;
		Integer qty;
		Double price;
		String size;
	}

	static class Payload {
		String fullName;
		String phone;
		String address;
		String paymentMethod;
		String note;
		List<Item> items;
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException, ServletException {
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");

		HttpSession s = req.getSession(false);
		String customerId = s == null ? null : String.valueOf(s.getAttribute("customerId"));
		if (customerId == null || customerId.isBlank() || "null".equals(customerId)) {
			resp.setStatus(401);
			resp.getWriter().write(gson.toJson(Map.of("success", false, "error", "UNAUTH")));
			return;
		}

		Payload p;
		try {
			Type t = new TypeToken<Payload>() {
			}.getType();
			p = gson.fromJson(req.getReader(), t);
		} catch (Exception ex) {
			resp.setStatus(400);
			resp.getWriter().write(gson.toJson(Map.of("success", false, "error", "BAD_JSON")));
			return;
		}
		if (p == null || p.items == null || p.items.isEmpty()) {
			resp.setStatus(400);
			resp.getWriter().write(gson.toJson(Map.of("success", false, "error", "EMPTY_ITEMS")));
			return;
		}

		BigDecimal total = BigDecimal.ZERO;
		for (Item it : p.items) {
			int q = it.qty == null ? 1 : Math.max(1, it.qty);
			BigDecimal price = BigDecimal.valueOf(it.price == null ? 0 : Math.max(0, it.price));
			total = total.add(price.multiply(BigDecimal.valueOf(q)));
		}

		String orderId = "ORD" + System.currentTimeMillis();
		String invoiceId = "INV" + System.currentTimeMillis();
		Timestamp now = new Timestamp(System.currentTimeMillis());

		String orderStatus = "Chờ xử lý";
		String invoiceStatus = "cod".equalsIgnoreCase(nullToEmpty(p.paymentMethod)) ? "UNPAID" : "PAID";

		try (Connection c = JDBCUtil.getConnection()) {
			c.setAutoCommit(false);

			try (PreparedStatement ps = c.prepareStatement(
					"INSERT INTO orders(order_id, customer_id, order_date, total_amount, shipping_fee, status,"
							+ " full_name, phone_number, address, payment_method, note, is_confirmed) "
							+ "VALUES (?,?,?,?,?,?,?,?,?,?,?,0)")) {
				ps.setString(1, orderId);
				ps.setString(2, customerId);
				ps.setTimestamp(3, now);
				ps.setBigDecimal(4, total);
				ps.setBigDecimal(5, BigDecimal.ZERO); // nếu có phí ship thì set
				ps.setString(6, orderStatus);
				ps.setString(7, nullToEmpty(p.fullName));
				ps.setString(8, nullToEmpty(p.phone));
				ps.setString(9, nullToEmpty(p.address));
				ps.setString(10, nullToEmpty(p.paymentMethod));
				ps.setString(11, nullToEmpty(p.note));
				ps.executeUpdate();
			}

			try (PreparedStatement ps = c.prepareStatement(
					"INSERT INTO order_details(order_id, product_id, size, quantity, price, total_price) "
							+ "VALUES (?,?,?,?,?,?)")) {
				for (Item it : p.items) {
					int q = it.qty == null ? 1 : Math.max(1, it.qty);
					BigDecimal price = BigDecimal.valueOf(it.price == null ? 0 : Math.max(0, it.price));
					BigDecimal line = price.multiply(BigDecimal.valueOf(q));

					ps.setString(1, orderId);
					ps.setString(2, it.productId);
					ps.setString(3, nullToEmpty(it.size));
					ps.setInt(4, q);
					ps.setBigDecimal(5, price);
					ps.setBigDecimal(6, line);
					ps.addBatch();
				}
				ps.executeBatch();
			}

			try (PreparedStatement ps = c
					.prepareStatement("INSERT INTO invoices(invoice_id, total_amount, created_at, status, customer_id) "
							+ "VALUES (?,?,?,?,?)")) {
				ps.setString(1, invoiceId);
				ps.setBigDecimal(2, total);
				ps.setTimestamp(3, now);
				ps.setString(4, invoiceStatus);
				ps.setString(5, customerId);
				ps.executeUpdate();
			}

			try (PreparedStatement ps = c.prepareStatement(
					"INSERT INTO invoice_details(product_id, invoice_id, quantity, unit_price) VALUES (?,?,?,?)")) {
				for (Item it : p.items) {
					int q = it.qty == null ? 1 : Math.max(1, it.qty);
					BigDecimal price = BigDecimal.valueOf(it.price == null ? 0 : Math.max(0, it.price));
					ps.setString(1, it.productId);
					ps.setString(2, invoiceId);
					ps.setInt(3, q);
					ps.setBigDecimal(4, price);
					ps.addBatch();
				}
				ps.executeBatch();
			}

			c.commit();

			String email = fetchCustomerEmail(c, customerId);
			String customerName = (p.fullName == null || p.fullName.isBlank()) ? fetchCustomerName(c, customerId)
					: p.fullName;

			final String emailMail = email;
			final String customerNameMail = customerName;
			final String orderIdMail = orderId;
			final String invoiceIdMail = invoiceId;
			final Timestamp createdAtMail = now;
			final Payload payloadMail = p;

			if (emailMail != null && !emailMail.isBlank()) {
				MAIL_EXEC.submit(() -> {
					try (Connection c2 = JDBCUtil.getConnection()) {
						String html = buildInvoiceHtml(c2, customerNameMail, emailMail, orderIdMail, invoiceIdMail,
								createdAtMail, payloadMail);
						MailUtil.sendHtml(emailMail, "MENSTA - Xác nhận đơn hàng #" + orderIdMail, html);
					} catch (Exception e) {
						e.printStackTrace();
					}
				});
			}

			resp.getWriter().write(gson.toJson(Map.of("success", true, "orderId", orderId, "invoiceId", invoiceId)));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write(gson.toJson(Map.of("success", false, "error", "SERVER")));
		}
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");

		HttpSession s = req.getSession(false);
		String customerId = s == null ? null : String.valueOf(s.getAttribute("customerId"));
		if (customerId == null || customerId.isBlank() || "null".equals(customerId)) {
			resp.setStatus(401);
			resp.getWriter().write(gson.toJson(Map.of("success", false, "error", "UNAUTH")));
			return;
		}

		try (Connection c = JDBCUtil.getConnection()) {
			List<Map<String, Object>> orders = new ArrayList<>();
			try (PreparedStatement ps = c
					.prepareStatement("SELECT order_id, order_date, total_amount, shipping_fee, status "
							+ "FROM orders WHERE customer_id=? ORDER BY order_date DESC")) {
				ps.setString(1, customerId);
				try (ResultSet rs = ps.executeQuery()) {
					while (rs.next()) {
						String oid = rs.getString("order_id");

						Map<String, Object> o = new LinkedHashMap<>();
						o.put("orderId", oid);
						o.put("orderDate", rs.getTimestamp("order_date"));
						o.put("totalAmount", rs.getBigDecimal("total_amount"));
						o.put("shippingFee", rs.getBigDecimal("shipping_fee"));
						o.put("status", rs.getString("status"));

						List<Map<String, Object>> items = new ArrayList<>();
						try (PreparedStatement ps2 = c.prepareStatement(
								"SELECT od.product_id, od.size, od.quantity, od.price, od.total_price, "
										+ "       p.product_name, p.color AS color, p.image " + "FROM order_details od "
										+ "JOIN products p ON p.product_id = od.product_id "
										+ "WHERE od.order_id=? ORDER BY od.id ASC")) {
							ps2.setString(1, oid);
							try (ResultSet r2 = ps2.executeQuery()) {
								while (r2.next()) {
									Map<String, Object> it = new LinkedHashMap<>();
									it.put("productId", r2.getString("product_id"));
									it.put("productName", r2.getString("product_name")); // tên SP
									it.put("color", r2.getString("color")); // thêm màu cho FE
									it.put("size", r2.getString("size"));
									it.put("quantity", r2.getInt("quantity"));
									it.put("price", r2.getBigDecimal("price"));
									it.put("total_price", r2.getBigDecimal("total_price"));
									it.put("image", r2.getString("image")); // FE sẽ tự prefix asset
									items.add(it);
								}
							}
						}
						o.put("items", items);
						orders.add(o);
					}
				}
			}

			resp.getWriter().write(gson.toJson(Map.of("success", true, "orders", orders)));
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.setStatus(500);
			resp.getWriter().write(gson.toJson(Map.of("success", false, "error", "SERVER")));
		}
	}

	private static String buildInvoiceHtml(Connection conn, String name, String email, String orderId, String invoiceId,
			Timestamp createdAt, Payload p) throws SQLException {

		String d = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").format(createdAt.toLocalDateTime());

		String sql = """
				    SELECT d.product_id,
				           p.product_name,
				           p.color AS color,     -- lấy màu từ products
				           d.size,
				           d.quantity,
				           d.price,
				           d.total_price
				    FROM order_details d
				    JOIN products p ON p.product_id = d.product_id
				    WHERE d.order_id = ?
				    ORDER BY d.id ASC
				""";

		StringBuilder rows = new StringBuilder();
		long grand = 0;

		try (PreparedStatement ps = conn.prepareStatement(sql)) {
			ps.setString(1, orderId);
			try (ResultSet rs = ps.executeQuery()) {
				while (rs.next()) {
					String productName = rs.getString("product_name"); // tên SP
					String color = rs.getString("color");
					String size = rs.getString("size");
					int qty = rs.getInt("quantity");

					long price = rs.getBigDecimal("price") == null ? 0 : rs.getBigDecimal("price").longValue();

					long line = rs.getBigDecimal("total_price") == null ? price * qty
							: rs.getBigDecimal("total_price").longValue();

					grand += line;

					rows.append("""
							    <tr>
							      <td>%s</td>
							      <td style="text-align:center">%s</td>
							      <td style="text-align:center">%s</td>
							      <td style="text-align:center">%d</td>
							      <td style="text-align:right">%s₫</td>
							      <td style="text-align:right">%s₫</td>
							    </tr>
							""".formatted(escape(productName), escape(color == null || color.isBlank() ? "-" : color),
							escape(size == null || size.isBlank() ? "-" : size), qty, money(price), money(line)));
				}
			}
		}

		String headerNote = (p.note == null || p.note.isBlank()) ? ""
				: ("<div><b>Ghi chú:</b> " + escape(p.note) + "</div>");

		return """
				    <div style="font-family:Arial,Helvetica,sans-serif;color:#111">
				      <h2 style="margin:0 0 6px">MENSTA - Xác nhận đơn hàng</h2>
				      <div style="color:#555;margin-bottom:12px">
				        Mã đơn: <b>%s</b> · Hóa đơn: <b>%s</b> · Ngày: %s
				      </div>

				      <div style="padding:10px;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:12px">
				        <div><b>Khách hàng:</b> %s</div>
				        <div><b>Email:</b> %s</div>
				        <div><b>Điện thoại:</b> %s</div>
				        <div><b>Địa chỉ:</b> %s</div>
				        <div><b>Phương thức thanh toán:</b> %s</div>
				        %s
				      </div>

				      <table style="width:100%%;border-collapse:collapse">
				        <thead>
				          <tr>
				            <th style="text-align:left;  border-bottom:1px solid #e5e7eb;padding:8px 4px">Sản phẩm</th>
				            <th style="text-align:center;border-bottom:1px solid #e5e7eb;padding:8px 4px">Màu</th>
				            <th style="text-align:center;border-bottom:1px solid #e5e7eb;padding:8px 4px">Size</th>
				            <th style="text-align:center;border-bottom:1px solid #e5e7eb;padding:8px 4px">SL</th>
				            <th style="text-align:right; border-bottom:1px solid #e5e7eb;padding:8px 4px">Đơn giá</th>
				            <th style="text-align:right; border-bottom:1px solid #e5e7eb;padding:8px 4px">Thành tiền</th>
				          </tr>
				        </thead>
				        <tbody>%s</tbody>
				        <tfoot>
				          <tr>
				            <td colspan="5" style="text-align:right;padding-top:10px"><b>Tổng cộng:</b></td>
				            <td style="text-align:right;padding-top:10px"><b>%s₫</b></td>
				          </tr>
				        </tfoot>
				      </table>

				      <p style="color:#555;margin-top:14px">
				        Cám ơn bạn đã mua sắm tại MENSTA. Mọi thắc mắc vui lòng phản hồi email này.
				      </p>
				      <p style="color:#999;font-size:12px">Email tự động – vui lòng không trả lời nếu không cần thiết.</p>
				    </div>
				"""
				.formatted(escape(orderId), escape(invoiceId), escape(d), escape(name), escape(email),
						escape(nullToEmpty(p.phone)), escape(nullToEmpty(p.address)),
						escape(nullToEmpty(p.paymentMethod)), headerNote, rows.toString(), money(grand));
	}

	private static String nullToEmpty(String s) {
		return s == null ? "" : s;
	}

	private static String fetchCustomerEmail(Connection c, String customerId) throws SQLException {
		try (PreparedStatement ps = c.prepareStatement("SELECT email FROM customers WHERE customer_id=?")) {
			ps.setString(1, customerId);
			try (ResultSet rs = ps.executeQuery()) {
				if (rs.next())
					return rs.getString(1);
			}
		}
		return null;
	}

	private static String fetchCustomerName(Connection c, String customerId) throws SQLException {
		try (PreparedStatement ps = c.prepareStatement("SELECT customer_name FROM customers WHERE customer_id=?")) {
			ps.setString(1, customerId);
			try (ResultSet rs = ps.executeQuery()) {
				if (rs.next())
					return rs.getString(1);
			}
		}
		return "Quý khách";
	}

	private static String money(double v) {
		long n = Math.round(v);
		return String.format("%,d", n).replace(',', '.'); // 300.000
	}

	private static String escape(String s) {
		if (s == null)
			return "";
		return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
	}
}
