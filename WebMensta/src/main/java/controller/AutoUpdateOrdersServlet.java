package controller;

import dao.OrderDAO;
import entity.Order;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@WebServlet("/admin/autoUpdateOrders")
public class AutoUpdateOrdersServlet extends HttpServlet {

    private final OrderDAO orderDao = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        List<Order> orders = orderDao.findAll(); // tất cả order chưa hoàn thành
        LocalDateTime now = LocalDateTime.now();

        for(Order o : orders){
            if(o.isConfirmed()) continue;
            LocalDateTime lastUpdate = o.getOrderDate();
            if(o.getStatus() != null) lastUpdate = o.getOrderDate(); // có thể thay bằng last_update nếu có cột

            long seconds = Duration.between(lastUpdate, now).getSeconds();
            String newStatus = null;
            switch(o.getStatus()){
                case "Chờ xử lý": if(seconds>=10) newStatus="Đã xác nhận"; break;
                case "Đã xác nhận": if(seconds>=10) newStatus="Đang giao hàng"; break;
                case "Đang giao hàng": if(seconds>=10) newStatus="Đã giao hàng"; break;
            }

            if(newStatus != null){
                orderDao.updateStatus(o.getOrderId(), newStatus);
            }
        }

        resp.setContentType("application/json");
        resp.getWriter().write("{\"success\":true}");
    }
}
