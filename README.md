# Everbloom — Meridian test site

A small, standalone **static website** (a fictional landscaping business) used to test a
[Meridian CRM](https://github.com/exec-dna/project-meridian) workspace end-to-end from a real
external site. It exercises the two public integration points:

- **Contact form → lead ingestion** (`POST /api/ingest/{key}`) — the "custom HTML form" source.
- **Live-chat bubble** — Meridian's one-line widget embed.

No build step, no framework — it's exactly what a real client's hand-coded site looks like.

## Files

| File | Purpose |
|---|---|
| `index.html` | The landing page (hero, services, contact form) |
| `styles.css` | Styling |
| `script.js` | Submits the form to Meridian + injects the chat widget |
| **`config.js`** | **The only file you edit** — your Meridian endpoint + widget URLs |

## Run it locally

1. Start the Meridian dev server (in the Meridian repo): `npm run dev` → http://localhost:3000
2. Serve this folder from any static server, e.g.:
   ```
   npx serve .
   ```
   (Opening `index.html` directly as a `file://` also mostly works, but a server avoids
   browser quirks with cross-origin requests.)
3. Fill in the form and submit → it appears as a lead on the Acme Landscaping funnel board,
   and the success message shows the new `MRD-…` reference id.

`config.js` ships pre-filled with the demo Acme keys against `http://localhost:3000`, so it
works immediately against a local Meridian dev server.

## Connect it to your own workspace

Edit **`config.js`**:

```js
window.MERIDIAN_CONFIG = {
  // Workspace → Settings → Form endpoints → "copy URL"
  ingestEndpoint: "https://YOUR-MERIDIAN/api/ingest/YOUR-ENDPOINT-KEY",
  // Workspace → Settings → Chat widgets → copy the src="..." from the snippet ("" to disable)
  widgetScriptUrl: "https://YOUR-MERIDIAN/api/widget/YOUR-WIDGET-KEY",
};
```

For production, replace `http://localhost:3000` with your deployed Meridian URL
(e.g. `https://projectmrd.netlify.app`).

## Deploy (Netlify)

New site → import this repo → no build command, publish directory `.` (see `netlify.toml`) →
deploy. Then point `config.js` at your live Meridian URL and redeploy.

## How the form maps to CRM fields

The form posts flat JSON — `{ name, email, phone, service, message }`. In Meridian, the
endpoint's **field mapper** maps those keys to contact/lead fields (`name → first_name`,
`email → email`, etc.). Unmapped keys (like `service`) are preserved on the lead's raw payload,
so nothing is lost. Full contract: Meridian's `docs/API.md`.
