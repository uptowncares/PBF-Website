'use strict';
/* Peggy Beatrice Foundation, 2027 experience layer.
   Adds: scroll reveals, gentle 3D tilt, a Calm motion switch, the photo viewer,
   archive filters, video sound buttons and working forms. Additive to script.js. */

(() => {
  const API = "https://pbf-website.onrender.com";
  const TEAM_EMAIL = "info@peggybeatricefoundation.org";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover:hover) and (pointer:fine)").matches;
  let calm = false;
  try { calm = localStorage.getItem("pbf-calm") === "on"; } catch (e) {}

  document.documentElement.classList.add("pbf-js");
  if (calm) document.documentElement.classList.add("pbf-calm");

  /* The form server sleeps when idle. Wake it the moment a visitor starts a form, so pages load without a server call. */
  let woke = false;
  const wake = () => { if (woke) return; woke = true; try { fetch(API + "/", { mode: "no-cors", cache: "no-store" }).catch(() => {}); } catch (e) {} };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("form[data-pbf-form], form[name=contact-form], form[name=volunteer-form]").forEach((f) => { f.addEventListener("focusin", wake); f.addEventListener("pointerdown", wake); });
    reveal(); tilt(); motionSwitch(); sound(); archive(); forms(); year();
  });

  function reveal() {
    const items = $$(".pbf-reveal");
    if (reduce || calm || !("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
  }

  function tilt() {
    if (!finePointer || reduce) return;
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (document.documentElement.classList.contains("pbf-calm")) return;
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });
  }

  function motionSwitch() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "pbf-motion";
    const label = () => { b.textContent = calm ? "Motion: calm" : "Motion: full"; b.setAttribute("aria-pressed", String(calm)); b.setAttribute("aria-label", (calm ? "Motion: calm" : "Motion: full") + ". Switches animations and moving video " + (calm ? "back on" : "off") + "."); };
    
    label();
    b.addEventListener("click", () => {
      calm = !calm; label();
      document.documentElement.classList.toggle("pbf-calm", calm);
      try { localStorage.setItem("pbf-calm", calm ? "on" : "off"); } catch (e) {}
      $$("video[data-ambient]").forEach((v) => (calm ? v.pause() : v.play().catch(() => {})));
      $$(".pbf-reveal").forEach((el) => el.classList.add("in"));
    });
    document.body.appendChild(b);
    if (calm || reduce) $$("video[data-ambient]").forEach((v) => { v.removeAttribute("autoplay"); v.pause(); });
    /* Decorative videos marked data-defer start after the page has loaded, so the first screen paints fast. */
    else { const start = () => $$("video[data-defer]").forEach((v) => { v.muted = true; v.preload = "auto"; v.play().catch(() => {}); }); if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true }); }
  }

  function sound() {
    $$("[data-sound]").forEach((btn) => {
      const v = document.getElementById(btn.dataset.sound); if (!v) return;
      const set = () => { btn.textContent = v.muted ? "Sound on" : "Sound off"; btn.setAttribute("aria-pressed", String(!v.muted)); };
      btn.addEventListener("click", () => { v.muted = !v.muted; if (!v.muted) v.play().catch(() => {}); set(); });
      set();
    });
  }

  /* Gallery: filters and photo viewer */
  function archive() {
    const grid = $(".pbf-archive"); if (!grid) return;
    const tiles = $$(".pbf-tile", grid), chips = $$(".pbf-chip"), status = $("#pbf-archive-status");
    chips.forEach((c) => c.addEventListener("click", () => {
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      const f = c.dataset.filter; let n = 0;
      tiles.forEach((t) => { const show = f === "all" || (t.dataset.tags || "").split(" ").includes(f); t.hidden = !show; if (show) n++; });
      const vids = $("#videos"); if (vids) vids.hidden = !(f === "all" || f === "video");
      if (status) status.textContent = `Showing ${n} photo${n === 1 ? "" : "s"}.`;
    }));
    const pre = new URLSearchParams(location.search).get("f");
    if (pre) chips.find((c) => c.dataset.filter === pre)?.click();
    const lb = $(".pbf-lightbox"); if (!lb) return;
    const img = $("img", lb), cap = $("figcaption", lb); let at = 0, opener = null;
    const visible = () => tiles.filter((t) => !t.hidden);
    const show = (i) => { const list = visible(); at = (i + list.length) % list.length; const t = list[at]; img.srcset = t.dataset.k4 ? `${t.dataset.full} 1600w, ${t.dataset.k4} 3840w` : ""; img.sizes = "92vw"; img.src = t.dataset.full; img.alt = t.dataset.alt || ""; cap.textContent = t.dataset.alt || ""; };
    const close = () => { lb.hidden = true; document.body.style.overflow = ""; opener?.focus(); };
    tiles.forEach((t) => t.addEventListener("click", () => { opener = t; show(visible().indexOf(t)); lb.hidden = false; document.body.style.overflow = "hidden"; $(".pbf-lb-close", lb).focus(); }));
    $(".pbf-lb-close", lb).addEventListener("click", close);
    $(".pbf-lb-prev", lb).addEventListener("click", () => show(at - 1));
    $(".pbf-lb-next", lb).addEventListener("click", () => show(at + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(at - 1); else if (e.key === "ArrowRight") show(at + 1);
      else if (e.key === "Tab") { const f = $$("button", lb); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  }

  /* Forms: validated, spam-trapped, sent to the foundation's form server.
     If the server cannot be reached, a pre-filled email to the team opens instead, so nothing is lost. */
  function forms() {
    $$("form[data-pbf-form]").forEach((form) => {
      form.noValidate = true;
      const fields = $$("input,select,textarea", form).filter((f) => f.name && !f.closest(".pbf-hp") && f.type !== "hidden");
      const check = (f) => {
        const wrap = f.closest(".pbf-field, .pbf-check-wrap"), err = wrap && $(".pbf-err", wrap); let msg = "";
        const v = (f.value || "").trim();
        if (f.type === "checkbox") { if (f.required && !f.checked) msg = f.dataset.msg || "Please tick this box to continue."; }
        else if (f.required && !v) msg = f.dataset.msg || "This field is required.";
        else if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Enter a valid email address.";
        else if (v && f.type === "tel" && v.replace(/\D/g, "").length < 10) msg = "Enter a phone number with at least 10 digits.";
        else if (v && f.minLength > 0 && v.length < f.minLength) msg = `Please tell us a little more (at least ${f.minLength} characters).`;
        if (wrap) wrap.classList.toggle("bad", !!msg);
        if (err) { if (!err.id) err.id = "err-" + (f.id || f.name); f.setAttribute("aria-describedby", [f.dataset.hint, err.id].filter(Boolean).join(" ")); err.textContent = msg; }
        f.setAttribute("aria-invalid", msg ? "true" : "false");
        return !msg;
      };
      fields.forEach((f) => f.addEventListener("blur", () => { if (f.closest(".bad")) check(f); }));
      const kind = $("[name=interest]", form);
      if (kind) {
        kind.addEventListener("change", () => $$("[data-show-for]", form).forEach((el) => { const on = el.dataset.showFor.split(" ").includes(kind.value); el.hidden = !on; $$("input,select,textarea", el).forEach((x) => { if (x.dataset.req) x.required = on; }); }));
        const want = new URLSearchParams(location.search).get("interest");
        if (want && [...kind.options].some((o) => o.value === want)) { kind.value = want; kind.dispatchEvent(new Event("change")); }
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        let first = null; fields.filter((f) => !f.closest("[hidden]")).forEach((f) => { if (!check(f) && !first) first = f; });
        if (first) { first.focus(); return; }
        if ($(".pbf-hp input", form)?.value) return; // spam trap
        const data = new FormData(form), lines = [];
        fields.filter((f) => !f.closest("[hidden]")).forEach((f) => {
          if (f.type === "checkbox") { if (f.checked) lines.push(`${f.dataset.label || f.name}: Yes`); return; }
          const v = (data.get(f.name) || "").toString().trim(); if (v) lines.push(`${f.dataset.label || f.name}: ${v}`);
        });
        lines.push(`Sent from: ${location.pathname}`, `Sent at: ${new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} Pacific`);
        const name = (data.get("name") || "").toString().trim(), email = (data.get("email") || "").toString().trim();
        const topic = kind ? kind.selectedOptions[0].textContent.trim() : form.dataset.pbfForm;
        const subject = `[${form.dataset.pbfForm}] ${topic} from ${name}`.slice(0, 180);
        const btn = $("[type=submit]", form), label = btn.textContent, wait = $(".pbf-wait", form);
        btn.disabled = true; btn.textContent = "Sending";
        const slow = setTimeout(() => { if (wait) wait.textContent = "Still sending. Our form server wakes up after quiet periods, which can take up to a minute."; }, 4000);
        let ok = false;
        try {
          const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 70000);
          const r = await fetch(API + "/contact-us", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, subject, message: lines.join("\n") }), signal: ctl.signal });
          clearTimeout(t); ok = r.status === 201;
        } catch (err) {}
        clearTimeout(slow);
        const done = $(".pbf-done", form.parentElement);
        if (!ok) {
          btn.disabled = false; btn.textContent = label; if (wait) wait.textContent = "";
          location.href = `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
          if (done) { $("[data-done-msg]", done).textContent = "Our form server did not answer, so your email app opened with everything filled in. Press send and it reaches our team."; }
        } else if (done) { $("[data-done-msg]", done).textContent = done.dataset.ok || "Thank you. A member of our team will reach out soon."; }
        if (done) { form.hidden = true; done.hidden = false; $("[data-done-name]", done).textContent = name.split(" ")[0] || "friend"; done.focus(); }
      });
    });
  }

  function year() { $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear())); }
})();
