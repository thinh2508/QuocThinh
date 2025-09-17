package controller;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import javax.servlet.*;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.sql.SQLIntegrityConstraintViolationException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import dao.AccountDAO;
import dao.CustomerDAO;
import service.RegisterService;
import util.MailUtil;

@WebServlet("/register")
public class RegisterServlet extends HttpServlet {
	private final RegisterService service = new RegisterService();
	private final AccountDAO accDao = new AccountDAO();
	private final CustomerDAO cusDao = new CustomerDAO();

	private static final ExecutorService MAIL_EXEC = Executors.newFixedThreadPool(2);

	private static String enc(String s) {
		return URLEncoder.encode(s, StandardCharsets.UTF_8);
	}

	private static String sv(String v) {
		return v == null ? "" : v.trim();
	}

	private static String appendParam(String url, String k, String v) {
		return url + (url.contains("?") ? "&" : "?") + k + "=" + enc(v);
	}

	private static String getRegisterUrl(HttpServletRequest req) {
		String ref = req.getHeader("Referer");
		if (ref != null && ref.contains("register.html")) {
			int q = ref.indexOf('?');
			return q >= 0 ? ref.substring(0, q) : ref;
		}
		return "http://localhost:5500/register.html";
	}

	private void redirectWithErrors(HttpServletResponse resp, HttpServletRequest req, String[][] fieldErrors,
			String globalMsg) throws IOException {
		StringBuilder url = new StringBuilder(getRegisterUrl(req)).append("?");
		if (fieldErrors != null) {
			for (String[] fe : fieldErrors) {
				if (fe != null && fe.length == 2 && fe[1] != null && !fe[1].isEmpty()) {
					url.append("e_").append(fe[0]).append("=").append(enc(fe[1])).append("&");
				}
			}
		}
		if (globalMsg != null && !globalMsg.isEmpty()) {
			url.append("e_global=").append(enc(globalMsg)).append("&");
		}
		String[] keep = { "username", "email", "tenkh", "namsinh", "diachi", "gioitinh", "sdt" };
		for (String k : keep) {
			String val = sv(req.getParameter(k));
			if (!val.isEmpty())
				url.append("v_").append(k).append("=").append(enc(val)).append("&");
		}
		if ("on".equalsIgnoreCase(req.getParameter("terms")))
			url.append("v_terms=on&");
		resp.sendRedirect(url.toString());
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		req.setCharacterEncoding("UTF-8");

		String username = sv(req.getParameter("username"));
		String password = sv(req.getParameter("password"));
		String confirm = sv(req.getParameter("confirmPassword"));
		String email = sv(req.getParameter("email"));
		String fullName = sv(req.getParameter("tenkh"));
		String dobStr = sv(req.getParameter("namsinh"));
		String address = sv(req.getParameter("diachi"));
		String gender = sv(req.getParameter("gioitinh"));
		String phone = sv(req.getParameter("sdt"));
		String terms = sv(req.getParameter("terms"));

		String redirect = sv(req.getParameter("redirect"));
		if (redirect.isEmpty())
			redirect = "http://localhost:5500/login.html";

		if (!"on".equalsIgnoreCase(terms)) {
			redirectWithErrors(resp, req, new String[][] { { "terms", "Bạn cần đồng ý điều khoản để tiếp tục." } },
					null);
			return;
		}
		if (username.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "username", "Vui lòng nhập tên đăng nhập" } }, null);
			return;
		}
		if (password.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "password", "Vui lòng nhập mật khẩu" } }, null);
			return;
		}
		if (!password.equals(confirm)) {
			redirectWithErrors(resp, req, new String[][] { { "confirmPassword", "Mật khẩu xác nhận không khớp." } },
					null);
			return;
		}
		if (email.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "email", "Vui lòng nhập email" } }, null);
			return;
		}
		if (fullName.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "tenkh", "Vui lòng nhập họ tên" } }, null);
			return;
		}
		if (dobStr.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "namsinh", "Vui lòng chọn ngày sinh" } }, null);
			return;
		}
		if (address.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "diachi", "Vui lòng nhập địa chỉ" } }, null);
			return;
		}
		if (gender.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "gioitinh", "Vui lòng chọn giới tính" } }, null);
			return;
		}
		if (phone.isEmpty()) {
			redirectWithErrors(resp, req, new String[][] { { "sdt", "Vui lòng nhập số điện thoại" } }, null);
			return;
		}

		java.time.LocalDate dob;
		try {
			dob = java.time.LocalDate.parse(dobStr);
		} catch (java.time.format.DateTimeParseException ex) {
			redirectWithErrors(resp, req, new String[][] { { "namsinh", "Ngày sinh không hợp lệ (yyyy-MM-dd)." } },
					null);
			return;
		}

		if (accDao.existsUsername(username)) {
			redirectWithErrors(resp, req, new String[][] { { "username", "Tên đăng nhập đã tồn tại" } }, null);
			return;
		}
		if (cusDao.existsEmail(email)) {
			redirectWithErrors(resp, req, new String[][] { { "email", "Email đã được sử dụng" } }, null);
			return;
		}

		try {
			service.register(username, password, fullName, gender, dob, address, phone, email);

			String siteUrl = "http://localhost:5500/index.html";

			String loginUrl = "http://localhost:5500/login.html";
			String target = appendParam(redirect.isEmpty() ? loginUrl : redirect, "registered", "1");
			target = appendParam(target, "u", username);

			MAIL_EXEC.submit(() -> {
				try {
					String html = MailUtil.buildWelcomeHtml(username, siteUrl);
					MailUtil.sendHtml(email, "Đăng ký thành công - WebMensta", html);
				} catch (Exception mailEx) {
					mailEx.printStackTrace(); // xem log server + file mail-debug.log
				}
			});

			resp.sendRedirect(target);
		} catch (SQLIntegrityConstraintViolationException dup) {
			String msg = dup.getMessage();
			if (msg != null && msg.contains("uk_customers_email")) {
				redirectWithErrors(resp, req, new String[][] { { "email", "Email đã được sử dụng" } }, null);
			} else if (msg != null && msg.contains("uk_accounts_username")) {
				redirectWithErrors(resp, req, new String[][] { { "username", "Tên đăng nhập đã tồn tại" } }, null);
			} else {
				redirectWithErrors(resp, req, null, "Dữ liệu trùng lặp, vui lòng kiểm tra lại.");
			}
		} catch (Exception e) {
			e.printStackTrace();
			redirectWithErrors(resp, req, null, "Đăng ký thất bại: " + e.getMessage());
		}
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		resp.sendRedirect("http://localhost:5500/register.html");
	}
}
