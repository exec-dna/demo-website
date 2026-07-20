/*
 * Everbloom demo site behaviour:
 *  1) Submits the contact form to Meridian's lead-ingestion endpoint.
 *  2) Injects Meridian's live-chat widget (if configured).
 * All connection details live in config.js.
 */
(function () {
  var cfg = window.MERIDIAN_CONFIG || {};
  var form = document.getElementById("lead-form");
  var statusEl = document.getElementById("form-status");
  var btn = document.getElementById("submit-btn");

  function setStatus(msg, kind) {
    statusEl.textContent = msg;
    statusEl.className = "form-status" + (kind ? " " + kind : "");
  }

  /* ---------------------------------------------------- contact form ---- */
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (!cfg.ingestEndpoint) {
        setStatus(
          "Not connected yet — set ingestEndpoint in config.js to your Meridian form endpoint.",
          "err"
        );
        return;
      }
      if (!form.reportValidity()) return;

      // Gather the form fields as flat JSON — exactly the "custom HTML"
      // pattern Meridian documents. Field names (name/email/phone/message)
      // are mapped to CRM fields by the endpoint's field mapper.
      var payload = Object.fromEntries(new FormData(form).entries());

      btn.disabled = true;
      var original = btn.textContent;
      btn.textContent = "Sending…";
      setStatus("");

      try {
        var res = await fetch(cfg.ingestEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        var data = await res.json().catch(function () {
          return null;
        });

        if (res.ok && data && data.ok) {
          form.reset();
          setStatus(
            "Thanks! We'll be in touch within one business day. Your reference is " +
              (data.lead_uid || "received") +
              ".",
            "ok"
          );
        } else {
          setStatus(
            (data && data.error) ||
              "Sorry, something went wrong (HTTP " + res.status + "). Please try again.",
            "err"
          );
        }
      } catch (err) {
        setStatus(
          "Couldn't reach the server. If you're testing locally, make sure the Meridian dev server is running.",
          "err"
        );
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });
  }

  /* ------------------------------------------------------- chat widget --- */
  if (cfg.widgetScriptUrl) {
    var s = document.createElement("script");
    s.src = cfg.widgetScriptUrl;
    s.async = true;
    document.body.appendChild(s);
  }
})();
