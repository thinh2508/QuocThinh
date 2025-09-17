package controller.publicapi;

import controller.util.JsonUtil;
import dao.OrderDAO;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.Map;

@WebServlet("/api/orders/cancel")
public class OrderCancelApi extends HttpServlet {
	private final OrderDAO dao = new OrderDAO();

	private void asJson(HttpServletResponse resp) {
		resp.setContentType("application/json; charset=UTF-8");
	}

	private void cors(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin != null)
			resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
		resp.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
	}

	private String customerIdFromSession(HttpServletRequest req) {
		HttpSession s = req.getSession(false);
		Object v = s == null ? null : s.getAttribute("customerId"); // <-- đặt key là "customerId"
		return v == null ? null : String.valueOf(v);
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		cors(req, resp);
	}

	@Override
	protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		asJson(resp);

		String customerId = customerIdFromSession(req);
		if (customerId == null) {
			resp.setStatus(401);
			JsonUtil.write(resp, Map.of("success", false, "message", "UNAUTH"));
			return;
		}

		Map<String, Object> body = JsonUtil.read(req, Map.class);
		String orderId = String.valueOf(body.getOrDefault("orderId", "")).trim();
		String reason = String.valueOf(body.getOrDefault("reason", "")).trim();

		try {
			boolean ok = dao.cancelOrder(orderId, customerId, reason);
			if (!ok) {
				resp.setStatus(400);
				JsonUtil.write(resp, Map.of("success", false, "message", "CANNOT_CANCEL"));
				return;
			}
			JsonUtil.write(resp, Map.of("success", true));
		} catch (Exception e) {
			resp.setStatus(500);
			JsonUtil.write(resp, Map.of("success", false, "message", "SERVER"));
		}
	}
}
