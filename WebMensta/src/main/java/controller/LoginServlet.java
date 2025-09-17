package controller;

import dao.AccountDAO;
import entity.Account;
import org.mindrot.jbcrypt.BCrypt;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@WebServlet("/login")
public class LoginServlet extends HttpServlet {
	private final AccountDAO accountDAO = new AccountDAO();

	private static String enc(String s) {
		try {
			return URLEncoder.encode(s == null ? "" : s, StandardCharsets.UTF_8.toString());
		} catch (Exception e) {
			return s;
		}
	}

	private static String nvl(String s) {
		return (s == null) ? "" : s.trim();
	}

	private static String originFrom(String url) {
		int p = url.indexOf("://");
		if (p < 0)
			return null;
		int st = p + 3, sl = url.indexOf('/', st);
		return (sl > 0) ? url.substring(0, sl) : url;
	}

	private static String stripPublic(String u) {
		if (u.endsWith("/"))
			u = u.substring(0, u.length() - 1);
		if (u.toLowerCase().endsWith("/public"))
			u = u.substring(0, u.length() - 7);
		return u;
	}

	private static String resolveFrontBase(HttpServletRequest req) {
		String b = nvl(req.getParameter("base_public"));
		if (!b.isEmpty())
			return stripPublic(b);
		String ref = nvl(req.getHeader("Referer"));
		String o = ref.isEmpty() ? null : originFrom(ref);
		return (o != null) ? o : "http://localhost:5500";
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		req.setCharacterEncoding("UTF-8");
		final String FRONT_BASE = resolveFrontBase(req);

		String username = nvl(req.getParameter("username"));
		String password = nvl(req.getParameter("password"));
		String redirect = nvl(req.getParameter("redirect"));
		if (redirect.isEmpty())
			redirect = FRONT_BASE + "/index.html";

		Account a = accountDAO.selectByUsername(username);

		boolean ok = false;
		if (a != null && a.getPassword() != null) {
			String db = a.getPassword();
			ok = db.startsWith("$2") ? BCrypt.checkpw(password, db) : password.equals(db);
		}
		if (!ok) {
			resp.sendRedirect(FRONT_BASE + "/login.html?error=" + enc("Tên đăng nhập hoặc mật khẩu không đúng!") + "&u="
					+ enc(username));
			return;
		}

		HttpSession ss = req.getSession(true);
		ss.setAttribute("username", a.getUsername());
		ss.setAttribute("role", a.getRole());
		ss.setAttribute("customerId", a.getCustomerId());

		ss.setMaxInactiveInterval(3600);

		String ctx = req.getContextPath();
		if (ctx == null || ctx.isEmpty())
			ctx = "/WebMensta";
		String jsid = ss.getId();
		resp.addHeader("Set-Cookie", "JSESSIONID=" + jsid + "; Path=" + ctx + "; HttpOnly; SameSite=None; Secure");

		String dest = "admin".equalsIgnoreCase(a.getRole()) ? (FRONT_BASE + "/admin/index.html") : redirect;
		dest = dest + (dest.contains("?") ? "&" : "?") + "login=1";

		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("text/html; charset=UTF-8");
		resp.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
		String safeDest = dest.replace("'", "\\'");
		String html = "<!doctype html><html><head><meta charset='utf-8'/>"
				+ "<meta http-equiv='refresh' content='0;url=" + dest + "'/>" + "</head><body>"
				+ "<script>location.replace('" + safeDest + "');</script>" + "<noscript><a href='" + dest
				+ "'>Tiếp tục</a></noscript>" + "</body></html>";
		resp.getWriter().write(html);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		resp.sendRedirect(resolveFrontBase(req) + "/login.html");
	}
}
