package controller.admin.api;

import controller.util.JsonUtil;
import dao.RevenueDAO;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;

@WebServlet("/api/admin/revenue")
public class RevenueAdminApi extends HttpServlet {
  private final RevenueDAO dao = new RevenueDAO();

  private boolean isAdmin(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    HttpSession s = req.getSession(false);
    if (s == null || !"admin".equals(String.valueOf(s.getAttribute("role")))) {
      resp.setStatus(401);
      JsonUtil.write(resp, Map.of("ok", false, "error", "UNAUTH"));
      return false;
    }
    return true;
  }

  @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    if (!isAdmin(req, resp)) return;

    String from = Optional.ofNullable(req.getParameter("from")).orElse(java.time.LocalDate.now().minusMonths(1).toString());
    String to   = Optional.ofNullable(req.getParameter("to")).orElse(java.time.LocalDate.now().toString());
    String group= Optional.ofNullable(req.getParameter("group")).orElse("day");

    Map<String,Object> out = new LinkedHashMap<>();
    out.put("ok", true);
    out.put("from", from);
    out.put("to", to);
    out.put("kpi", dao.kpi(from, to));
    out.put("series", "month".equalsIgnoreCase(group) ? dao.byMonth(from, to) : dao.byDay(from, to));

    JsonUtil.write(resp, out);
  }
}
