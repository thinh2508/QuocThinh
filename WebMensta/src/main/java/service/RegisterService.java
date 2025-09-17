package service;

import dao.AccountDAO;
import dao.CustomerDAO;
import dao.JDBCUtil;
import entity.Account;
import entity.Customer;

import java.sql.Connection;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.concurrent.ThreadLocalRandom;

import org.mindrot.jbcrypt.BCrypt;

public class RegisterService {
  private final AccountDAO accountDAO = new AccountDAO();
  private final CustomerDAO customerDAO = new CustomerDAO();

  private static String nextId(String prefix) {
    int n = ThreadLocalRandom.current().nextInt(0, 1_000_000);
    return prefix + String.format("%06d", n); 
  }

  public void register(
      String username, String rawPassword,
      String fullName, String gender, LocalDate birthDate,
      String address, String phone, String email
  ) throws SQLException {

    String customerId = nextId("C");
    String accountId  = nextId("A");

    String hash = BCrypt.hashpw(rawPassword, BCrypt.gensalt(10));

    Customer c = new Customer(customerId, fullName, gender, birthDate, address, phone, email);
    Account  a = new Account(accountId, username, hash, customerId, "user");

    try (Connection con = JDBCUtil.getConnection()) {
      con.setAutoCommit(false);
      try {
        accountDAO.insert(con, a);    

        con.commit();
      } catch (SQLException e) {
        con.rollback();
        throw e;
      } finally {
        con.setAutoCommit(true);
      }
    }
  }
}
