
package controller.publicapi;

import dao.CategoryDAO;
import dao.ProductTypeDAO;
import entity.Category;
import entity.ProductType;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;

@WebServlet("/api/public/menu")
public class PublicMenuApi extends HttpServlet {

	private static void cors(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin == null || origin.isBlank())
			origin = "http://localhost:5500";
		resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Vary", "Origin");
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Requested-With, Authorization");
		resp.setContentType("application/json; charset=UTF-8");
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		cors(req, resp);
		resp.setStatus(HttpServletResponse.SC_NO_CONTENT);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
		cors(req, resp);

		try {
			CategoryDAO catDao = new CategoryDAO();
			ProductTypeDAO typeDao = new ProductTypeDAO();

			List<Category> cats = catDao.selectAll();
			if (cats == null)
				cats = java.util.Collections.emptyList();

			StringBuilder sb = new StringBuilder(1024);
			sb.append('[');

			for (int i = 0; i < cats.size(); i++) {
				Category c = cats.get(i);

				List<ProductType> types = typeDao.selectByCategoryCode(c.getCategoryCode());
				if (types == null)
					types = java.util.Collections.emptyList();

				sb.append('{').append("\"categoryCode\":\"").append(esc(c.getCategoryCode())).append("\",")
						.append("\"categoryName\":").append(js(c.getCategoryName())).append(',').append("\"types\":[");

				for (int j = 0; j < types.size(); j++) {
					ProductType t = types.get(j);
					sb.append('{').append("\"typeId\":\"").append(esc(t.getTypeId())).append("\",")
							.append("\"typeName\":").append(js(t.getTypeName())).append('}');
					if (j + 1 < types.size())
						sb.append(',');
				}

				sb.append("]}");
				if (i + 1 < cats.size())
					sb.append(',');
			}

			sb.append(']');
			resp.getWriter().write(sb.toString());
		} catch (Exception e) {
			e.printStackTrace();
			resp.setStatus(200);
			resp.getWriter().write("[]");
		}
	}

	private static String esc(String s) {
		if (s == null)
			return "";
		return s.replace("\\", "\\\\").replace("\"", "\\\"");
	}

	private static String js(String s) {
		return (s == null) ? "null" : "\"" + esc(s) + "\"";
	}
}
