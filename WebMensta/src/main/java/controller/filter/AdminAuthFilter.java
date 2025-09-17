package controller.filter;

import javax.servlet.*;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.*;
import java.io.IOException;

@WebFilter("/api/admin/*")
public class AdminAuthFilter implements Filter {
	private void allow(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if ("http://localhost:5500".equals(origin)) {
			resp.setHeader("Access-Control-Allow-Origin", origin);
			resp.setHeader("Access-Control-Allow-Credentials", "true");
			resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
			resp.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
		}
	}

	@Override
	public void doFilter(ServletRequest rq, ServletResponse rs, FilterChain chain)
			throws IOException, ServletException {
		HttpServletRequest req = (HttpServletRequest) rq;
		HttpServletResponse resp = (HttpServletResponse) rs;

		if ("OPTIONS".equalsIgnoreCase(req.getMethod())) { // preflight
			allow(req, resp);
			resp.setStatus(204);
			return;
		}

		HttpSession s = req.getSession(false);
		String role = (s == null) ? null : (String) s.getAttribute("role");
		if (!"admin".equalsIgnoreCase(role)) {
			allow(req, resp);
			resp.setStatus(401);
			resp.setContentType("application/json;charset=UTF-8");
			resp.getWriter().write("{\"error\":\"UNAUTH\"}");
			return;
		}
		allow(req, resp);
		chain.doFilter(req, resp);
	}

	@Override
	public void destroy() {
		// TODO Auto-generated method stub

	}

	@Override
	public void init(FilterConfig filterConfig) throws ServletException {
		// TODO Auto-generated method stub

	}
}
