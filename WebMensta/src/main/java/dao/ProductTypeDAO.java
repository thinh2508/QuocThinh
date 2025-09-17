package dao;

import entity.ProductType;
import java.sql.*;
import java.util.*;

public class ProductTypeDAO implements DAOInterface<ProductType> {

    @Override
    public ArrayList<ProductType> selectAll() {
        ArrayList<ProductType> list = new ArrayList<>();
        String sql = "SELECT type_id, type_name, category_code, sort_order FROM product_types";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql);
             ResultSet rs = st.executeQuery()) {
            while (rs.next()) {
                ProductType t = new ProductType();
                t.setTypeId(rs.getString("type_id"));
                t.setTypeName(rs.getString("type_name"));
                t.setCategoryCode(rs.getString("category_code"));
                int sort = rs.getInt("sort_order");
                if (rs.wasNull()) sort = 0;
                t.setSortOrder(sort);
                list.add(t);
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return list;
    }

    /** Lấy các loại theo mã danh mục (sắp xếp theo sort_order, rồi theo tên) */
    public List<ProductType> selectByCategoryCode(String categoryCode) {
        String sql =
            "SELECT type_id, type_name, category_code, sort_order " +
            "FROM product_types " +
            "WHERE category_code = ? " +
            "ORDER BY sort_order ASC, type_name ASC";
        List<ProductType> list = new ArrayList<>();
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, categoryCode);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    ProductType t = new ProductType();
                    t.setTypeId(rs.getString("type_id"));
                    t.setTypeName(rs.getString("type_name"));
                    t.setCategoryCode(rs.getString("category_code"));
                    t.setSortOrder(rs.getInt("sort_order"));
                    list.add(t);
                }
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return list;
    }

    @Override
    public ProductType selectById(ProductType t) {
        ProductType r = null;
        String sql = "SELECT type_id, type_name, category_code, sort_order FROM product_types WHERE type_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getTypeId());
            try (ResultSet rs = st.executeQuery()) {
                if (rs.next()) {
                    r = new ProductType();
                    r.setTypeId(rs.getString("type_id"));
                    r.setTypeName(rs.getString("type_name"));
                    r.setCategoryCode(rs.getString("category_code"));
                    int sort = rs.getInt("sort_order");
                    if (rs.wasNull()) sort = 0;
                    r.setSortOrder(sort);
                }
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
        return r;
    }

    /** Giữ lại nếu code khác đang gọi theo tên cũ: delegate sang selectByCategoryCode */
    public List<ProductType> selectById(String categoryCode) {
        return selectByCategoryCode(categoryCode);
    }

    @Override
    public int insert(ProductType t) {
        String sql = "INSERT INTO product_types (type_id, type_name, category_code, sort_order) VALUES (?,?,?,?)";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getTypeId());
            st.setString(2, t.getTypeName());
            st.setString(3, t.getCategoryCode());
            st.setInt(4, t.getSortOrder());
            return st.executeUpdate();
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    public int insertAutoId(ProductType t) {
        try (Connection con = JDBCUtil.getConnection()) {
            if (t.getTypeId() == null || t.getTypeId().isBlank()) {
                t.setTypeId(generateNextTypeId(con, t.getCategoryCode()));
            }
            String sql = "INSERT INTO product_types (type_id, type_name, category_code, sort_order) VALUES (?,?,?,?)";
            try (PreparedStatement st = con.prepareStatement(sql)) {
                st.setString(1, t.getTypeId());
                st.setString(2, t.getTypeName());
                st.setString(3, t.getCategoryCode());
                st.setInt(4, t.getSortOrder());
                return st.executeUpdate();
            }
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    private String generateNextTypeId(Connection con, String categoryCode) throws SQLException {
        String prefix = (categoryCode == null || categoryCode.isBlank()) ? "PT" : categoryCode.trim().toUpperCase();
        String sql = "SELECT MAX(CAST(SUBSTRING(type_id, ?+1) AS UNSIGNED)) AS mx " +
                     "FROM product_types WHERE type_id LIKE CONCAT(?, '%')";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, prefix.length());
            ps.setString(2, prefix);
            try (ResultSet rs = ps.executeQuery()) {
                int next = 1;
                if (rs.next()) next = Math.max(1, rs.getInt("mx") + 1);
                return prefix + String.format("%03d", next);
            }
        }
    }

    @Override
    public int insertAll(ArrayList<ProductType> arr) {
        int c = 0; for (ProductType it : arr) c += insertAutoId(it); return c;
    }

    @Override
    public int delete(ProductType t) {
        String sql = "DELETE FROM product_types WHERE type_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getTypeId());
            return st.executeUpdate();
        } catch (SQLException e) { throw new RuntimeException(e); }
    }

    @Override
    public int deleteAll(ArrayList<ProductType> arr) {
        int c = 0; for (ProductType it : arr) c += delete(it); return c;
    }

    @Override
    public int update(ProductType t) {
        String sql = "UPDATE product_types SET type_name=?, category_code=?, sort_order=? WHERE type_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getTypeName());
            st.setString(2, t.getCategoryCode());
            st.setInt(3, t.getSortOrder());
            st.setString(4, t.getTypeId());
            return st.executeUpdate();
        } catch (SQLException e) { throw new RuntimeException(e); }
    }
}
