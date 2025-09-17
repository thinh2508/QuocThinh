package dao;

import java.math.BigDecimal;
import java.sql.*;
import java.util.*;
import java.util.stream.Collectors;

import entity.Product;

public class ProductDAO {

	/* ========= Mở connection công khai cho servlet dùng lại ========= */
	public Connection getConnection() throws SQLException {
		return JDBCUtil.getConnection();
	}

	/* ================= LIST (QUẢN TRỊ) ================= */
	public List<Map<String, Object>> list(String cat, String type, String flag, String deleted) {
		StringBuilder sql = new StringBuilder("""
				  SELECT p.*, c.category_name, t.type_name
				  FROM products p
				  LEFT JOIN categories c ON p.category_code = c.category_code
				  LEFT JOIN product_types t ON p.type_id = t.type_id
				""");

		List<String> wh = new ArrayList<>();
		List<Object> args = new ArrayList<>();

		if ("0".equals(deleted))
			wh.add("p.is_deleted=0");
		else if ("1".equals(deleted))
			wh.add("p.is_deleted=1");

		if (cat != null && !cat.isBlank()) {
			wh.add("p.category_code=?");
			args.add(cat);
		}
		if (type != null && !type.isBlank()) {
			wh.add("p.type_id=?");
			args.add(type);
		}
		if ("hot".equalsIgnoreCase(flag))
			wh.add("p.is_hot=1");
		if ("new".equalsIgnoreCase(flag))
			wh.add("p.is_new=1");
		if ("sale".equalsIgnoreCase(flag))
			wh.add("p.is_outsale=1");

		if (!wh.isEmpty())
			sql.append(" WHERE ").append(String.join(" AND ", wh));
		sql.append(" ORDER BY p.id DESC");

		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql.toString())) {
			for (int i = 0; i < args.size(); i++)
				ps.setObject(i + 1, args.get(i));
			try (ResultSet rs = ps.executeQuery()) {
				return read(rs);
			}
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/* =============== TẠO product_group SP001, SP002… =============== */
	public String nextGroup() {
		String sql = """
				  SELECT MAX(CAST(SUBSTRING(product_group, 3) AS UNSIGNED)) AS mx
				  FROM products
				  WHERE product_group LIKE 'SP%'
				""";
		try (Connection c = JDBCUtil.getConnection();
				PreparedStatement ps = c.prepareStatement(sql);
				ResultSet rs = ps.executeQuery()) {
			int next = 1;
			if (rs.next())
				next = Math.max(1, rs.getInt("mx") + 1);
			return "SP" + String.format("%03d", next);
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/* ================== INSERT BIẾN THỂ ================== */
	public void insertVariant(Map<String, Object> rec) {
		String sql = "INSERT INTO products(" + "product_id,product_name,color,size,price,description,image,"
				+ "category_code,type_id,is_hot,is_new,is_outsale,stock_quantity,"
				+ "product_group,is_main,is_deleted) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0)";

		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {

			ps.setString(1, (String) rec.get("product_id"));
			ps.setString(2, (String) rec.get("product_name"));
			ps.setString(3, (String) rec.get("color"));
			ps.setString(4, (String) rec.get("size"));
			ps.setInt(5, toIntFlexible(rec.get("price")));
			ps.setString(6, (String) rec.get("description"));

			// lưu file name (không kèm đường dẫn)
			Object img = rec.get("image");
			ps.setString(7, (img == null ? "" : String.valueOf(img)));

			ps.setString(8, (String) rec.get("category_code"));
			String typeId = (String) rec.get("type_id");
			if (typeId != null && typeId.isBlank())
				typeId = null;
			ps.setString(9, typeId);

			ps.setInt(10, asInt(rec.get("is_hot")));
			ps.setInt(11, asInt(rec.get("is_new")));
			ps.setInt(12, asInt(rec.get("is_outsale")));
			ps.setInt(13, asInt(rec.get("stock_quantity")));
			ps.setString(14, (String) rec.get("product_group"));
			ps.setInt(15, asInt(rec.get("is_main")));

			ps.executeUpdate();
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/* ================== SOFT DELETE / RESTORE ================== */
	public int softDelete(List<String> ids) {
		if (ids == null || ids.isEmpty())
			return 0;
		String in = ids.stream().map(x -> "?").collect(Collectors.joining(","));
		String sql = "UPDATE products SET is_deleted=1 WHERE product_id IN (" + in + ")";
		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
			for (int i = 0; i < ids.size(); i++)
				ps.setString(i + 1, ids.get(i));
			return ps.executeUpdate();
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	public int restore(List<String> ids) {
		if (ids == null || ids.isEmpty())
			return 0;
		String in = ids.stream().map(x -> "?").collect(Collectors.joining(","));
		String sql = "UPDATE products SET is_deleted=0 WHERE product_id IN (" + in + ")";
		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
			for (int i = 0; i < ids.size(); i++)
				ps.setString(i + 1, ids.get(i));
			return ps.executeUpdate();
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/* ================== SIZE MAP THEO DANH MỤC ================== */
	public String[] sizesByCategoryName(String categoryCode) {
		String name = "";
		try (Connection c = JDBCUtil.getConnection();
				PreparedStatement ps = c
						.prepareStatement("SELECT category_name FROM categories WHERE category_code=?")) {
			ps.setString(1, categoryCode);
			try (ResultSet rs = ps.executeQuery()) {
				if (rs.next())
					name = rs.getString(1);
			}
		} catch (SQLException ignore) {
		}
		String t = name == null ? "" : name.toLowerCase();
		if (t.contains("quần"))
			return new String[] { "28", "29", "30", "31", "32", "33", "34" };
		if (t.contains("phụ kiện"))
			return new String[] { "Freesize" };
		return new String[] { "S", "M", "L", "XL" };
	}

	/* ================== UPDATE ================== */
	public int updateGroup(Map<String, Object> changes) {
		String group = (String) changes.get("product_group");
		if (group == null || group.isBlank())
			return 0;

		Map<String, Object> allowed = new LinkedHashMap<>();
		putIfPresent(allowed, changes, "product_name");
		putIfPresent(allowed, changes, "description");
		putIfPresent(allowed, changes, "category_code");
		putIfPresent(allowed, changes, "type_id");
		putIfPresent(allowed, changes, "is_hot");
		putIfPresent(allowed, changes, "is_new");
		putIfPresent(allowed, changes, "is_outsale"); // không dùng, nhưng để tương thích

		if (allowed.isEmpty())
			return 0;

		String set = allowed.keySet().stream().map(k -> k + "=?").collect(Collectors.joining(","));
		String sql = "UPDATE products SET " + set + " WHERE product_group=?";
		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
			int i = 1;
			for (String k : allowed.keySet())
				ps.setObject(i++, allowed.get(k));
			ps.setString(i, group);
			return ps.executeUpdate();
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/* ================== PUBLIC LIST (CHO INDEX) ================== */
	/**
	 * Trả mỗi product_group đúng 1 record (ưu tiên is_main=1; fallback MIN(id)).
	 */
	public List<Map<String, Object>> listPublic(String flag, String cat, int limit) {
		StringBuilder where = new StringBuilder(" WHERE p.is_deleted=0 ");
		List<Object> args = new ArrayList<>();

		if (cat != null && !cat.isBlank()) {
			where.append(" AND p.category_code=? ");
			args.add(cat);
		}
		if ("hot".equalsIgnoreCase(flag))
			where.append(" AND p.is_hot=1 ");
		if ("new".equalsIgnoreCase(flag))
			where.append(" AND p.is_new=1 ");
		if ("sale".equalsIgnoreCase(flag))
			where.append(" AND p.is_outsale=1 ");

		String sql = """
				  SELECT p.*, c.category_name, t.type_name
				  FROM products p
				  LEFT JOIN categories c ON p.category_code = c.category_code
				  LEFT JOIN product_types t ON p.type_id = t.type_id
				  JOIN (
				    SELECT product_group,
				           COALESCE(MAX(CASE WHEN is_main=1 THEN id END), MIN(id)) AS pick_id
				    FROM products p
				""" + where + """
				    GROUP BY product_group
				  ) x ON p.id = x.pick_id
				  ORDER BY p.id DESC
				  LIMIT ?
				""";

		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
			int i = 1;
			for (Object a : args)
				ps.setObject(i++, a);
			ps.setInt(i, (limit <= 0 ? 50 : limit));
			try (ResultSet rs = ps.executeQuery()) {
				return read(rs);
			}
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/* ================== FIND BY ID ================== */
	public Map<String, Object> findById(String productId) {
		String sql = """
				  SELECT p.*, c.category_name, t.type_name
				  FROM products p
				  LEFT JOIN categories c ON p.category_code = c.category_code
				  LEFT JOIN product_types t ON p.type_id = t.type_id
				  WHERE p.product_id=?
				""";
		try (Connection c = JDBCUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
			ps.setString(1, productId);
			try (ResultSet rs = ps.executeQuery()) {
				List<Map<String, Object>> list = read(rs);
				return list.isEmpty() ? null : list.get(0);
			}
		} catch (SQLException e) {
			throw new RuntimeException(e);
		}
	}

	/**
	 * Đọc ResultSet → List<Map>, kèm chuẩn hoá image → URL đầy đủ dùng được ngay
	 * trên FE.
	 */
	public List<Map<String, Object>> read(ResultSet rs) throws SQLException {
		List<Map<String, Object>> out = new ArrayList<>();
		ResultSetMetaData md = rs.getMetaData();
		int n = md.getColumnCount();
		while (rs.next()) {
			Map<String, Object> row = new LinkedHashMap<>();
			for (int i = 1; i <= n; i++)
				row.put(md.getColumnLabel(i), rs.getObject(i));

			Object originalImage = row.get("image");
			String imageUrl = normalizeImage(originalImage);
			row.put("image_file", originalImage);
			row.put("image_url", imageUrl);
			row.put("image", imageUrl); // giữ tương thích FE cũ

			out.add(row);
		}
		return out;
	}

	/**
	 * Chuẩn hoá đường dẫn ảnh: ưu tiên http(s), nếu chỉ là file ->
	 * /assets/img/products/<file>, nếu rỗng -> no-image
	 */
//	private static String normalizeImage(Object raw) {
//		String v = (raw == null) ? "" : String.valueOf(raw).trim();
//		if (v.isEmpty())
//			return "/assets/img/no-image.png";
//		String lower = v.toLowerCase(Locale.ROOT);
//		if (lower.startsWith("http://") || lower.startsWith("https://"))
//			return v;
//		if (v.contains("/"))
//			return v.startsWith("/") ? v : ("/" + v);
//		return "/assets/img/products/" + v;
//	}

	// ProductDAO.java

	// ProductDAO.java

	private static String normalizeImage(Object raw) {
		String v = (raw == null) ? "" : String.valueOf(raw).trim();
		if (v.isEmpty())
			return "/assets/img/no-image.png";

		String lower = v.toLowerCase(java.util.Locale.ROOT);

		// a) URL tuyệt đối => giữ nguyên
		if (lower.startsWith("http://") || lower.startsWith("https://"))
			return v;

		// b) Lỡ lưu nhầm endpoint API sản phẩm -> rút code ở cuối
		if (lower.startsWith("/api/public/products/")) {
			String code = v.substring(v.lastIndexOf('/') + 1); // ví dụ SP0120XL
			return "/public/uploads/" + code; // không đoán đuôi ở BE
		}

		// c) Nếu đã là các path tĩnh hợp lệ => giữ nguyên
		if (lower.startsWith("/public/uploads/") || lower.startsWith("/uploads/") || lower.startsWith("/images/")
				|| lower.startsWith("/product_images/") || lower.startsWith("/assets/uploads/")
				|| lower.startsWith("/assets/img/products/")) {
			return v;
		}

		// d) Còn lại (trường hợp DB của bạn: tên file .jpg) => map về
		// /public/uploads/<file>
		return "/public/uploads/" + v;
	}

	/* ======== Helpers ======== */
	private static int asInt(Object v) {
		if (v == null)
			return 0;
		if (v instanceof Number)
			return ((Number) v).intValue();
		try {
			return Integer.parseInt(String.valueOf(v).trim());
		} catch (Exception e) {
			return 0;
		}
	}

	private static int toIntFlexible(Object v) {
		if (v == null)
			return 0;
		if (v instanceof Number)
			return (int) Math.round(((Number) v).doubleValue());
		String s = String.valueOf(v).trim();
		if (s.isEmpty())
			return 0;
		try {
			if (s.matches("^[+-]?\\d+$"))
				return Integer.parseInt(s);
			return (int) Math.round(Double.parseDouble(s));
		} catch (Exception e) {
			return 0;
		}
	}

	private void putIfPresent(Map<String, Object> out, Map<String, Object> src, String key) {
		if (src.containsKey(key) && src.get(key) != null)
			out.put(key, src.get(key));
	}

	/* Không dùng – để nguyên signature */
	public List<Product> selectPublic(String flag, String cat, int limit) {
		return null;
	}
}
