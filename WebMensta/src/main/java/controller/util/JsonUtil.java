package controller.util;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.mysql.cj.x.protobuf.MysqlxCrud.Order;

import javax.servlet.http.*;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.Map;

public class JsonUtil {
	private static final Gson gson = new GsonBuilder().setDateFormat("yyyy-MM-dd HH:mm:ss").serializeNulls().create();

	public static <T> T read(HttpServletRequest req, Class<T> clazz) throws IOException {
		req.setCharacterEncoding("UTF-8");
		try (var r = req.getReader()) {
			return gson.fromJson(r, clazz);
		}
	}

	public static void write(HttpServletResponse resp, Object data) throws IOException {
		resp.setCharacterEncoding("UTF-8");
		resp.setContentType("application/json; charset=UTF-8");
		try (PrintWriter out = resp.getWriter()) {
			out.write(gson.toJson(data));
		}
	}

	public static void error(HttpServletResponse resp, int status, String message) throws IOException {
		resp.setStatus(status);
		write(resp, java.util.Map.of("ok", false, "error", message));
	}

	public static Map<String, Object> read(BufferedReader reader) {
		// TODO Auto-generated method stub
		return null;
	}

	public static char[] toJson(List<Order> orders) {
		// TODO Auto-generated method stub
		return null;
	}
}
