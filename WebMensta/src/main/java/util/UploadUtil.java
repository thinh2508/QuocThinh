package util;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.Part;
import java.io.*;
import java.nio.file.*;
import java.util.*;

public final class UploadUtil {
	private static final Set<String> ALLOW = Set.of("image/jpeg", "image/png", "image/webp", "image/gif");

	public static String saveImage(HttpServletRequest req, Part p) throws IOException {
		if (p == null || p.getSize() <= 0)
			return null;
		if (!ALLOW.contains(p.getContentType()))
			throw new IOException("Unsupported mime: " + p.getContentType());

		String root = req.getServletContext().getRealPath("/");
		if (root == null)
			throw new IOException("realPath null");
		Path dir = Paths.get(root, "assets", "img", "products");
		Files.createDirectories(dir);

		String ext = switch (p.getContentType()) {
		case "image/jpeg" -> ".jpg";
		case "image/png" -> ".png";
		case "image/webp" -> ".webp";
		case "image/gif" -> ".gif";
		default -> "";
		};
		String name = UUID.randomUUID().toString().replace("-", "") + ext;
		try (InputStream in = p.getInputStream()) {
			Files.copy(in, dir.resolve(name), StandardCopyOption.REPLACE_EXISTING);
		}
		return name;
	}
}
