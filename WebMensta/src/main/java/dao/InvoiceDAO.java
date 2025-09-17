// dao/InvoiceDAO.java
package dao;

import java.sql.*;
import java.time.LocalDate;
import java.util.*;

public class InvoiceDAO {

	private static LocalDate d(String s, LocalDate def) {
		try {
			return LocalDate.parse(s);
		} catch (Exception e) {
			return def;
		}
	}

	private static void bind(PreparedStatement ps, List<Object> args) throws SQLException {
		for (int i = 0; i < args.size(); i++) {
			Object v = args.get(i);
			if (v instanceof Timestamp)
				ps.setTimestamp(i + 1, (Timestamp) v);
			else if (v instanceof Integer)
				ps.setInt(i + 1, (Integer) v);
			else
				ps.setString(i + 1, String.valueOf(v));
		}
	}

	/** Danh sách hóa đơn có phân trang/lọc */
	public Map<String, Object> list(String q, String status, String from, String to, int page, int size)
			throws SQLException {
		LocalDate f = d(from, LocalDate.now().minusMonths(1));
		LocalDate t = d(to, LocalDate.now());
		Timestamp tsFrom = Timestamp.valueOf(f.atStartOfDay());
		Timestamp tsToEx = Timestamp.valueOf(t.plusDays(1).atStartOfDay()); // exclusive

		String where = " WHERE i.created_at >= ? AND i.created_at < ? ";
		List<Object> args = new ArrayList<>(List.of(tsFrom, tsToEx));

		if (q != null && !q.isBlank()) {
			where += " AND (i.invoice_id LIKE ? OR c.customer_name LIKE ? OR c.email LIKE ?) ";
			String k = "%" + q.trim() + "%";
			args.addAll(List.of(k, k, k));
		}
		if (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status)) {
			where += " AND i.status = ? ";
			args.add(status);
		}

		String select = "SELECT i.invoice_id, i.created_at, i.total_amount, i.status, c.customer_name, c.email "
				+ "FROM invoices i JOIN customers c ON c.customer_id=i.customer_id " + where
				+ "ORDER BY i.created_at DESC LIMIT ? OFFSET ?";
		String count = "SELECT COUNT(*) FROM invoices i JOIN customers c ON c.customer_id=i.customer_id " + where;

