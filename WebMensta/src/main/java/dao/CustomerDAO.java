package dao;

import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;

import entity.Customer;

public class CustomerDAO implements DAOInterface<Customer> {

    // ====== MAPPER ======
    private Customer mapCustomer(ResultSet rs) throws SQLException {
        Customer c = new Customer();
        c.setCustomerId(rs.getString("customer_id"));
        c.setCustomerName(rs.getString("customer_name"));
        c.setGender(rs.getString("gender"));
        Date sqlDate = rs.getDate("birth_date");
        if (sqlDate != null) c.setBirthDate(sqlDate.toLocalDate());
        c.setAddress(rs.getString("address"));
        c.setPhoneNumber(rs.getString("phone_number"));
        c.setEmail(rs.getString("email"));
        return c;
    }

    // ====== CRUD CƠ BẢN ======
    @Override
    public ArrayList<Customer> selectAll() {
        ArrayList<Customer> list = new ArrayList<>();
        String sql = "SELECT customer_id, customer_name, gender, birth_date, address, phone_number, email FROM customers";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql);
             ResultSet rs = st.executeQuery()) {
            while (rs.next()) list.add(mapCustomer(rs));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    @Override
    public Customer selectById(Customer t) {
        if (t == null || t.getCustomerId() == null) return null;
        return findById(t.getCustomerId());
    }

    // Tiện dụng: tìm theo id (String)
    public Customer findById(String customerId) {
        String sql = "SELECT customer_id, customer_name, gender, birth_date, address, phone_number, email " +
                     "FROM customers WHERE customer_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, customerId);
            try (ResultSet rs = st.executeQuery()) {
                if (rs.next()) return mapCustomer(rs);
            }
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    @Override
    public int insert(Customer t) {
        String sql = "INSERT INTO customers (customer_id, customer_name, gender, birth_date, address, phone_number, email) " +
                     "VALUES (?,?,?,?,?,?,?)";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getCustomerId());
            st.setString(2, t.getCustomerName());
            st.setString(3, t.getGender());
            LocalDate dob = t.getBirthDate();
            if (dob != null) st.setDate(4, Date.valueOf(dob)); else st.setNull(4, Types.DATE);
            st.setString(5, t.getAddress());
            st.setString(6, t.getPhoneNumber());
            st.setString(7, t.getEmail());
            return st.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
        return 0;
    }

    public int insert(Connection con, Customer t) throws SQLException {
        String sql = "INSERT INTO customers (customer_id, customer_name, gender, birth_date, address, phone_number, email) " +
                     "VALUES (?,?,?,?,?,?,?)";
        try (PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getCustomerId());
            st.setString(2, t.getCustomerName());
            st.setString(3, t.getGender());
            LocalDate dob = t.getBirthDate();
            if (dob != null) st.setDate(4, Date.valueOf(dob)); else st.setNull(4, Types.DATE);
            st.setString(5, t.getAddress());
            st.setString(6, t.getPhoneNumber());
            st.setString(7, t.getEmail());
            return st.executeUpdate();
        }
    }

    @Override
    public int insertAll(ArrayList<Customer> arr) {
        int c = 0; if (arr != null) for (Customer it : arr) c += insert(it); return c;
    }

    @Override
    public int delete(Customer t) {
        if (t == null || t.getCustomerId() == null) return 0;
        String sql = "DELETE FROM customers WHERE customer_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getCustomerId());
            return st.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
        return 0;
    }

    @Override
    public int deleteAll(ArrayList<Customer> arr) {
        int c = 0; if (arr != null) for (Customer it : arr) c += delete(it); return c;
    }

    @Override
    public int update(Customer t) {
        String sql = "UPDATE customers SET customer_name=?, gender=?, birth_date=?, address=?, phone_number=?, email=? " +
                     "WHERE customer_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, t.getCustomerName());
            st.setString(2, t.getGender());
            LocalDate dob = t.getBirthDate();
            if (dob != null) st.setDate(3, Date.valueOf(dob)); else st.setNull(3, Types.DATE);
            st.setString(4, t.getAddress());
            st.setString(5, t.getPhoneNumber());
            st.setString(6, t.getEmail());
            st.setString(7, t.getCustomerId());
            return st.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
        return 0;
    }

    // ====== Helpers ======
    public boolean existsCustomerId(String customerId) {
        String sql = "SELECT 1 FROM customers WHERE customer_id=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, customerId);
            try (ResultSet rs = st.executeQuery()) { return rs.next(); }
        } catch (SQLException e) { e.printStackTrace(); }
        return false;
    }

    public boolean existsEmail(String email) {
        String sql = "SELECT 1 FROM customers WHERE email=?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, email);
            try (ResultSet rs = st.executeQuery()) { return rs.next(); }
        } catch (SQLException e) { e.printStackTrace(); }
        return false;
    }

    // ====== Các hàm phục vụ /me ======

    /** Lấy Customer bằng accounts.account_id (String) */
    public Customer findByAccountId(String accId) {
        String sql =
            "SELECT c.customer_id, c.customer_name, c.gender, c.birth_date, c.address, c.phone_number, c.email " +
            "FROM customers c " +
            "JOIN accounts a ON a.customer_id = c.customer_id " +
            "WHERE a.account_id = ?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, accId);
            try (ResultSet rs = st.executeQuery()) {
                if (rs.next()) return mapCustomer(rs);
            }
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    /** Lấy Customer bằng accounts.username (String) */
    public Customer findByUsername(String username) {
        String sql =
            "SELECT c.customer_id, c.customer_name, c.gender, c.birth_date, c.address, c.phone_number, c.email " +
            "FROM customers c " +
            "JOIN accounts a ON a.customer_id = c.customer_id " +
            "WHERE a.username = ?";
        try (Connection con = JDBCUtil.getConnection();
             PreparedStatement st = con.prepareStatement(sql)) {
            st.setString(1, username);
            try (ResultSet rs = st.executeQuery()) {
                if (rs.next()) return mapCustomer(rs);
            }
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    // — Giữ lại để tránh lỗi compile cũ: chuyển int -> String và gọi hàm mới
    public Customer findByAccountId(int uid) {
        return findByAccountId(String.valueOf(uid));
    }
}
