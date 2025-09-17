package controller.admin.api;

import controller.util.JsonUtil;
import dao.InvoiceDAO;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;
import java.util.*;

@WebServlet("/api/admin/invoices/*")
public class InvoiceAdminApi extends HttpServlet {
	private final InvoiceDAO dao = new InvoiceDAO();

	private void asJson(HttpServletResponse resp) {
		resp.setContentType("application/json; charset=UTF-8");
	}

	private int parseInt(String s, int d) {
		try {
			return Integer.parseInt(s);
		} catch (Exception e) {
			return d;
		}
	}

	private boolean isAdmin(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		HttpSession s = req.getSession(false);
		if (s == null || !"admin".equals(String.valueOf(s.getAttribute("role")))) {
			resp.setStatus(401);
			asJson(resp);
			JsonUtil.write(resp, Map.of("ok", false, "error", "UNAUTH"));
			return false;
		}
		return true;
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		if (!isAdmin(req, resp))
			return;

		String invoiceId = req.getParameter("id");
		if (invoiceId != null && !invoiceId.isBlank()) {
			Map<String, Object> inv = null;
			try {
				inv = dao.get(invoiceId);
			} catch (SQLException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}
			if (inv == null) {
				resp.setStatus(404);
				JsonUtil.write(resp, Map.of("ok", false));
				return;
			}
			try {
				inv.put("items", dao.items(invoiceId));
			} catch (SQLException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}
			JsonUtil.write(resp, Map.of("ok", true, "invoice", inv));
			return;
		}

		if ("day".equalsIgnoreCase(req.getParameter("stats"))) {
			String from = Optional.ofNullable(req.getParameter("from")).orElse("2000-01-01");
			String to = Optional.ofNullable(req.getParameter("to")).orElse("2099-12-31");
			try {
				var data = dao.statsByDay(from, to);
				JsonUtil.write(resp, Map.of("ok", true, "data", data));
			} catch (Exception e) {
				resp.setStatus(500);
				JsonUtil.write(resp, Map.of("ok", false, "error", "SERVER"));
			}
			return;
		}
		String q = Optional.ofNullable(req.getParameter("q")).orElse("");
		String status = Optional.ofNullable(req.getParameter("status")).orElse("");
		String from = Optional.ofNullable(req.getParameter("from")).orElse("2000-01-01");
		String to = Optional.ofNullable(req.getParameter("to")).orElse("2099-12-31");
		int page = parseInt(req.getParameter("page"), 1);
		int size = parseInt(req.getParameter("size"), 20);

		try {
			var res = dao.list(q, status, from, to, page, size); // <-- res.containsKey("rows")
			JsonUtil.write(resp, Map.of("ok", true, "result", res));
		} catch (Exception e) {
			resp.setStatus(500);
			JsonUtil.write(resp, Map.of("ok", false, "error", "SERVER"));
		}
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		asJson(resp);
		if (!isAdmin(req, resp))
			return;

		String orderId = Optional.ofNullable(req.getParameter("orderId")).orElse("").trim();
		if (orderId.isEmpty()) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", "missing_order_id"));
			return;
		}
		try {
			var inv = dao.issueFromOrder(orderId);
			JsonUtil.write(resp, Map.of("ok", true, "invoice", inv));
		} catch (RuntimeException ex) {
			resp.setStatus(400);
			JsonUtil.write(resp, Map.of("ok", false, "error", ex.getMessage()));
		} catch (SQLException e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		resp.setHeader("Access-Control-Allow-Origin", req.getHeader("Origin"));
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
		resp.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
	}
}
