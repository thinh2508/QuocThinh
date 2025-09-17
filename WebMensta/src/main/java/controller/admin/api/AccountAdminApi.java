package controller.admin.api;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import dao.AccountDAO;
import dao.CustomerDAO;
import entity.Account;
import entity.AccountView;
import org.mindrot.jbcrypt.BCrypt;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

@WebServlet(name = "AccountAdminApi", urlPatterns = { "/api/admin/accounts/*" })
public class AccountAdminApi extends HttpServlet {
	private final Gson gson = new GsonBuilder().disableHtmlEscaping().create();
	private final AccountDAO accountDAO = new AccountDAO();
	private final CustomerDAO customerDAO = new CustomerDAO();

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		prep(resp);
		String q = opt(req.getParameter("q"));
		List<AccountView> data = q.isBlank() ? accountDAO.listForAdmin() : accountDAO.searchForAdmin(q);
		write(resp, Api.ok(data));
	}

	@Override
	protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		prep(resp);
		String path = opt(req.getPathInfo()); // "/A081607"
		String accountId = path.startsWith("/") ? path.substring(1) : path;
		if (accountId.isBlank()) {
			bad(resp, "Thiếu accountId trong URL");
			return;
		}

		Payload p = readBody(req);
		if (p == null || isBlank(p.username)) {
			bad(resp, "Thiếu dữ liệu bắt buộc (username)");
			return;
		}

		Account current = accountDAO.findByAccountId(accountId);
		if (current == null) {
			bad(resp, "Tài khoản không tồn tại");
			return;
		}

		Account accByUser = accountDAO.selectByUsername(p.username.trim());
		if (accByUser != null && !accountId.equals(accByUser.getAccountId())) {
			bad(resp, "Username đã tồn tại");
			return;
		}

		Account a = new Account();
		a.setAccountId(accountId);
		a.setUsername(p.username.trim());
		a.setCustomerId(current.getCustomerId()); // giữ nguyên
		a.setRole(isBlank(p.role) ? (current.getRole() == null ? "user" : current.getRole()) : p.role.trim());

		if (!isBlank(p.password))
			a.setPassword(BCrypt.hashpw(p.password, BCrypt.gensalt(10)));

		int n = accountDAO.updatePartial(a);
		if (n <= 0) {
			bad(resp, "Không thể cập nhật tài khoản");
			return;
		}

		var updated = accountDAO.searchForAdmin(accountId).stream().filter(it -> accountId.equals(it.getAccountId()))
				.findFirst().orElse(null);
		write(resp, Api.ok(updated));
	}

	private static class Api<T> {
		boolean success;
		String message;
		T data;

		Api(boolean s, String m, T d) {
			success = s;
			message = m;
			data = d;
		}

		static <T> Api<T> ok(T d) {
			return new Api<>(true, null, d);
		}

		static <T> Api<T> fail(String m) {
			return new Api<>(false, m, null);
		}
	}

	private static class Payload {
		public String username, password, role;
	} // customerId bỏ qua

	private void prep(HttpServletResponse resp) {
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
	}

	private void write(HttpServletResponse resp, Object body) throws IOException {
		resp.getWriter().write(gson.toJson(body));
	}

	private void bad(HttpServletResponse resp, String msg) throws IOException {
		resp.setStatus(400);
		write(resp, Api.fail(msg));
	}

	private Payload readBody(HttpServletRequest req) throws IOException {
		try (var br = req.getReader()) {
			String json = br.lines().collect(Collectors.joining("\n"));
			return gson.fromJson(json, Payload.class);
		}
	}

	private static String opt(String s) {
		return s == null ? "" : s;
	}

	private static boolean isBlank(String s) {
		return s == null || s.trim().isEmpty();
	}
}
