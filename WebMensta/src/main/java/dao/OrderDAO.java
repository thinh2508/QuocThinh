package dao;

import entity.Order;
import entity.OrderDetail;
import entity.Product;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class OrderDAO {

	// ===== Map Order =====
	private Order mapOrder(ResultSet rs) throws SQLException {
		Order o = new Order();
		o.setOrderId(rs.getString("order_id"));
		o.setFullName(rs.getString("full_name"));
		o.setPhoneNumber(rs.getString("phone_number"));
		o.setAddress(rs.getString("address"));
		o.setStatus(rs.getString("status"));
		Timestamp ts = rs.getTimestamp("order_date");
		if (ts != null)
			o.setOrderDate(ts.toLocalDateTime());
		o.setTotalAmount(rs.getBigDecimal("total_amount"));
		o.setShippingFee(rs.getBigDecimal("shipping_fee"));
		o.setPaymentMethod(rs.getString("payment_method"));
		o.setNote(rs.getString("note"));
		o.setConfirmed(rs.getBoolean("is_confirmed"));
		o.setVoucherCode(rs.getString("voucher_code"));
		o.setDiscountAmount(rs.getBigDecimal("discount_amount"));
		return o;
	}

	// ===== Lấy đơn hàng theo khách hàng =====
	public List<Order> findByCustomerId(String customerId) {
		List<Order> orders = new ArrayList<>();
		String sql = "SELECT * FROM orders WHERE customer_id=? ORDER BY order_date DESC";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, customerId);
			ResultSet rs = st.executeQuery();
			while (rs.next()) {
				orders.add(mapOrder(rs));
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return orders;
	}

	// ===== Lấy tất cả đơn hàng (Admin) =====
	public List<Order> findAll() {
		List<Order> orders = new ArrayList<>();
		String sql = "SELECT * FROM orders ORDER BY order_date DESC";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			ResultSet rs = st.executeQuery();
			while (rs.next()) {
				orders.add(mapOrder(rs));
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return orders;
	}

	// ===== Cập nhật trạng thái đơn hàng =====
	public int updateStatus(String orderId, String status) {
		String sql = "UPDATE orders SET status=?, is_confirmed=? WHERE order_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, status);
			st.setBoolean(2, status.equalsIgnoreCase("Hoàn thành")); // đã giao
			st.setString(3, orderId);
			return st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return 0;
	}

	// ===== Xác nhận đơn hàng (Admin hoặc user) =====
	public int confirmOrder(String orderId) {
		String sql = "UPDATE orders SET status='Hoàn thành', is_confirmed=1, completed_at=NOW() WHERE order_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, orderId);
			return st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return 0;
	}

	// ===== Lấy chi tiết sản phẩm trong đơn hàng =====
	public List<OrderDetail> getOrderDetails(String orderId) {
		List<OrderDetail> items = new ArrayList<>();
		String sql = "SELECT od.id, od.order_id, od.product_id, od.size, od.quantity, od.price, od.total_price, "
				+ "p.product_name, p.color, p.image " + "FROM order_details od "
				+ "JOIN products p ON od.product_id = p.product_id " + "WHERE od.order_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, orderId);
			ResultSet rs = st.executeQuery();
			while (rs.next()) {
				OrderDetail od = new OrderDetail();
				od.setId(rs.getInt("id"));
				od.setSize(rs.getString("size"));
				od.setQuantity(rs.getInt("quantity"));
				od.setPrice(rs.getBigDecimal("price"));
				od.setTotalPrice(rs.getBigDecimal("total_price"));

				Product p = new Product();
				p.setProductId(rs.getString("product_id"));
				p.setName(rs.getString("product_name"));
				p.setColor(rs.getString("color"));
				p.setImage(rs.getString("image"));
				od.setProduct(p);

				Order o = new Order();
				o.setOrderId(rs.getString("order_id"));
				od.setOrder(o);

				items.add(od);
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return items;
	}

	// ===== Timeline đơn hàng =====
	public List<String> getTimeline(String orderId) {
		List<String> timeline = new ArrayList<>();
		String sql = "SELECT status FROM orders WHERE order_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, orderId);
			ResultSet rs = st.executeQuery();
			if (rs.next()) {
				String status = rs.getString("status");
				// timeline cơ bản
				timeline.add("Chờ xử lý");
				if (status.equalsIgnoreCase("Đã xác nhận") || status.equalsIgnoreCase("Đang giao hàng")
						|| status.equalsIgnoreCase("Hoàn thành"))
					timeline.add("Đã xác nhận");
				if (status.equalsIgnoreCase("Đang giao hàng") || status.equalsIgnoreCase("Hoàn thành"))
					timeline.add("Đang giao hàng");
				if (status.equalsIgnoreCase("Hoàn thành"))
					timeline.add("Đã giao hàng");
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return timeline;
	}

	private Connection getConn() throws SQLException {
		return JDBCUtil.getConnection();
	}

	public boolean cancelOrder(String orderId, String customerId, String reason) throws SQLException {
		try (Connection c = JDBCUtil.getConnection()) { // ✅ dùng JDBCUtil
			c.setAutoCommit(false);

			// Khóa bản ghi của đúng khách hàng
			String status = null;
			try (PreparedStatement ps = c
					.prepareStatement("SELECT status FROM orders WHERE order_id=? AND customer_id=? FOR UPDATE")) {
				ps.setString(1, orderId);
				ps.setString(2, customerId); // ✅ customer_id là VARCHAR
				try (ResultSet rs = ps.executeQuery()) {
					if (rs.next())
						status = rs.getString(1);
				}
			}
			if (status == null) {
				c.rollback();
				return false;
			}
			if (!"Chờ xử lý".equalsIgnoreCase(status)) {
				c.rollback();
				return false;
			}

			int n;
			try (PreparedStatement ps = c
					.prepareStatement("UPDATE orders SET status=?, cancel_reason=?, updated_at=NOW() "
							+ "WHERE order_id=? AND customer_id=?")) {
				ps.setString(1, "Đã hủy");
				ps.setString(2, reason);
				ps.setString(3, orderId);
				ps.setString(4, customerId);
				n = ps.executeUpdate();
			}

			c.commit();
			return n > 0;
		}
	}

}