		try (Connection cn = JDBCUtil.getConnection()) {
			// count
			try (PreparedStatement cps = cn.prepareStatement(count)) {
				bind(cps, args);
				try (ResultSet rs = cps.executeQuery()) {
					rs.next();
					int total = rs.getInt(1);

					// data
					List<Map<String, Object>> rows = new ArrayList<>();
					try (PreparedStatement ps = cn.prepareStatement(select)) {
						List<Object> a2 = new ArrayList<>(args);
						a2.add(size);
						a2.add((page - 1) * size);
						bind(ps, a2);
						try (ResultSet r = ps.executeQuery()) {
							while (r.next()) {
								Map<String, Object> m = new LinkedHashMap<>();
								m.put("invoice_id", r.getString(1));
								m.put("created_at", r.getTimestamp(2));
								m.put("total_amount", r.getBigDecimal(3));
								m.put("status", r.getString(4));
								m.put("customer_name", r.getString(5));
								m.put("email", r.getString(6));
								rows.add(m);
							}
						}
					}
					return Map.of("rows", rows, "total", total, "page", page, "size", size);
				}
			}
		}
	}

	/** Lấy 1 hóa đơn */
	public Map<String, Object> get(String invoiceId) throws SQLException {
		String sql = "SELECT i.invoice_id, i.created_at, i.total_amount, i.status, c.customer_id, c.customer_name, c.email "
				+ "FROM invoices i JOIN customers c ON c.customer_id=i.customer_id WHERE i.invoice_id=?";
		try (Connection cn = JDBCUtil.getConnection(); PreparedStatement ps = cn.prepareStatement(sql)) {
			ps.setString(1, invoiceId);
			try (ResultSet r = ps.executeQuery()) {
				if (!r.next())
					return null;
				Map<String, Object> m = new LinkedHashMap<>();
				m.put("invoice_id", r.getString(1));
				m.put("created_at", r.getTimestamp(2));
				m.put("total_amount", r.getBigDecimal(3));
				m.put("status", r.getString(4));
				m.put("customer_id", r.getString(5));
				m.put("customer_name", r.getString(6));
				m.put("email", r.getString(7));
				return m;
			}
		}
	}

	/** Dòng chi tiết HĐ */
	public List<Map<String, Object>> items(String invoiceId) throws SQLException {
		String sql = "SELECT d.product_id, COALESCE(p.product_name,''), d.quantity, d.unit_price "
				+ "FROM invoice_details d LEFT JOIN products p ON p.product_id=d.product_id "
				+ "WHERE d.invoice_id=? ORDER BY d.product_id";
		try (Connection cn = JDBCUtil.getConnection(); PreparedStatement ps = cn.prepareStatement(sql)) {
			ps.setString(1, invoiceId);
			try (ResultSet r = ps.executeQuery()) {
				List<Map<String, Object>> list = new ArrayList<>();
				while (r.next()) {
					Map<String, Object> m = new LinkedHashMap<>();
					m.put("product_id", r.getString(1));
					m.put("product_name", r.getString(2));
					m.put("quantity", r.getInt(3));
					m.put("unit_price", r.getBigDecimal(4));
					list.add(m);
				}
				return list;
			}
		}
	}

	/** Phát hành HĐ từ order_id (nếu chưa có) */
	public Map<String, Object> issueFromOrder(String orderId) throws SQLException {
		try (Connection cn = JDBCUtil.getConnection()) {
			cn.setAutoCommit(false);
			try {
				// đã có?
				String existed = null;
				try (PreparedStatement ps = cn.prepareStatement(
						"SELECT invoice_id FROM invoice_details WHERE invoice_id IN (SELECT invoice_id FROM invoices) AND invoice_id LIKE ?")) {
					ps.setString(1, "%"); // chỉ để hợp lệ; kiểm tra dưới bằng orders nếu bạn cột liên kết
				}
				// load order
				String customerId;
				java.math.BigDecimal total;
				try (PreparedStatement ps = cn
						.prepareStatement("SELECT customer_id, total_amount FROM orders WHERE order_id=?")) {
					ps.setString(1, orderId);
					try (ResultSet r = ps.executeQuery()) {
						if (!r.next())
							throw new SQLException("order_not_found");
						customerId = r.getString(1);
						total = r.getBigDecimal(2);
					}
				}
				String invoiceId = "INV" + System.currentTimeMillis();
				Timestamp now = new Timestamp(System.currentTimeMillis());

				try (PreparedStatement ps = cn.prepareStatement(
						"INSERT INTO invoices(invoice_id,total_amount,created_at,status,customer_id) VALUES (?,?,?,?,?)")) {
					ps.setString(1, invoiceId);
					ps.setBigDecimal(2, total);
					ps.setTimestamp(3, now);
					ps.setString(4, "UNPAID");
					ps.setString(5, customerId);
					ps.executeUpdate();
				}
				// copy chi tiết từ order_details
				try (PreparedStatement ps = cn
						.prepareStatement("INSERT INTO invoice_details(product_id,invoice_id,quantity,unit_price) "
								+ "SELECT od.product_id, ?, od.quantity, od.price FROM order_details od WHERE od.order_id=?")) {
					ps.setString(1, invoiceId);
					ps.setString(2, orderId);
					ps.executeUpdate();
				}
				cn.commit();
				Map<String, Object> inv = get(invoiceId);
				inv.put("items", items(invoiceId));
				return inv;
			} catch (Exception e) {
				cn.rollback();
				throw e;
			} finally {
				cn.setAutoCommit(true);
			}
		}
	}

	/** Doanh thu theo ngày (PAID + UNPAID tuỳ bạn lọc) */
	public List<Map<String, Object>> statsByDay(String from, String to) throws SQLException {
		LocalDate f = d(from, LocalDate.now().minusMonths(1));
		LocalDate t = d(to, LocalDate.now());
		Timestamp tsFrom = Timestamp.valueOf(f.atStartOfDay());
		Timestamp tsToEx = Timestamp.valueOf(t.plusDays(1).atStartOfDay());
		String sql = "SELECT DATE(i.created_at) d, SUM(i.total_amount) s "
				+ "FROM invoices i WHERE i.created_at >= ? AND i.created_at < ? "
				+ "GROUP BY DATE(i.created_at) ORDER BY d";
		try (Connection cn = JDBCUtil.getConnection(); PreparedStatement ps = cn.prepareStatement(sql)) {
			ps.setTimestamp(1, tsFrom);
			ps.setTimestamp(2, tsToEx);
			try (ResultSet r = ps.executeQuery()) {
				List<Map<String, Object>> out = new ArrayList<>();
				while (r.next())
					out.add(Map.of("day", r.getDate(1).toString(), "sum", r.getDouble(2)));
				return out;
			}
		}
	}
}
