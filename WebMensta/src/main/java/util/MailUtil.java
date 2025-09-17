package util;

import javax.mail.*;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeMessage;

import java.io.FileOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Properties;

public class MailUtil {
	private static final String SMTP_USER = "nguyenquocthinh0844441172@gmail.com";
	private static final String SMTP_PASS = "tkal kaqh wkxk fvqb";

	private static final String SMTP_FROM = SMTP_USER;
	private static final boolean USE_STARTTLS = true; // true: TLS 587, false: SSL 465
	private static final boolean ENABLE_DEBUG = true;
	private static final String DEBUG_LOG_PATH = System.getProperty("user.dir") + "/mail-debug.log";

	private static Session buildSession() throws MessagingException {
		if (isBlank(SMTP_USER) || isBlank(SMTP_PASS)) {
			throw new MessagingException("SMTP_USER/SMTP_PASS is empty.");
		}

		final String host = "smtp.gmail.com";
		final String port = USE_STARTTLS ? "587" : "465";

		Properties props = new Properties();
		props.put("mail.smtp.auth", "true");
		props.put("mail.smtp.host", host);
		props.put("mail.smtp.port", port);
		props.put("mail.smtp.connectiontimeout", "10000");
		props.put("mail.smtp.timeout", "10000");
		props.put("mail.smtp.writetimeout", "10000");
		props.put("mail.mime.charset", "UTF-8");

		if (USE_STARTTLS) {
			props.put("mail.smtp.starttls.enable", "true");
			props.put("mail.smtp.ssl.protocols", "TLSv1.2");
		} else {
			props.put("mail.smtp.ssl.enable", "true");
		}

		props.put("mail.smtp.ssl.trust", host);

		if (ENABLE_DEBUG) {
			props.put("mail.debug", "true");
			props.put("mail.debug.auth", "true");
		}

		final String PASS_CLEAN = SMTP_PASS.replaceAll("\\s+", "");

		Session session = Session.getInstance(props, new Authenticator() {
			@Override
			protected PasswordAuthentication getPasswordAuthentication() {
				return new PasswordAuthentication(SMTP_USER, PASS_CLEAN);
			}
		});

		if (ENABLE_DEBUG) {
			try {
				PrintStream ps = new PrintStream(new FileOutputStream(DEBUG_LOG_PATH, /* append */ true), true,
						StandardCharsets.UTF_8);
				session.setDebugOut(ps);
			} catch (Exception ignore) {
			}
			session.setDebug(true);
		}

		return session;
	}

	public static void sendHtml(String to, String subject, String html) throws MessagingException {
		if (isBlank(to))
			throw new MessagingException("Recipient (to) is empty.");
		Session session = buildSession();

		MimeMessage msg = new MimeMessage(session);

		msg.setFrom(new InternetAddress(SMTP_FROM));
		msg.setRecipients(Message.RecipientType.TO, InternetAddress.parse(to, false));
		msg.setSubject(subject == null ? "" : subject, StandardCharsets.UTF_8.name());
		msg.setContent(html == null ? "" : html, "text/html; charset=UTF-8");

		Transport.send(msg);
	}

	public static String buildWelcomeHtml(String username, String loginUrl) {
		return """
				<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6">
				  <h2 style="margin:0 0 8px">Chúc mừng đăng ký thành công 🎉</h2>
				  <p>Xin chào <b>%s</b>, tài khoản của bạn đã được tạo thành công.</p>
				  <p>Bạn có thể đăng nhập tại đây: <a href="%s">%s</a></p>
				  <hr style="border:none;border-top:1px solid #eee;margin:16px 0">
				  <p style="font-size:12px;color:#666">Nếu không phải bạn thực hiện, vui lòng bỏ qua email này.</p>
				</div>
				""".formatted(safe(username), safe(loginUrl), safe(loginUrl));
	}

	public static void main(String[] args) {
		try {
			if (args.length == 0) {
				System.out.println("Usage: java util.MailUtil <to-email>");
				return;
			}
			String to = args[0];
			String html = buildWelcomeHtml("Bạn", "http://localhost:5500/index.html");
			sendHtml(to, "Test SMTP - WebMensta", html);
			System.out.println("OK sent to " + to + ". Check inbox/spam. Log: " + DEBUG_LOG_PATH);
		} catch (Exception e) {
			e.printStackTrace();
			System.err.println("Send failed. Check log: " + DEBUG_LOG_PATH);
		}
	}

	private static boolean isBlank(String s) {
		return s == null || s.trim().isEmpty();
	}

	private static String safe(String s) {
		return s == null ? "" : s;
	}
}
