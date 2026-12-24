/* Google tag for the foundation's Google Ad Grants account (AW-11386882911).
   It measures whether our free Google ads lead to volunteer and get-involved sign-ups. No other trackers are loaded. */
(function () {
  var ID = "AW-11386882911", SIGNUP = ID + "/Aq6MCP-UztMdEN-W2LUq";
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", ID);
  var s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(s);
  // Count one sign-up when a visitor sends the volunteer form or a get-involved form that passes its own checks.
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || !f.matches || !f.matches('form[name="volunteer-form"], form[data-pbf-form]')) return;
    if (f.checkValidity && !f.checkValidity()) return;
    if (f.__pbfCounted) return; f.__pbfCounted = true;
    window.gtag("event", "conversion", { send_to: SIGNUP, value: 1.0, currency: "USD" });
  }, true);
})();
