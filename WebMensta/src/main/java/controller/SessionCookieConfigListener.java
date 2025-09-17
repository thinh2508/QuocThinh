package controller;

import javax.servlet.*;
import javax.servlet.annotation.WebListener;
import java.util.EnumSet;

@WebListener
public class SessionCookieConfigListener implements ServletContextListener {
	@Override
	public void contextInitialized(ServletContextEvent sce) {
		ServletContext ctx = sce.getServletContext();

		ctx.setSessionTrackingModes(EnumSet.of(SessionTrackingMode.COOKIE));

		SessionCookieConfig scc = ctx.getSessionCookieConfig();
		scc.setHttpOnly(true);
		scc.setSecure(false);
		scc.setPath(ctx.getContextPath());
	}

	@Override
	public void contextDestroyed(ServletContextEvent arg0) {
		// TODO Auto-generated method stub

	}
}
