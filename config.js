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
 * The values below are pre-filled to work against a LOCAL Meridian dev
 * server (http://localhost:3000) using the demo Acme Landscaping keys, so
 * the site works the moment you run `npm run dev` in the Meridian repo.
 * For production, swap http://localhost:3000 for your Netlify URL
 * (e.g. https://projectmrd.netlify.app).
 */
window.MERIDIAN_CONFIG = {
  ingestEndpoint:
    "http://localhost:3000/api/ingest/demo0acme0webflow0key0abcdef1234",

  widgetScriptUrl:
    "http://localhost:3000/api/widget/demo0acme0chat0widget0key0123456",
};
