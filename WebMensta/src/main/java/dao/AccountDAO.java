package dao;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

import entity.Account;
import entity.AccountView; // nếu bạn để ở entity.AccountView thì đổi import này

public class AccountDAO implements DAOInterface<Account> {

	@Override
	public ArrayList<Account> selectAll() {
		ArrayList<Account> list = new ArrayList<>();
		final String sql = "SELECT account_id, username, password, customer_id, role FROM accounts";
		try (Connection con = JDBCUtil.getConnection();
				PreparedStatement st = con.prepareStatement(sql);
				ResultSet rs = st.executeQuery()) {
			while (rs.next()) {
				Account a = new Account();
				a.setAccountId(rs.getString("account_id"));
				a.setUsername(rs.getString("username"));
				a.setPassword(rs.getString("password"));
				a.setCustomerId(rs.getString("customer_id"));
				a.setRole(rs.getString("role"));
				list.add(a);
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return list;
	}

	@Override
	public Account selectById(Account t) {
		if (t == null || t.getAccountId() == null)
			return null;
		return findByAccountId(t.getAccountId());
	}

	public Account findByAccountId(String accountId) {
		final String sql = "SELECT account_id, username, password, customer_id, role FROM accounts WHERE account_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, accountId);
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next()) {
					Account a = new Account();
					a.setAccountId(rs.getString("account_id"));
					a.setUsername(rs.getString("username"));
					a.setPassword(rs.getString("password"));
					a.setCustomerId(rs.getString("customer_id"));
					a.setRole(rs.getString("role"));
					return a;
				}
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return null;
	}

	@Override
	public int insert(Account t) {

		final String sql = "INSERT INTO accounts (account_id, username, password, customer_id, role) VALUES (?,?,?,?,?)";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getAccountId());
			st.setString(2, t.getUsername());
			st.setString(3, t.getPassword());
			st.setString(4, t.getCustomerId());
			st.setString(5, t.getRole());
			return st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return 0;
	}

	public int insert(Connection con, Account t) throws SQLException {
		final String sql = "INSERT INTO accounts (account_id, username, password, customer_id, role) VALUES (?,?,?,?,?)";
		try (PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getAccountId());
			st.setString(2, t.getUsername());
			st.setString(3, t.getPassword());
			st.setString(4, t.getCustomerId());
			st.setString(5, t.getRole());
			return st.executeUpdate();
		}
	}

	@Override
	public int insertAll(ArrayList<Account> arr) {
		int c = 0;
		if (arr != null)
			for (Account it : arr)
				c += insert(it);
		return c;
	}

	@Override
	public int delete(Account t) {
		if (t == null || t.getAccountId() == null)
			return 0;
		final String sql = "DELETE FROM accounts WHERE account_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getAccountId());
			return st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return 0;
	}

	@Override
	public int deleteAll(ArrayList<Account> arr) {
		int c = 0;
		if (arr != null)
			for (Account it : arr)
				c += delete(it);
		return c;
	}

	@Override
	public int update(Account t) {
		final String sql = "UPDATE accounts SET username=?, password=?, customer_id=?, role=? WHERE account_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, t.getUsername());
			st.setString(2, t.getPassword());
			st.setString(3, t.getCustomerId());
			st.setString(4, t.getRole());
			st.setString(5, t.getAccountId());
			return st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return 0;
	}

	public int updatePasswordById(String accountId, String hashed) throws SQLException {
		final String sql = "UPDATE accounts SET password=? WHERE account_id=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, hashed);
			st.setString(2, accountId);
			return st.executeUpdate();
		}
	}

	@Deprecated
	public Account findById(int uid) {
		return null;
	}

	public boolean existsUsername(String username) {
		final String sql = "SELECT 1 FROM accounts WHERE username=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, username);
			try (ResultSet rs = st.executeQuery()) {
				return rs.next();
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return false;
	}

	public Account selectByUsername(String username) {
		final String sql = "SELECT account_id, username, password, customer_id, role FROM accounts WHERE username=?";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, username);
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next()) {
					Account a = new Account();
					a.setAccountId(rs.getString("account_id"));
					a.setUsername(rs.getString("username"));
					a.setPassword(rs.getString("password"));
					a.setCustomerId(rs.getString("customer_id"));
					a.setRole(rs.getString("role"));
					return a;
				}
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return null;
	}

	public int updatePartial(Account t) {
		boolean changePw = t.getPassword() != null && !t.getPassword().isBlank();
		final String sql = changePw
				? "UPDATE accounts SET username=?, password=?, customer_id=?, role=? WHERE account_id=?"
				: "UPDATE accounts SET username=?, customer_id=?, role=? WHERE account_id=?";

		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			int i = 1;
			st.setString(i++, t.getUsername());
			if (changePw)
				st.setString(i++, t.getPassword());
			st.setString(i++, t.getCustomerId());
			st.setString(i++, t.getRole());
			st.setString(i, t.getAccountId());
			return st.executeUpdate();
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return 0;
	}

	public List<AccountView> listForAdmin() {
		final String sql = "SELECT a.account_id, a.username, a.role, a.customer_id, "
				+ "       c.customer_name, c.email " + "FROM accounts a "
				+ "LEFT JOIN customers c ON c.customer_id = a.customer_id " + "ORDER BY a.id DESC";

		ArrayList<AccountView> list = new ArrayList<>();
		try (Connection con = JDBCUtil.getConnection();
				PreparedStatement st = con.prepareStatement(sql);
				ResultSet rs = st.executeQuery()) {
			while (rs.next())
				list.add(mapView(rs));
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return list;
	}

	public List<AccountView> searchForAdmin(String q) {
		if (q == null)
			q = "";
		String like = "%" + q.trim().toLowerCase() + "%";
		final String sql = "SELECT a.account_id, a.username, a.role, a.customer_id, "
				+ "       c.customer_name, c.email " + "FROM accounts a "
				+ "LEFT JOIN customers c ON c.customer_id = a.customer_id " + "WHERE LOWER(a.username)   LIKE ? "
				+ "   OR LOWER(a.account_id) LIKE ? " + "   OR LOWER(a.customer_id)LIKE ? "
				+ "   OR LOWER(c.email)      LIKE ? " + "ORDER BY a.id DESC";

		ArrayList<AccountView> list = new ArrayList<>();
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, like);
			st.setString(2, like);
			st.setString(3, like);
			st.setString(4, like);
			try (ResultSet rs = st.executeQuery()) {
				while (rs.next())
					list.add(mapView(rs));
			}
		} catch (SQLException e) {
			e.printStackTrace();
		}
		return list;
	}

	private AccountView mapView(ResultSet rs) throws SQLException {
		AccountView v = new AccountView();
		v.setAccountId(rs.getString("account_id"));
		v.setUsername(rs.getString("username"));
		v.setRole(rs.getString("role"));
		v.setCustomerId(rs.getString("customer_id"));
		v.setCustomerName(rs.getString("customer_name"));
		v.setEmail(rs.getString("email"));
		return v;
	}
}
