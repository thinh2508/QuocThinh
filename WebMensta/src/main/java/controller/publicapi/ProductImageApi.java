package controller.publicapi;

import dao.JDBCUtil;

import javax.servlet.ServletContext;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.*;

@WebServlet(urlPatterns = { "/api/public/products/image" })
public class ProductImageApi extends HttpServlet {
	private static final long serialVersionUID = 1L;

	private void cors(HttpServletRequest req, HttpServletResponse resp) {
		String origin = req.getHeader("Origin");
		if (origin == null || origin.isBlank())
			origin = "http://localhost:5500";
		resp.setHeader("Access-Control-Allow-Origin", origin);
		resp.setHeader("Vary", "Origin");
		resp.setHeader("Access-Control-Allow-Credentials", "true");
		resp.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Cache-Control, Authorization");
		resp.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
		resp.setHeader("Cache-Control", "public, max-age=86400");
	}

	@Override
	protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
		cors(req, resp);
	}

	@Override
	protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException, ServletException {
		cors(req, resp);
		req.setCharacterEncoding("UTF-8");

		String pid = trim(req.getParameter("pid"));
		String file = trim(req.getParameter("file"));

		if (isEmpty(file) && !isEmpty(pid)) {
			file = lookupImageByPid(pid);
		}
		if (isEmpty(file)) {
			sendTinyPng(resp);
			return;
		}

		file = new File(file).getName();

		ServletContext ctx = getServletContext();
		Path uploads = realPath(ctx, "/uploads/products");
		Path assets = realPath(ctx, "/assets/img/products");

		Path p1 = uploads != null ? uploads.resolve(file).normalize() : null;
		Path p2 = assets != null ? assets.resolve(file).normalize() : null;

		Path hit = (p1 != null && Files.exists(p1)) ? p1 : (p2 != null && Files.exists(p2)) ? p2 : null;

		if (hit == null) {
			Path noImage = realPath(ctx, "/assets/img/no-image.png");
			if (noImage != null && Files.exists(noImage)) {
				resp.setContentType("image/png");
				try (OutputStream os = resp.getOutputStream()) {
					Files.copy(noImage, os);
				}
				return;
			}

			sendTinyPng(resp);
			return;
		}

		resp.setStatus(HttpServletResponse.SC_OK);
		resp.setContentType(contentTypeOf(file));
		try (OutputStream os = resp.getOutputStream()) {
			Files.copy(hit, os);
		}
	}

	private String lookupImageByPid(String pid) {
		final String sql = "SELECT image FROM products WHERE product_id = ? LIMIT 1";
		try (Connection con = JDBCUtil.getConnection(); PreparedStatement st = con.prepareStatement(sql)) {
			st.setString(1, pid);
			try (ResultSet rs = st.executeQuery()) {
				if (rs.next())
					return rs.getString(1);
			}
		} catch (Exception ignore) {
		}
		return null;
	}

	private static String trim(String s) {
		return s == null ? null : s.trim();
	}

	private static boolean isEmpty(String s) {
		return s == null || s.isEmpty();
	}

	private static Path realPath(ServletContext ctx, String webPath) {
		try {
			String r = ctx.getRealPath(webPath);
			return r != null ? Paths.get(r) : null;
		} catch (Exception e) {
			return null;
		}
	}

	private static String contentTypeOf(String name) {
		String n = name.toLowerCase();
		if (n.endsWith(".jpg") || n.endsWith(".jpeg"))
			return "image/jpeg";
		if (n.endsWith(".png"))
			return "image/png";
		if (n.endsWith(".webp"))
			return "image/webp";
		if (n.endsWith(".gif"))
			return "image/gif";
		return "application/octet-stream";
	}

	private void sendTinyPng(HttpServletResponse resp) throws IOException {
		resp.setContentType("image/png");
		byte[] tiny = new byte[] { (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49,
				0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
				(byte) 0x90, 0x77, 0x53, (byte) 0xDE, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, 0x54, 0x08, (byte) 0xD7,
				0x63, (byte) 0xF8, (byte) 0xCF, (byte) 0xC0, 0x00, 0x00, 0x03, 0x01, 0x01, 0x00, 0x18, (byte) 0xDD,
				(byte) 0x8D, (byte) 0xB1, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, (byte) 0xAE, 0x42, 0x60,
				(byte) 0x82 };
		resp.setContentLength(tiny.length);
		try (OutputStream os = resp.getOutputStream()) {
			os.write(tiny);
		}
	}

}
