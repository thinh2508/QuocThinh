package dao;
import dao.JDBCUtil;
import org.mindrot.jbcrypt.BCrypt;
import java.sql.*;

public class Admin {
  public static void main(String[] args) throws Exception {
    String username = "admin";
    String raw = "Admin@123"; // đổi nếu muốn
    String hash = BCrypt.hashpw(raw, BCrypt.gensalt(10));

    try (Connection con = JDBCUtil.getConnection()) {
      con.setAutoCommit(false);
      try {
        // upsert customers
        String custId = "C000001";
        try (PreparedStatement sel = con.prepareStatement("SELECT 1 FROM customers WHERE customer_id=?")) {
          sel.setString(1, custId);
          ResultSet rs = sel.executeQuery();
          if (!rs.next()) {
            try (PreparedStatement ins = con.prepareStatement(
                "INSERT INTO customers(customer_id, customer_name, gender, birth_date, address, phone_number, email) VALUES (?,?,?,?,?,?,?)")) {
              ins.setString(1, custId);
              ins.setString(2, "Administrator");
              ins.setString(3, "Khác");
              ins.setDate(4, java.sql.Date.valueOf("1999-01-01"));
              ins.setString(5, "System");
              ins.setString(6, "0999999999");
              ins.setString(7, "admin@myweb.local");
              ins.executeUpdate();
            }
          }
        }

        // upsert accounts
        String accId = "A000001";
        try (PreparedStatement sel = con.prepareStatement("SELECT 1 FROM accounts WHERE username=?")) {
          sel.setString(1, username);
          ResultSet rs = sel.executeQuery();
          if (rs.next()) {
            try (PreparedStatement upd = con.prepareStatement("UPDATE accounts SET password=?, role='admin' WHERE username=?")) {
              upd.setString(1, hash);
              upd.setString(2, username);
              upd.executeUpdate();
            }
          } else {
            try (PreparedStatement ins = con.prepareStatement(
                "INSERT INTO accounts(account_id, username, password, customer_id, role) VALUES (?,?,?,?, 'admin')")) {
              ins.setString(1, accId);
              ins.setString(2, username);
              ins.setString(3, hash);
              ins.setString(4, "C000001");
              ins.executeUpdate();
            }
          }
        }
        con.commit();
        System.out.println("Seed admin done.");
      } catch (Exception ex) {
        con.rollback();
        throw ex;
      }
    }
  }
}
