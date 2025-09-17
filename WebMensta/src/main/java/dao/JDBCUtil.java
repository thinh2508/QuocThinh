// dao/JDBCUtil.java
package dao;

import java.sql.*;

public final class JDBCUtil {
	private static final String DEFAULT_URL = "jdbc:mysql://localhost:3306/myweb" + "?useSSL=false"
			+ "&allowPublicKeyRetrieval=true" + "&useUnicode=true" + "&characterEncoding=utf8" // driver map OK sang
																								// utf8mb4
			+ "&connectionCollation=utf8mb4_general_ci" + "&serverTimezone=Asia/Ho_Chi_Minh"

			+ "&sessionVariables=" + "collation_connection=utf8mb4_general_ci," + "collation_server=utf8mb4_general_ci,"
			+ "collation_database=utf8mb4_general_ci," + "character_set_client=utf8mb4";

	private static final String DEFAULT_USER = "root";
	private static final String DEFAULT_PASSWORD = "";

	static {
		try {
			Class.forName("com.mysql.cj.jdbc.Driver");
		} catch (ClassNotFoundException e) {
			throw new RuntimeException("Thiếu MySQL Connector/J.", e);
		}
	}

	private JDBCUtil() {
	}

	public static Connection getConnection() throws SQLException {
		String url = System.getProperty("DB_URL", System.getenv().getOrDefault("DB_URL", DEFAULT_URL));
		String user = System.getProperty("DB_USER", System.getenv().getOrDefault("DB_USER", DEFAULT_USER));
		String pwd = System.getProperty("DB_PASSWORD", System.getenv().getOrDefault("DB_PASSWORD", DEFAULT_PASSWORD));
		Connection c = DriverManager.getConnection(url, user, pwd);
		// “dây an toàn” nếu JDBC bỏ qua sessionVariables trên
		try (Statement st = c.createStatement()) {
			st.execute("SET NAMES utf8mb4 COLLATE utf8mb4_general_ci");
		} catch (Exception ignore) {
		}
		return c;
	}

	public static void closeConnection(Connection con) {
		if (con != null)
			try {
				con.close();
			} catch (Exception ignored) {
			}
	}
}
