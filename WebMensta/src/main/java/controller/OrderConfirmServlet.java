package controller;

import java.io.IOException;

import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import dao.OrderDAO;

public class OrderConfirmServlet extends HttpServlet {

    private final OrderDAO orderDao = new OrderDAO();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String orderId = req.getParameter("orderId");
        int updated = orderDao.confirmOrder(orderId); // cập nhật is_confirmed=1, status='Hoàn thành'
        resp.setContentType("application/json");
        resp.getWriter().write("{\"success\":" + (updated > 0) + "}");
    }
}
