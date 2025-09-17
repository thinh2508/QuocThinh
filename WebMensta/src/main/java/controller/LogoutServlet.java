package controller;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;

@WebServlet("/logout")
public class LogoutServlet extends HttpServlet {

	private static String ctx(HttpServletRequest req) {
		String c = req.getContextPath();
		return (c == null || c.isEmpty()) ? "/WebMensta" : c;
	}

	private static void expireJsession(HttpServletRequest req, HttpServletResponse resp) {
		resp.addHeader("Set-Cookie", "JSESSIONID=; Path=" + ctx(req) + "; Max-Age=0; HttpOnly; SameSite=None; Secure");
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession s = req.getSession(false);
		if (s != null)
			s.invalidate();
		expireJsession(req, resp);

		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
		resp.getWriter().write("{\"success\":true}");
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession s = req.getSession(false);
		if (s != null)
			s.invalidate();
		expireJsession(req, resp);

		String front = "http://localhost:5500/index.html";
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("text/html; charset=UTF-8");
		resp.getWriter().write("<!doctype html><meta charset='utf-8'/>" + "<meta http-equiv='refresh' content='0;url="
				+ front + "'/>" + "<script>location.replace('" + front.replace("'", "\\'") + "');</script>");
	}
}
