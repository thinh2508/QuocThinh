package util;

import javax.servlet.*;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletRequestWrapper;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

@WebFilter(
    urlPatterns = "/*",
    dispatcherTypes = {
        DispatcherType.REQUEST, DispatcherType.FORWARD,
        DispatcherType.INCLUDE, DispatcherType.ERROR
    },
    asyncSupported = true
)
public class Utf8Fix implements Filter {

  private static boolean looksMojibake(String s) {
    return s != null && (s.contains("Ã") || s.contains("Â") || s.contains("áº") || s.contains("á»"));
  }

  private static String fix(String s) {
    if (s == null) return null;
    if (!looksMojibake(s)) return s;
    return new String(s.getBytes(StandardCharsets.ISO_8859_1), StandardCharsets.UTF_8);
  }

  private static final class ParamFixRequestWrapper extends HttpServletRequestWrapper {
    private Map<String, String[]> patched;

    ParamFixRequestWrapper(HttpServletRequest req) { super(req); }

    private void ensure() {
      if (patched != null) return;
      Map<String, String[]> src = super.getParameterMap();
      Map<String, String[]> out = new LinkedHashMap<>(src.size());
      for (Map.Entry<String, String[]> e : src.entrySet()) {
        String[] v = e.getValue();
        String[] w = new String[v.length];
        for (int i = 0; i < v.length; i++) w[i] = fix(v[i]);
        out.put(e.getKey(), w);
      }
      patched = out;
    }

    @Override public String getParameter(String name) {
      ensure();
      String[] v = patched.get(name);
      return (v == null || v.length == 0) ? null : v[0];
    }

    @Override public String[] getParameterValues(String name) {
      ensure();
      return patched.get(name);
    }

    @Override public Map<String, String[]> getParameterMap() {
      ensure();
      return Collections.unmodifiableMap(patched);
    }
  }

  @Override
  public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
      throws IOException, ServletException {
    try { request.setCharacterEncoding("UTF-8"); } catch (Exception ignore) {}
    response.setCharacterEncoding("UTF-8");

    if (request instanceof HttpServletRequest) {
      chain.doFilter(new ParamFixRequestWrapper((HttpServletRequest) request), response);
    } else {
      chain.doFilter(request, response);
    }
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
