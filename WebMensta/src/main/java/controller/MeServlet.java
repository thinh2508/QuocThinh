package controller;

import dao.AccountDAO;
import dao.CustomerDAO;
import entity.Account;
import entity.Customer;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;

@WebServlet("/me")
public class MeServlet extends HttpServlet {

	private final AccountDAO accountDAO = new AccountDAO();
	private final CustomerDAO customerDAO = new CustomerDAO();

	private static String s(Object o) {
		return o == null ? "" : String.valueOf(o);
	}

	private static String esc(String v) {
		if (v == null)
			return "";
		return v.replace("\\", "\\\\").replace("\"", "\\\"");
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
		resp.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");

		try {
			HttpSession ss = req.getSession(false);
			if (ss == null) {
				resp.getWriter().write("{\"authenticated\":false}");
				return;
			}

			String username = s(ss.getAttribute("username"));
			String role = s(ss.getAttribute("role"));
			String customerId = s(ss.getAttribute("customerId")); // được set ở LoginServlet

			if (username.isBlank()) {
				resp.getWriter().write("{\"authenticated\":false}");
				return;
			}

			Account acc = null;
			try {
				acc = accountDAO.selectByUsername(username);
			} catch (Exception ignore) {
			}
			if (acc != null) {
				if (role.isBlank())
					role = s(acc.getRole());
				if (customerId.isBlank())
					customerId = s(acc.getCustomerId());
			}

			Customer cus = null;
			try {
				if (!customerId.isBlank()) {
					cus = customerDAO.findById(customerId); // dùng customer_id trực tiếp
				}
				if (cus == null && acc != null && acc.getAccountId() != null) {
					cus = customerDAO.findByAccountId(acc.getAccountId()); // join qua accounts.account_id
				}
				if (cus == null) {
					cus = customerDAO.findByUsername(username); // join qua accounts.username
				}
			} catch (Exception ignore) {
			}

			if (ss != null) {
				if ((customerId == null || customerId.isBlank())) {
					if (acc != null && acc.getCustomerId() != null) {
						customerId = String.valueOf(acc.getCustomerId());
						ss.setAttribute("customerId", customerId);
					} else if (cus != null && cus.getCustomerId() != null) {
						customerId = String.valueOf(cus.getCustomerId());
						ss.setAttribute("customerId", customerId);
					}
				}
				if ((role == null || role.isBlank()) && acc != null && acc.getRole() != null) {
					role = String.valueOf(acc.getRole());
					ss.setAttribute("role", role);
				}
			}

			String email = cus != null ? s(cus.getEmail()) : "";
			String fullName = cus != null ? s(cus.getCustomerName()) : "";
			String gender = cus != null ? s(cus.getGender()) : "";
			String phone = cus != null ? s(cus.getPhoneNumber()) : "";
			String address = cus != null ? s(cus.getAddress()) : "";
			String dob = (cus != null && cus.getBirthDate() != null) ? s(cus.getBirthDate()) : "";

			String json = "{" + "\"authenticated\":true," + "\"username\":\"" + esc(username) + "\"," + "\"role\":\""
					+ esc(role) + "\"," + "\"customerId\":\"" + esc(customerId) + "\"," + "\"email\":\"" + esc(email)
					+ "\"," + "\"fullName\":\"" + esc(fullName) + "\"," + "\"gender\":\"" + esc(gender) + "\","
					+ "\"phone\":\"" + esc(phone) + "\"," + "\"address\":\"" + esc(address) + "\"," + "\"dob\":\""
					+ esc(dob) + "\"" + "}";

			resp.getWriter().write(json);
		} catch (Exception ex) {
			ex.printStackTrace();
			resp.getWriter().write("{\"authenticated\":false}");
		}
	}
}
