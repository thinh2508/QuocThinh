// src/main/java/dao/RevenueDAO.java
package dao;

import java.sql.*;
import java.util.*;
import java.math.BigDecimal;

public class RevenueDAO {

	/**
	 * KPI tổng quát: tổng tiền, số đơn, ngày có doanh thu cao nhất (label & value).
	 * onlyPaid = true thì chỉ tính đơn đã xác nhận thanh toán (tuỳ bạn định nghĩa).
	 * Ở đây mình để theo orders.is_confirmed, bạn có thể đổi theo business của bạn.
	 */
	public Map<String, Object> kpi(String from, String to) {
		String sumSql = """
				  SELECT COALESCE(SUM(total_amount),0) AS total, COUNT(*) AS orders
				  FROM orders
				  WHERE DATE(order_date) BETWEEN ? AND ?
				    AND (status <> 'Đã hủy' OR status IS NULL)
				""";

		String maxDaySql = """
				  SELECT DATE(order_date) AS d, COALESCE(SUM(total_amount),0) AS v
				  FROM orders
				  WHERE DATE(order_date) BETWEEN ? AND ?
				    AND (status <> 'Đã hủy' OR status IS NULL)
				  GROUP BY DATE(order_date)
				  ORDER BY v DESC
				  LIMIT 1
				""";

		Map<String, Object> out = new LinkedHashMap<>();
		try (Connection c = JDBCUtil.getConnection()) {
			// tổng tiền + số đơn
			try (PreparedStatement ps = c.prepareStatement(sumSql)) {
				ps.setString(1, from);
				ps.setString(2, to);
				try (ResultSet rs = ps.executeQuery()) {
					if (rs.next()) {
						out.put("total",
								rs.getBigDecimal("total") == null ? BigDecimal.ZERO : rs.getBigDecimal("total"));
						out.put("orders", rs.getInt("orders"));
					} else {
						out.put("total", BigDecimal.ZERO);
						out.put("orders", 0);
					}
				}
			}

			// ngày cao nhất
			try (PreparedStatement ps = c.prepareStatement(maxDaySql)) {
				ps.setString(1, from);
				ps.setString(2, to);
				try (ResultSet rs = ps.executeQuery()) {
					if (rs.next()) {
						out.put("maxLabel", rs.getString("d")); // yyyy-MM-dd
						out.put("maxValue", rs.getBigDecimal("v"));
					} else {
						out.put("maxLabel", null);
						out.put("maxValue", BigDecimal.ZERO);
					}
				}
			}
		} catch (Exception e) {
			// fallback an toàn
			out.putIfAbsent("total", BigDecimal.ZERO);
			out.putIfAbsent("orders", 0);
			out.putIfAbsent("maxLabel", null);
			out.putIfAbsent("maxValue", BigDecimal.ZERO);
			e.printStackTrace();
		}
		return out;
	}

	/** Chuỗi dữ liệu theo NGÀY: [{label:'2025-09-09', value:300000}, ...] */
	public List<Map<String, Object>> byDay(String from, String to) {
		String sql = """
				  SELECT DATE(order_date) AS label, COALESCE(SUM(total_amount),0) AS value
				  FROM orders
				  WHERE DATE(order_date) BETWEEN ? AND ?
				    AND (status <> 'Đã hủy' OR status IS NULL)
				  GROUP BY DATE(order_date)
				  ORDER BY DATE(order_date)
				""";
		return runSeries(sql, from, to);
	}

	/** Chuỗi dữ liệu theo THÁNG: [{label:'2025-09', value:300000}, ...] */
	public List<Map<String, Object>> byMonth(String from, String to) {
		String sql = """
				  SELECT DATE_FORMAT(order_date,'%Y-%m') AS label, COALESCE(SUM(total_amount),0) AS value
				  FROM orders
				  WHERE DATE(order_date) BETWEEN ? AND ?
				    AND (status <> 'Đã hủy' OR status IS NULL)
				  GROUP BY DATE_FORMAT(order_date,'%Y-%m')
				  ORDER BY DATE_FORMAT(order_date,'%Y-%m')
				""";
		return runSeries(sql, from, to);
	}

	/* ---------- helpers ---------- */
	private List<Map<String, Object>> runSeries(String sql, String from, String to) {
		List<Map<String, Object>> list = new ArrayList<>();
		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
			ps.setString(1, from);
			ps.setString(2, to);
			try (ResultSet rs = ps.executeQuery()) {
				while (rs.next()) {
					Map<String, Object> row = new LinkedHashMap<>();
					row.put("label", rs.getString("label"));
					row.put("value", rs.getBigDecimal("value"));
					list.add(row);
				}
			}
		} catch (Exception e) {
			e.printStackTrace();
		}
		return list;
	}
}
