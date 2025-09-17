package dao;

import java.sql.*;
import java.util.ArrayList;
import entity.Category;

// Assumes DAOInterface<T> and JDBCUtil exist in the same package.
public class CategoryDAO implements DAOInterface<Category> {
	@Override
	public ArrayList<Category> selectAll() {
		ArrayList<Category> list = new ArrayList<>();
		String sql = "SELECT category_code, category_name, description FROM categories";
		try (Connection con = JDBCUtil.getConnection();
				PreparedStatement st = con.prepareStatement(sql);
				ResultSet rs = st.executeQuery()) {
			while (rs.next()) {
				Category c = new Category();
				c.setCategoryCode(rs.getString("category_code"));
				c.setCategoryName(rs.getString("category_name"));
				c.setDescription(rs.getString("description"));
				list.add(c);
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return list;
	}

	@Override
	public Category selectById(Category t) {
		Category c = null;
		String sql = "SELECT category_code, category_name, description FROM categories WHERE category_code=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getCategoryCode());
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next()) {
					c = new Category();
					c.setCategoryCode(rs.getString("category_code"));
					c.setCategoryName(rs.getString("category_name"));
					c.setDescription(rs.getString("description"));
				}
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return c;
	}

	@Override
	public int insert(Category t) {
		String sql = "INSERT INTO categories (category_code, category_name, description) VALUES (?,?,?)";
		int n = 0;
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getCategoryCode());
			st.setString(2, t.getCategoryName());
			st.setString(3, t.getDescription());
			n = st.executeUpdate();
		} catch (SQLException e) {
			throw new RuntimeException(e); 
		}
		return n;
	}

	@Override
	public int insertAll(ArrayList<Category> arr) {
		int c = 0;
		for (Category it : arr)
			c += insert(it);
		return c;
	}

	@Override
	public int delete(Category t) {
		String sql = "DELETE FROM categories WHERE category_code=?";
		int n = 0;
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getCategoryCode());
			n = st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return n;
	}

	@Override
	public int deleteAll(ArrayList<Category> arr) {
		int c = 0;
		for (Category it : arr)
			c += delete(it);
		return c;
	}

	@Override
	public int update(Category t) {
		String sql = "UPDATE categories SET category_name=?, description=? WHERE category_code=?";
		int n = 0;
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getCategoryName());
			st.setString(2, t.getDescription());
			st.setString(3, t.getCategoryCode());
			n = st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return n;
	}

	public ArrayList<Category> search(String keyword) {
		ArrayList<Category> list = new ArrayList<>();
		String sql = "SELECT category_code, category_name, description " + "FROM categories "
				+ "WHERE category_code LIKE ? OR category_name LIKE ? " + "ORDER BY category_name";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			String pat = "%" + keyword + "%";
			st.setString(1, pat);
			st.setString(2, pat);
			try (ResultSet rs = st.executeQuery()) {
				while (rs.next()) {
					Category c = new Category();
					c.setCategoryCode(rs.getString("category_code"));
					c.setCategoryName(rs.getString("category_name"));
					c.setDescription(rs.getString("description"));
					list.add(c);
				}
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return list;
	}

	public String generateNextCode() {
		String sql = "SELECT COALESCE(MAX(CAST(SUBSTRING(category_code, 4) AS UNSIGNED)),0) "
				+ "FROM categories WHERE category_code LIKE 'CAT%'";
		int max = 0;
		try (Connection con = JDBCUtil.getConnection();
				PreparedStatement st = con.prepareStatement(sql);
				ResultSet rs = st.executeQuery()) {
			if (rs.next())
				max = rs.getInt(1);
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return String.format("CAT%04d", max + 1); // CAT0001, CAT0002, ...
	}

	public int insertAutoCode(Category t) {
		if (t.getCategoryCode() == null || t.getCategoryCode().isBlank()) {
			t.setCategoryCode(generateNextCode());
		}
		return insert(t); 
	}

}
