/* Peggy Beatrice Foundation, pinnacle layer behavior (December 2026).
   Works beside the original developer's script.js (menu, page highlight, Donate button, visit counter),
   plus.js (forms to the Render server) and legacy.js. Nothing here replaces them. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("pbf-calm") || document.body.classList.contains("pbf-calm");

  /* ---------- Footer signature (added once to every page) ---------- */
  function footerBrand() {
    const f = $("footer");
    if (!f || $(".pp-foot-brand", f)) return;
    const d = document.createElement("div");
    d.className = "pp-foot-brand";
    d.innerHTML = '<p class="pp-foot-word">Restoring communities, <em>one family at a time.</em></p>' +
      '<p class="pp-foot-tag">Peggy Beatrice Foundation<br>Los Angeles · Since 2013 · 501(c)(3)</p>';
    f.prepend(d);
  }

  /* ---------- Manifesto: words rise in ---------- */
  function manifesto() {
    const h = $(".pp-manifesto h1[data-split]");
    if (!h || reduce()) return;
    const walk = (node, i = { n: 0 }) => {
      Array.from(node.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((w) => {
            if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement("span");
            s.className = "pp-w"; s.textContent = w; s.style.animationDelay = (0.15 + i.n++ * 0.07) + "s";
            frag.appendChild(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c, i);
      });
    };
    walk(h);
  }

  /* ---------- The journey: drag, keys, rail ---------- */
  function journey() {
    const root = $(".pj"); if (!root) return;
    const vp = $(".pj-viewport", root), track = $(".pj-track", root), stops = $$(".pj-stop", root);
    const dots = $$(".pj-stops button", root), prev = $(".pj-prev", root), next = $(".pj-next", root);
    const bar = $(".pj-progress", root), live = $("#pj-live");
    const n = stops.length; let idx = 0, x = 0, raf = 0;

    const maxShift = () => Math.max(0, track.scrollWidth - vp.clientWidth);
    const target = (i) => {
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const t = stops[i].offsetLeft - pad - (i === n - 1 ? 0 : 0);
      return -Math.min(maxShift(), Math.max(0, t));
    };
    const setX = (v) => { x = v; track.style.transform = `translate3d(${v}px,0,0)`; if (!raf) raf = requestAnimationFrame(parallax); };
    function parallax() {
      raf = 0; if (reduce()) return;
      const w = vp.clientWidth, c = vp.getBoundingClientRect().left + w / 2;
      stops.forEach((s) => {
        const r = s.getBoundingClientRect(); const off = ((r.left + r.width / 2) - c) / w;
        const m = $(".pj-media", s); if (m) m.style.transform = `translate3d(${(-off * 70).toFixed(1)}px,0,0)`;
      });
    }
    function update(announce) {
      stops.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      dots.forEach((d, i) => { if (i === idx) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
      if (bar) bar.style.width = `calc(${(idx / (n - 1)) * 100}% - ${(idx / (n - 1)) * 16}px)`;
      if (prev) prev.disabled = idx === 0;
      if (next) next.disabled = idx === n - 1;
      stops.forEach((s, i) => { const v = $("video", s); if (!v) return; if (i === idx && !reduce()) { v.muted = true; if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); });
      if (announce && live) live.textContent = `Stop ${idx + 1} of ${n}: ${stops[idx].dataset.name || ""}`;
    }
    function go(i, opts = {}) {
      idx = Math.max(0, Math.min(n - 1, i));
      track.style.transition = (reduce() || opts.instant) ? "none" : "transform .9s cubic-bezier(.2,.7,.1,1)";
      setX(target(idx)); update(opts.announce !== false);
      if (!reduce()) { const t0 = performance.now(); const tick = (t) => { parallax(); if (t - t0 < 950) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    }

    // pointer drag
    let down = false, sx = 0, sy = 0, st = 0, base = 0, moved = 0, horiz = null;
    vp.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      down = true; sx = e.clientX; sy = e.clientY; st = performance.now(); base = x; moved = 0; horiz = null;
      track.style.transition = "none";
    });
    vp.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (horiz === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { horiz = Math.abs(dx) > Math.abs(dy); if (horiz) { vp.setPointerCapture(e.pointerId); vp.classList.add("is-drag"); } }
      if (!horiz) return;
      moved = Math.abs(dx);
      let v = base + dx; const min = -maxShift();
      if (v > 0) v = v * 0.35; if (v < min) v = min + (v - min) * 0.35;
      setX(v);
    });
    const end = (e) => {
      if (!down) return; down = false; vp.classList.remove("is-drag");
      if (!horiz) return;
      const dx = e.clientX - sx, dt = Math.max(1, performance.now() - st), vel = dx / dt;
      if (dx < -60 || vel < -0.45) go(idx + 1); else if (dx > 60 || vel > 0.45) go(idx - 1); else go(idx);
    };
    vp.addEventListener("pointerup", end); vp.addEventListener("pointercancel", end);
    vp.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    vp.addEventListener("dragstart", (e) => e.preventDefault());

    // trackpad sideways swipe
    let wheelLock = 0;
    vp.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
      e.preventDefault(); const now = performance.now(); if (now < wheelLock) return;
      wheelLock = now + 650; go(idx + (e.deltaX > 0 ? 1 : -1));
    }, { passive: false });

    // keyboard
    const onKey = (e) => {
      const k = e.key;
      if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); go(idx + 1); }
      else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(idx - 1); }
      else if (k === "Home") { e.preventDefault(); go(0); }
      else if (k === "End") { e.preventDefault(); go(n - 1); }
    };
    vp.addEventListener("keydown", onKey);
    // the stop dots answer the same keys, and focus follows the active dot
    dots.forEach((d) => d.addEventListener("keydown", (e) => { const before = idx; onKey(e); if (idx !== before && dots[idx]) dots[idx].focus(); }));
    // tabbing into a stop's link brings that stop into view
    stops.forEach((s, i) => s.addEventListener("focusin", () => { if (i !== idx) go(i); }));
    prev && prev.addEventListener("click", () => go(idx - 1));
    next && next.addEventListener("click", () => go(idx + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
    addEventListener("resize", () => go(idx, { instant: true, announce: false }));
    go(0, { instant: true, announce: false });
  }

  /* ---------- Count-up numbers ---------- */
  function counters() {
    const els = $$("[data-count]"); if (!els.length || reduce() || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, pre = el.dataset.pre || "", suf = el.dataset.suf || "";
      const t0 = performance.now(), dur = 1600;
      const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + Math.round(end * e).toLocaleString("en-US") + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Stewardship charts ---------- */
  function stewardship() {
    const C = 2 * Math.PI * 80;
    $$(".ps-donut").forEach((d) => {
      let acc = 0;
      $$("circle.ps-seg", d).forEach((c) => {
        const v = +c.dataset.v, len = (v / 100) * C;
        c.dataset.final = `${Math.max(0, len - 2).toFixed(2)} ${(C - len + 2).toFixed(2)}`;
        c.style.strokeDashoffset = (-acc).toFixed(2);
        c.style.strokeDasharray = reduce() ? c.dataset.final : `0 ${C.toFixed(2)}`;
        acc += len;
      });
    });
    const items = $$(".ps-reveal");
    const show = (el) => { el.classList.add("ps-in"); $$("circle.ps-seg", el).forEach((c) => { c.style.strokeDasharray = c.dataset.final; }); };
    if (reduce() || !("IntersectionObserver" in window)) { items.forEach(show); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }), { threshold: 0.2 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Menu: focus moves into the open menu, Tab stays inside, Escape closes ---------- */
  function menu() {
    const btn = document.getElementById("menu-button"), box = document.getElementById("options-container");
    if (!btn || !box) return;
    btn.setAttribute("aria-controls", "options-container");
    if (!btn.hasAttribute("aria-expanded")) btn.setAttribute("aria-expanded", "false");
    const isOpen = () => box.classList.contains("show-menu");
    const links = () => Array.from(box.querySelectorAll("a[href]"));
    new MutationObserver(() => { if (isOpen()) setTimeout(() => { const l = links()[0]; if (l) l.focus(); }, 60); })
      .observe(box, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") { e.preventDefault(); btn.click(); btn.focus(); return; }
      if (e.key !== "Tab") return;
      const items = [btn].concat(links()), n = items.length, i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + n) % n].focus();
    });
  }

  const start = () => { document.querySelectorAll("video[muted], .pp-manifesto video, .pj video").forEach((v) => { v.muted = true; }); menu(); footerBrand(); manifesto(); journey(); counters(); stewardship(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
