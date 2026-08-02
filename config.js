/*
 * Meridian connection settings for this test site.
 * ------------------------------------------------------------------
 * This is the ONLY file you edit to connect the site to your CRM.
 *
 * 1) ingestEndpoint — where the contact form sends leads.
 *    In Meridian: Workspace → Settings → Form endpoints → "copy URL".
 *
 * 2) widgetScriptUrl — the live-chat bubble (optional; "" disables it).
 *    In Meridian: Workspace → Settings → Chat widgets → copy the snippet,
 *    then paste just the src="..." URL here.
 *
 * The values below point at the DEPLOYED Meridian (projectmrd.netlify.app)
 * using the demo Acme Landscaping keys. For local testing against a dev
 * server, swap the host for http://localhost:3000.
 */
window.MERIDIAN_CONFIG = {
  ingestEndpoint:
    "https://projectmrd.netlify.app/api/ingest/demo0acme0webflow0key0abcdef1234",

  widgetScriptUrl:
    "https://projectmrd.netlify.app/api/widget/demo0acme0chat0widget0key0123456",

  // 3) blogApi — published blog posts for this workspace (blog.html).
  //    Shape: {meridian}/api/public/blog/{agencySlug}/{workspaceSlug}
  blogApi:
    "https://projectmrd.netlify.app/api/public/blog/apex-digital/acme-landscaping",
};
