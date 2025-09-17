package controller.filter;

import javax.servlet.*;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.Set;

@WebFilter("/*")
public class CorsFilter implements Filter {

	private static final Set<String> ALLOWED_ORIGINS = Set.of("http://localhost:5500", "http://127.0.0.1:5500");

	private static boolean applyCors(HttpServletRequest req, HttpServletResponse res) {
		String origin = req.getHeader("Origin");
		if (origin != null && ALLOWED_ORIGINS.contains(origin)) {
			res.setHeader("Access-Control-Allow-Origin", origin);
			res.setHeader("Vary", "Origin");
			res.setHeader("Access-Control-Allow-Credentials", "true");
			res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Requested-With, Authorization");
			res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
			res.setHeader("Access-Control-Max-Age", "86400");
			return true;
		}
		return false;
	}

	@Override
	public void doFilter(ServletRequest rq, ServletResponse rs, FilterChain chain)
			throws IOException, ServletException {
		HttpServletRequest req = (HttpServletRequest) rq;
		HttpServletResponse res = (HttpServletResponse) rs;

		HttpServletResponseWrapper wrapped = new HttpServletResponseWrapper(res) {
			@Override
			public void addHeader(String name, String value) {
				if ("Set-Cookie".equalsIgnoreCase(name) && value != null && value.startsWith("JSESSIONID")) {
					String v = value;
					if (!v.toLowerCase().contains("samesite"))
						v += "; SameSite=None";
					if (!v.toLowerCase().contains("secure"))
						v += "; Secure"; // cần HTTPS
					super.addHeader(name, v);
					return;
				}
				super.addHeader(name, value);
			}

			@Override
			public void setHeader(String name, String value) {
				if ("Set-Cookie".equalsIgnoreCase(name) && value != null && value.startsWith("JSESSIONID")) {
					String v = value;
					if (!v.toLowerCase().contains("samesite"))
						v += "; SameSite=None";
					if (!v.toLowerCase().contains("secure"))
						v += "; Secure";
					super.setHeader(name, v);
					return;
				}
				super.setHeader(name, value);
			}
		};

		applyCors(req, wrapped);

		if ("OPTIONS".equalsIgnoreCase(req.getMethod())) {
			wrapped.setStatus(HttpServletResponse.SC_NO_CONTENT);
			return;
		}

		chain.doFilter(req, wrapped);
	}

	@Override
	public void init(FilterConfig filterConfig) {
	}

	@Override
	public void destroy() {
	}
}
