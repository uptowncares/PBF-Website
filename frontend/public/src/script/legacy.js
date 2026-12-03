/* Peggy Beatrice Foundation, legacy layer (2026-12).
   Depth and time stage, open-door panels, human chain, lessons (breathe, pour, hydrate, quiz),
   funder portfolio builder and gift picker. Original code. Respects reduced motion and Calm motion. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const calm = () => document.documentElement.classList.contains("pbf-calm");
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

  document.addEventListener("DOMContentLoaded", () => { markCurrent(); fastReveal(); lazyBg(); lazyImg(); lazyPlay(); heroShow(); heartOfService(); stage(); doors(); chain(); breathe(); pour(); hydrate(); quiz(); builder(); give(); });

  /* ---------- Speed: lift the loading curtain early, load photos as they come near, play films only when seen ---------- */
  function fastReveal() {
    const pl = document.getElementById("page-load"); if (!pl) return;
    setTimeout(() => { pl.classList.add("page-loaded"); const im = pl.firstElementChild; if (im) im.classList.add("page-loaded-image"); }, 150);
  }
  function lazyBg() {
    const els = $$("[data-bg]:not(.hero-image), video[data-poster]"); if (!els.length) return;
    const show = (el) => { if (el.tagName === "VIDEO") { el.poster = el.dataset.poster; delete el.dataset.poster; return; } el.style.backgroundImage = `url('${el.dataset.bg}')`; delete el.dataset.bg; };
    if (!("IntersectionObserver" in window)) { els.forEach(show); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: "600px 0px" });
    els.forEach((el) => io.observe(el));
  }
  function markCurrent() {
    const here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    $$("#options-container a[href]").forEach((a) => { const h = a.getAttribute("href").replace(/\/$/, "") || "/"; if (h === here) { a.setAttribute("aria-current", "page"); a.classList.add("selected-page-highlight"); } });
  }
  function lazyImg() {
    const imgs = $$("img[data-lazy-src]"); if (!imgs.length) return;
    const show = (im) => { if (im.dataset.lazySrcset) { im.srcset = im.dataset.lazySrcset; delete im.dataset.lazySrcset; } im.src = im.dataset.lazySrc; delete im.dataset.lazySrc; };
    if (!("IntersectionObserver" in window)) { imgs.forEach(show); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: "500px 0px" });
    imgs.forEach((im) => io.observe(im));
  }
  function lazyPlay() {
    const vids = $$("video[data-lazyplay]"); if (!vids.length || !("IntersectionObserver" in window)) return;
    const slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && !calm() && !reduce && !slow && matchMedia("(min-width: 900px)").matches) { v.preload = "auto"; v.play().catch(() => {}); }
      else v.pause();
    }), { threshold: 0.25 });
    vids.forEach((v) => io.observe(v));
  }

  /* ---------- The Heart of Service: 3D heart, orbiting impact numbers ---------- */
  function heartOfService() {
    const stage = $("[data-hos]"); if (!stage) return;
    const heart = $(".hos-heart", stage), ring = $(".hos-ring", stage), cards = $$(".hos-ring button", stage);
    const box = stage.closest(".hos"), num = $(".hos-num", box), title = $(".hos-title", box), text = $(".hos-text", box), link = $(".hos-link", box), count = $(".hos-count", box);
    const N = cards.length, step = 360 / N;
    // build the heart from stacked outline layers, which gives it real depth when it turns
    const path = "M50 84C24 64 10 50 10 33 10 21 19 13 30 13c9 0 16 6 20 14 4-8 11-14 20-14 11 0 20 8 20 20 0 17-14 31-40 51z";
    let layers = "";
    for (let k = 0; k < 15; k++) {
      const z = (k - 7) * 3, front = k === 14, back = k === 0;
      const id = "hosg" + k;
      layers += `<svg viewBox="0 0 100 100" style="transform:translateZ(${z}px)"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${front ? "#ff5fd8" : "#a1108a"}"/><stop offset=".55" stop-color="${front ? "#8b5cff" : "#4f2bff"}"/><stop offset="1" stop-color="${front ? "#36d6ff" : "#2c064f"}"/></linearGradient></defs><path d="${path}" fill="none" stroke="url(#${id})" stroke-width="${front || back ? 9 : 9.5}" stroke-linejoin="round" opacity="${front ? 1 : 0.9}"/></svg>`;
    }
    heart.innerHTML = layers;
    cards.forEach((c, i) => c.parentElement.style.setProperty("--i", i));
    const radius = () => (matchMedia("(max-width: 900px)").matches ? Math.min(150, stage.clientWidth * 0.36) : Math.min(260, stage.clientWidth * 0.4));
    let ry = 0, target = null, hy = 0, tx = -16, txTarget = -16, at = 0, dragging = false, lastX = 0, visible = true, hovering = false;
    const still = () => calm() || reduce;
    const show = (i) => {
      at = (i + N) % N; const c = cards[at];
      cards.forEach((x, k) => x.setAttribute("aria-pressed", String(k === at)));
      num.textContent = c.dataset.n; title.textContent = c.dataset.t; text.textContent = c.dataset.d;
      link.href = c.dataset.h; link.textContent = c.dataset.l; count.textContent = `${at + 1} / ${N}`;
      // bring the chosen card around to the front by the shortest way
      let goal = -at * step; while (goal - ry > 180) goal -= 360; while (goal - ry < -180) goal += 360; target = goal;
    };
    const paint = () => {
      stage.style.setProperty("--ry", ry.toFixed(2) + "deg"); stage.style.setProperty("--hy", hy.toFixed(2) + "deg"); stage.style.setProperty("--tx", tx.toFixed(2) + "deg");
      ring.style.setProperty("--R", radius() + "px");
      cards.forEach((c, i) => { const ang = ((i * step + ry) % 360 + 360) % 360; const facing = Math.cos(ang * Math.PI / 180); c.style.setProperty("--o", (0.35 + 0.65 * (facing + 1) / 2).toFixed(2)); c.parentElement.style.zIndex = Math.round(facing * 10) + 10; });
    };
    const tick = () => {
      if (visible) {
        if (target !== null) { ry += (target - ry) * 0.12; if (Math.abs(target - ry) < 0.05) { ry = target; target = null; } }
        else if (!dragging && !hovering && !still()) ry -= 0.06;
        if (!still()) hy += 0.5;
        tx += (txTarget - tx) * 0.08;
        paint();
      }
      requestAnimationFrame(tick);
    };
    cards.forEach((c, i) => c.addEventListener("click", () => show(i)));
    $(".hos-prev", box).addEventListener("click", () => show(at - 1));
    $(".hos-next", box).addEventListener("click", () => show(at + 1));
    ring.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { show(at + 1); cards[at].focus(); e.preventDefault(); } if (e.key === "ArrowLeft") { show(at - 1); cards[at].focus(); e.preventDefault(); } });
    stage.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; dragging = true; lastX = e.clientX; target = null; stage.classList.add("dragging"); stage.setPointerCapture(e.pointerId); });
    stage.addEventListener("pointermove", (e) => {
      if (dragging) { ry += (e.clientX - lastX) * 0.35; lastX = e.clientX; }
      else if (e.pointerType === "mouse" && !still()) { const r = stage.getBoundingClientRect(); txTarget = -16 - ((e.clientY - r.top) / r.height - 0.5) * 10; }
    });
    const end = () => { if (!dragging) return; dragging = false; stage.classList.remove("dragging"); show(Math.round(-ry / step)); };
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    stage.addEventListener("pointerenter", () => (hovering = true)); stage.addEventListener("pointerleave", () => { hovering = false; txTarget = -16; });
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => es.forEach((e) => (visible = e.isIntersecting)), { rootMargin: "100px" }).observe(stage);
    show(0); ry = 0; target = null; paint(); requestAnimationFrame(tick);
  }

  /* ---------- Home hero: the team first, then Skid Row and the streets we serve ---------- */
  function heroShow() {
    const box = $("#hero-show"); if (!box) return;
    const slides = $$(".hero-image", box), cap = $(".hero-cap", box); let at = 0;
    const small = matchMedia("(max-width: 900px)").matches;
    const load = (el) => { if (el && el.dataset.bg) { const u = small ? el.dataset.bg.replace("/media/web/", "/media/web/m/") : el.dataset.bg; el.style.backgroundImage = `url('${u}')`; delete el.dataset.bg; } };
    const go = () => {
      if (document.hidden || calm() || reduce) return;
      const next = (at + 1) % slides.length; load(slides[(next + 1) % slides.length]);
      slides[at].classList.remove("show-hero-image"); slides[next].classList.add("show-hero-image"); at = next;
      if (cap) { cap.style.opacity = 0; setTimeout(() => { cap.textContent = slides[at].dataset.cap || ""; cap.style.opacity = 1; }, 500); }
    };
    addEventListener("load", () => setTimeout(() => load(slides[1]), 2500));
    setInterval(go, 6000);
  }

  /* ---------- Stage: pointer and tilt give depth, scrolling moves through time ---------- */
  function stage() {
    const el = $(".lg-stage"); if (!el) return;
    const pin = $(".lg-pin", el), yearEl = $(".lg-year b", el), text = $(".lg-era-text", el), dots = $$(".lg-eras li", el);
    const eras = dots.map((d) => ({ year: +d.dataset.year, label: d.dataset.label || d.textContent.trim() }));
    let mx = 0, my = 0, tx = 0, ty = 0, last = -1, ticking = false;
    const frame = () => {
      ticking = false;
      if (reduce || calm()) { pin.style.setProperty("--p", 1); return; }
      const r = el.getBoundingClientRect(), span = Math.max(1, el.offsetHeight - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      mx += (tx - mx) * 0.12; my += (ty - my) * 0.12;
      pin.style.setProperty("--p", p.toFixed(4));
      pin.style.setProperty("--mx", mx.toFixed(4)); pin.style.setProperty("--my", my.toFixed(4));
      if (eras.length) {
        const f = p * (eras.length - 1), i = Math.min(eras.length - 2, Math.floor(f)), k = f - i;
        const y = Math.round(eras[i].year + (eras[i + 1].year - eras[i].year) * k);
        if (yearEl && y !== last) { yearEl.textContent = y; last = y; }
        const at = Math.round(f);
        dots.forEach((d, j) => d.classList.toggle("on", j <= at));
        if (text && text.dataset.at !== String(at)) { text.dataset.at = at; text.textContent = eras[at].label; }
      }
      if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) request();
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    document.addEventListener("scroll", request, { passive: true, capture: true });
    addEventListener("resize", request);
    el.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; request(); });
    el.addEventListener("pointerleave", () => { tx = 0; ty = 0; request(); });
    addEventListener("deviceorientation", (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); request(); }, { passive: true });
    document.addEventListener("click", (e) => { if (e.target.closest(".pbf-motion")) setTimeout(request, 50); });
    request();
  }

  /* ---------- Open door: expandable gifts ---------- */
  function doors() {
    $$(".lg-door button[aria-controls]").forEach((b) => {
      const panel = document.getElementById(b.getAttribute("aria-controls")); if (!panel) return;
      b.addEventListener("click", () => { const open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); panel.hidden = !open; });
    });
  }

  /* ---------- Human chain: link arms one person at a time ---------- */
  function chain() {
    $$(".lg-chain").forEach((box) => {
      const people = $$(".p:not(.gm)", box).reverse(), arms = $$(".arm", box).reverse();
      const add = $("[data-chain-add]", box), reset = $("[data-chain-reset]", box), give = $("[data-chain-give]", box), out = $(".lg-chain-count", box);
      const per = +box.dataset.link || 50, max = people.length;
      const ONE = "https://buy.stripe.com/9B65kCeTGbX5dXB4136kg04", ANY = "https://donate.stripe.com/aFa5kC5j68KT8Dh1SV6kg03";
      // season progress shows only when the team has set real numbers on the section
      const goal = +box.dataset.goalLinks, linked = +box.dataset.linked, prog = $(".lg-chain-progress", box);
      if (goal > 0 && box.dataset.linked !== "") { prog.hidden = false; $("[data-linked-n]", prog).textContent = linked.toLocaleString(); $("[data-goal-n]", prog).textContent = goal.toLocaleString(); $(".lg-meter i", prog).style.width = Math.min(100, linked / goal * 100) + "%"; }
      let n = 0;
      const paint = () => {
        // links fill from the top of the hill down toward Grandma
        people.slice().reverse().forEach((p, i) => p.classList.toggle("on", i < n));
        arms.slice().reverse().forEach((a, i) => a.classList.toggle("on", i < n));
        box.classList.toggle("done", n >= max);
        const amt = n * per;
        if (n === 0) out.textContent = "Grandma is at the foot of the hill. Add the first link.";
        else if (n < max) out.textContent = `${n} link${n > 1 ? "s" : ""}, $${amt} of this week's $${per * max} Serve-A-Soul goal: about ${Math.round(n * 300 / max)} meals. ${max - n} more to reach Grandma.`;
        else out.textContent = `The chain is complete: $${amt} meets this week's Serve-A-Soul goal and feeds 300 people. Grandma is at the top of the hill.`;
        add.disabled = n >= max;
        give.href = n <= 1 ? ONE : ANY;
        give.firstChild.textContent = n ? `Give $${amt} and link arms` : "Give and link arms";
      };
      add.addEventListener("click", () => { n = Math.min(max, n + 1); paint(); });
      reset.addEventListener("click", () => { n = 0; paint(); add.focus(); });
      paint();
    });
  }

  /* ---------- Lesson 1: Breathe (WHO timeline after quitting) ---------- */
  function breathe() {
    const box = $("[data-lesson=breathe]"); if (!box) return;
    const r = $("input[type=range]", box), steps = $$("[data-step]", box), head = $(".lg-readout b", box), body = $(".lg-readout span", box), fill = $(".lg-lung-fill", box);
    const paint = () => {
      const i = +r.value, s = steps[i];
      head.textContent = s.dataset.when; body.textContent = s.dataset.what;
      r.setAttribute("aria-valuetext", `${s.dataset.when}: ${s.dataset.what}`);
      const pct = 92 - (i / (steps.length - 1)) * 92;
      if (fill) fill.style.clipPath = `inset(${pct}% 0 0 0)`;
    };
    r.max = steps.length - 1; r.addEventListener("input", paint); paint();
  }

  /* ---------- Lesson 2: Know your pour (standard drinks) ---------- */
  function pour() {
    const box = $("[data-lesson=pour]"); if (!box) return;
    const oz = $("#lg-oz", box), abv = $("#lg-abv", box), ozOut = $("#lg-oz-out", box), abvOut = $("#lg-abv-out", box);
    const head = $(".lg-readout b", box), body = $(".lg-readout span", box), glasses = $(".lg-drinks", box), presets = $$(".lg-seg button", box);
    const paint = () => {
      const o = +oz.value, a = +abv.value, std = (o * a / 100) / 0.6;
      ozOut.textContent = `${o} oz`; abvOut.textContent = `${a}%`;
      head.textContent = `${std.toFixed(1)} standard drink${std >= 0.95 && std < 1.05 ? "" : "s"}`;
      body.textContent = `${o} fluid ounces at ${a}% alcohol holds about ${(o * a / 100).toFixed(2)} ounces of pure alcohol. One US standard drink is 0.6 ounces.`;
      const full = Math.floor(std), part = std - full; glasses.innerHTML = "";
      for (let i = 0; i < Math.min(full, 12); i++) glasses.appendChild(document.createElement("i"));
      if (part > 0.05 && full < 12) { const g = document.createElement("i"); g.style.setProperty("--f", Math.round(part * 100) + "%"); glasses.appendChild(g); }
      glasses.setAttribute("aria-label", `${std.toFixed(1)} standard drinks shown as glasses`);
    };
    presets.forEach((b) => b.addEventListener("click", () => {
      presets.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      oz.value = b.dataset.oz; abv.value = b.dataset.abv; paint();
    }));
    [oz, abv].forEach((x) => x.addEventListener("input", () => { presets.forEach((p) => p.setAttribute("aria-pressed", "false")); paint(); }));
    paint();
  }

  /* ---------- Lesson 3: Hydrate With Heart (daily water) ---------- */
  function hydrate() {
    const box = $("[data-lesson=hydrate]"); if (!box) return;
    const segs = $$(".lg-seg button", box), wrap = $(".lg-glasses", box), head = $(".lg-readout b", box), body = $(".lg-readout span", box);
    const today = new Date().toISOString().slice(0, 10);
    let target = +(store.get("pbf-water-target") || 9), count = 0;
    try { const s = JSON.parse(store.get("pbf-water") || "{}"); if (s.d === today) count = s.n || 0; } catch (e) {}
    const paint = () => {
      segs.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.cups === target)));
      wrap.innerHTML = "";
      for (let i = 0; i < target; i++) {
        const g = document.createElement("button"); g.type = "button"; g.className = "lg-glass";
        g.setAttribute("aria-pressed", String(i < count)); g.setAttribute("aria-label", `Glass ${i + 1}${i < count ? ", done" : ""}`);
        g.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
        g.addEventListener("click", () => { count = i < count ? i : i + 1; save(); paint(); wrap.children[i]?.focus(); });
        wrap.appendChild(g);
      }
      head.textContent = `${count} of ${target} cups`;
      body.textContent = count >= target ? "Goal reached for today. Your body thanks you, and so would Grandma Peggy and Grandma Bea." : `${target - count} cup${target - count === 1 ? "" : "s"} to go. Tap a glass each time you drink one.`;
    };
    const save = () => store.set("pbf-water", JSON.stringify({ d: today, n: count }));
    segs.forEach((b) => b.addEventListener("click", () => { target = +b.dataset.cups; store.set("pbf-water-target", target); count = Math.min(count, target); save(); paint(); }));
    paint();
  }

  /* ---------- Lesson 4: game time. Five games drawn from a shuffled question bank ---------- */
  const BANK = {
    broadway: [
      { q: "Duke Ellington, who the family remembers visiting Grandma Peggy's house, was born in which city?", o: ["Washington, D.C.", "New Orleans", "Chicago", "Harlem, New York"], why: "Edward Kennedy \"Duke\" Ellington was born in Washington, D.C., in 1899." },
      { q: "Washington's U Street corridor was so full of theaters and jazz clubs that it earned what nickname?", o: ["Black Broadway", "Tin Pan Alley", "The Great White Way", "Music Row"], why: "U Street was known as \"Black Broadway\", the heart of Black arts and nightlife in Washington, D.C." },
      { q: "Before his first book was published, Langston Hughes worked in Washington, D.C. as what?", o: ["A hotel busboy", "A newspaper editor", "A jazz pianist", "A schoolteacher"], why: "In 1925 Hughes bussed tables at the Wardman Park Hotel, where he left poems for the poet Vachel Lindsay." },
      { q: "What was the title of Langston Hughes's first book of poems, published in 1926?", o: ["The Weary Blues", "Their Eyes Were Watching God", "Invisible Man", "Native Son"], why: "The Weary Blues came out in 1926. The other three are famous books by other Black authors." },
      { q: "Bull Moose Jackson, Grandma Peggy's husband for a time, had a number 1 R&B hit with which song?", o: ["\"I Love You, Yes I Do\"", "\"Take the A Train\"", "\"At Last\"", "\"Mood Indigo\""], why: "\"I Love You, Yes I Do\" (1947) sold about a million copies and topped the R&B chart." },
      { q: "Which instrument made Bull Moose Jackson famous?", o: ["Tenor saxophone", "Trumpet", "Piano", "Upright bass"], why: "He was a tenor saxophonist and singer who led the Buffalo Bearcats." },
      { q: "After his touring years, Bull Moose Jackson took a job at which Washington, D.C. institution?", o: ["Howard University", "The Smithsonian", "The Kennedy Center", "The Library of Congress"], why: "When rock and roll changed the music business, he worked in Howard University's food service." },
      { q: "Howard University, a historically Black university in Washington, D.C., was founded in which year?", o: ["1867", "1901", "1920", "1954"], why: "Howard University was founded in 1867." },
      { q: "Which instrument did Duke Ellington play while leading his orchestra?", o: ["Piano", "Clarinet", "Drums", "Trombone"], why: "Ellington led his famous orchestra from the piano." },
      { q: "Which famous song is Etta James, \"Auntie Etta\" to the family, best known for?", o: ["\"At Last\"", "\"Respect\"", "\"Lean On Me\"", "\"My Girl\""], why: "Etta James recorded \"At Last\" in 1960. \"Respect\" was Aretha Franklin, \"Lean On Me\" Bill Withers and \"My Girl\" the Temptations." },
      { q: "The Howard Theatre, a landmark of Black Broadway, first opened in which year?", o: ["1910", "1950", "1975", "1890"], why: "The Howard Theatre on T Street opened in 1910, years before Harlem's Apollo became famous." },
      { q: "Edward Kennedy Ellington's famous nickname was what?", o: ["Duke", "Count", "King", "Prince"], why: "Childhood friends called him \"Duke\" for his elegant manners. \"Count\" was Count Basie." },
    ],
    family: [
      { q: "The Peggy Beatrice Foundation is named for whom?", o: ["The founder's two grandmothers", "Two famous singers", "The founder's daughters", "Two Los Angeles streets"], why: "It honors the founder's grandmothers, Grandma Peggy and Grandma Bea." },
      { q: "Grandma Peggy and Grandma Bea made their homes in which city?", o: ["Washington, D.C.", "Los Angeles", "Atlanta", "Detroit"], why: "Both grandmothers lived in Northwest Washington, D.C." },
      { q: "Grandma Peggy came of age during which musical era?", o: ["Jazz and swing", "Disco", "Hip hop", "Grunge"], why: "She was an entertainer during the jazz and swing era of the 1950s and 1960s." },
      { q: "Grandma Bea's large family home was known for what?", o: ["Eight young women under one roof", "A famous recording studio", "A corner bakery", "A rooftop garden"], why: "Grandma Bea kept a big home with eight young women growing up under one roof." },
      { q: "What three gifts did both grandmothers offer anyone at their door?", o: ["A hot meal, a prayer and an encouraging word", "Money, a car and a job", "Tickets, records and posters", "A map, a key and a coat"], why: "That open door is the heart of everything the foundation does." },
      { q: "In what year did Serve-A-Soul begin?", o: ["2013", "2003", "2019", "1996"], why: "The first meal was served on March 29, 2013." },
      { q: "What did the founder cook on his apartment grill for the very first Skid Row feeding?", o: ["200 burgers", "50 pizzas", "100 tacos", "300 sandwiches"], why: "He grilled 200 burgers, and a family member sponsored that first feeding." },
      { q: "How many meals has Serve-A-Soul served since 2013?", o: ["More than 350,000", "About 5,000", "About 50,000", "Exactly 1,000"], why: "More than 350,000 meals, in addition to all of the foundation's other programs." },
      { q: "Which Los Angeles neighborhood does Serve-A-Soul serve every week?", o: ["Skid Row", "Beverly Hills", "Malibu", "Santa Monica Pier"], why: "Volunteers serve meals, water and supplies on Skid Row." },
      { q: "Which TV station featured the foundation in its Heroes at Home series?", o: ["KTLA 5", "CNN", "ESPN", "PBS Kids"], why: "KTLA 5 featured our Skid Row service in \"The Love of Grandmothers.\"" },
      { q: "What is the name of the foundation's Thanksgiving program?", o: ["Love Baskets", "Turkey Trot", "Harvest Run", "Gravy Train"], why: "Thanksgiving Love Baskets give families a full holiday meal, more than 30 pounds of food each." },
      { q: "Which program helps young people ages 12 to 18 explore art, music, film and more?", o: ["A Creative Wonderland", "Backpack To School", "Serve-A-Soul", "Christmas Joy"], why: "A Creative Wonderland pairs youth with mentors and hands-on creative tools." },
      { q: "How do students get backpacks from the foundation?", o: ["At a celebrity softball or basketball game", "By mail order", "At the airport", "From a vending machine"], why: "Backpack To School pairs a charity game with more than 2,000 fully stocked backpacks over the years." },
    ],
    water: [
      { q: "What is the Hydrate With Heart motto?", o: ["Every drop creates opportunity", "Just add water", "Drink up, buttercup", "Stay cool"], why: "Every drop creates opportunity: water that serves people and funds the mission." },
      { q: "About how much of an adult's body weight is water?", o: ["About 60 percent", "About 10 percent", "About 90 percent", "About 30 percent"], why: "Water makes up roughly 60 percent of an adult's body." },
      { q: "How many fluid ounces are in one cup?", o: ["8", "4", "12", "16"], why: "One cup is 8 fluid ounces." },
      { q: "The National Academies suggest about how much total water a day for women?", o: ["About 11.5 cups", "About 3 cups", "About 25 cups", "About 6 cups"], why: "About 11.5 cups for women and about 15.5 cups for men, from all drinks and foods." },
      { q: "And for men, about how much total water a day?", o: ["About 15.5 cups", "About 5 cups", "About 30 cups", "About 9 cups"], why: "About 15.5 cups a day for men, including water from food." },
      { q: "Roughly how much of our daily water comes from food?", o: ["About one fifth", "None of it", "About half", "Almost all of it"], why: "Food supplies about 20 percent. Fruits and vegetables are especially watery." },
      { q: "Which is a common sign that your body needs more water?", o: ["Dark yellow urine", "Cold hands", "Hiccups", "Sneezing"], why: "Dark yellow urine, thirst, headache and tiredness can all signal you need water." },
      { q: "On a hot outreach day, what helps prevent heat illness?", o: ["Water, shade and rest", "Coffee and sun", "Skipping meals", "Heavy jackets"], why: "Drink water often, find shade and take breaks. That is part of every hydration station briefing." },
      { q: "What is the Hydrate With Heart community goal for clean water each year?", o: ["100,000+ bottles", "500 bottles", "5,000 bottles", "10 million bottles"], why: "The goal is 100,000+ bottles a year from 20+ hydration stations. The program is in development, and community support will get it there." },
      { q: "Which of these foods is mostly water?", o: ["Watermelon", "Crackers", "Peanut butter", "Bread"], why: "Watermelon is about 92 percent water." },
      { q: "Who can host a Hydrate With Heart station?", o: ["Schools, churches, teams and community events", "Only airports", "Only hospitals", "No one"], why: "Any school, church, shelter, team or event can request a station through Get Involved." },
    ],
    health: [
      { q: "How soon after the last cigarette do heart rate and blood pressure start to drop?", o: ["20 minutes", "1 week", "1 year", "10 years"], why: "According to the World Health Organization, within 20 minutes." },
      { q: "About 12 hours after quitting smoking, what returns to normal?", o: ["Carbon monoxide in the blood", "Eyesight", "Hair color", "Height"], why: "The carbon monoxide level in the blood drops to normal within about 12 hours." },
      { q: "One year after quitting, the risk of coronary heart disease is about what?", o: ["Half that of a smoker", "Twice as high", "Unchanged", "Zero"], why: "About half that of someone who still smokes, according to the WHO." },
      { q: "Ten years after quitting, lung cancer risk falls to about what?", o: ["Half that of a smoker", "The same as a smoker", "Ten times higher", "A quarter of a percent"], why: "About half that of a smoker, with lower risks of several other cancers too." },
      { q: "What is the free national number for help quitting smoking?", o: ["1-800-QUIT-NOW", "911", "411", "1-800-FLOWERS"], why: "1-800-QUIT-NOW (1-800-784-8669) offers free coaching in every state." },
      { q: "In the US, a standard drink of beer (5 percent alcohol) is how many ounces?", o: ["12 ounces", "5 ounces", "24 ounces", "1.5 ounces"], why: "12 ounces of regular beer is one standard drink." },
      { q: "A standard drink of wine (12 percent alcohol) is how many ounces?", o: ["5 ounces", "12 ounces", "1.5 ounces", "8 ounces"], why: "5 ounces of wine is one standard drink." },
      { q: "A standard drink of spirits, like gin or vodka (40 percent alcohol), is how many ounces?", o: ["1.5 ounces", "5 ounces", "8 ounces", "12 ounces"], why: "A 1.5-ounce shot of 40 percent spirits is one standard drink." },
      { q: "How much pure alcohol is in one US standard drink?", o: ["0.6 fluid ounces", "2 fluid ounces", "0.1 fluid ounces", "5 fluid ounces"], why: "0.6 fluid ounces, or 14 grams, according to NIAAA." },
      { q: "What number do you call or text for the Suicide and Crisis Lifeline?", o: ["988", "211", "311", "711"], why: "988 connects you to the Suicide and Crisis Lifeline, any time." },
      { q: "When is SAMHSA's National Helpline (1-800-662-4357) open?", o: ["24 hours a day, every day", "Weekdays only", "Mornings only", "Once a month"], why: "It is free, confidential and open 24/7." },
      { q: "In Los Angeles County, which number connects you to food, housing and health resources?", o: ["211", "988", "411", "611"], why: "211 LA connects people to local services." },
    ],
  };
  const NAMES = { broadway: "Black Broadway", family: "Our Family Story", water: "Hydrate With Heart", health: "Healthy Family", mix: "Mix It Up" };
  function quiz() {
    const box = $(".lg-quiz"); if (!box) return;
    const ROUND = 5, card = $(".lg-q", box), bar = $(".lg-q-bar span", box), streakEl = $(".lg-streak", box), next = $("[data-quiz-next]", box), picks = $$(".lg-games button", box);
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const seenKey = (g) => "pbf-quiz-seen-" + g;
    const getSeen = (g) => { try { return JSON.parse(store.get(seenKey(g)) || "[]"); } catch (e) { return []; } };
    let game = "broadway", round = [], i = 0, score = 0, streak = 0;
    const pool = (g) => g === "mix" ? Object.entries(BANK).flatMap(([k, list]) => list.map((x, n) => ({ ...x, id: k + n }))) : BANK[g].map((x, n) => ({ ...x, id: g + n }));
    const deal = () => {
      const all = pool(game), seen = getSeen(game), fresh = shuffle(all.filter((x) => !seen.includes(x.id))), old = all.filter((x) => seen.includes(x.id)).sort((x, y) => seen.lastIndexOf(x.id) - seen.lastIndexOf(y.id));
      round = fresh.concat(old).slice(0, ROUND).map((x) => { const opts = shuffle(x.o); return { ...x, opts, a: opts.indexOf(x.o[0]) }; });
      const ids = round.map((x) => x.id); const s2 = seen.filter((x) => !ids.includes(x)).concat(ids).slice(-all.length); store.set(seenKey(game), JSON.stringify(s2));
      i = 0; score = 0; streak = 0; render();
    };
    const render = () => {
      streakEl.textContent = streak >= 2 ? `${streak} in a row!` : "";
      if (i >= round.length) {
        bar.textContent = `${NAMES[game]}: ${score} of ${round.length}`;
        const msg = score === round.length ? "Perfect round. Grandma Peggy and Grandma Bea would be proud." : score >= 3 ? `Nice work: ${score} of ${round.length}.` : `You scored ${score} of ${round.length}. Play again for new questions.`;
        card.innerHTML = `<h3 tabindex="-1">${msg}</h3><p class="lg-why">Play this game again for a fresh set of questions, or choose another game above.</p>`;
        next.textContent = "Play again with new questions"; next.hidden = false; card.querySelector("h3").focus(); return;
      }
      const it = round[i]; bar.textContent = `${NAMES[game]}: question ${i + 1} of ${round.length}`; next.hidden = true; next.textContent = i === round.length - 1 ? "See my score" : "Next question";
      card.innerHTML = `<h3 tabindex="-1">${it.q}</h3><div class="lg-opts" role="group" aria-label="Answers">${it.opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join("")}</div><p class="lg-why" role="status" aria-live="polite"></p>`;
      $$(".lg-opts button", card).forEach((b) => b.addEventListener("click", () => {
        const j = +b.dataset.j, ok = j === it.a; if (ok) { score++; streak++; } else streak = 0;
        $$(".lg-opts button", card).forEach((x, k) => { x.disabled = true; if (k === it.a) x.classList.add("right"); else if (k === j) x.classList.add("wrong"); });
        $(".lg-why", card).textContent = (ok ? "Correct. " : "Not quite. ") + it.why;
        streakEl.textContent = streak >= 2 ? `${streak} in a row!` : "";
        next.hidden = false; next.focus();
      }));
    };
    next.addEventListener("click", () => { if (i >= round.length) deal(); else { i++; render(); if (i < round.length) card.querySelector("h3").focus(); } });
    picks.forEach((b) => b.addEventListener("click", () => { picks.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); game = b.dataset.game; deal(); card.querySelector("h3").focus(); }));
    deal();
  }

  /* ---------- Funders: build a funding portfolio ---------- */
  function builder() {
    const box = $(".lg-build"); if (!box) return;
    const boxes = $$("input[data-amount]", box), out = $("output", box), meter = $(".lg-meter i", box), tier = $("[data-tier]", box), target = +box.dataset.target, ask = $("[data-ask]", box);
    const TIERS = [[250000, "Legacy / Title Partner"], [100000, "Presenting Partner"], [50000, "Impact Partner"], [25000, "Community Champion"], [10000, "Program Supporter"]];
    const paint = () => {
      const picked = boxes.filter((b) => b.checked), sum = picked.reduce((a, b) => a + +b.dataset.amount, 0);
      out.textContent = money(sum); meter.style.width = Math.min(100, (sum / target) * 100) + "%";
      const t = TIERS.find(([min]) => sum >= min);
      tier.textContent = sum === 0 ? "Choose one or more programs to see your partnership level." : `${t ? t[1] : "Program Supporter"} level. ${Math.round((sum / target) * 100)}% of our ${money(target)} annual portfolio.`;
      const names = picked.map((b) => b.dataset.name);
      ask.href = "#funder-form"; ask.dataset.programs = names.join(", "); ask.dataset.sum = sum;
    };
    boxes.forEach((b) => b.addEventListener("change", paint));
    ask.addEventListener("click", () => {
      const msg = $("#fd-msg"), prog = $("#fd-prog");
      if (prog && ask.dataset.programs) prog.value = ask.dataset.programs;
      if (msg && ask.dataset.programs && !msg.value.trim()) msg.value = `We would like a proposal for: ${ask.dataset.programs} (${money(+ask.dataset.sum)} total).`;
    });
    paint();
  }

  /* ---------- Giving: gift picker that routes to the foundation's secure Stripe pages ---------- */
  function give() {
    const box = $(".lg-give"); if (!box) return;
    const btns = $$(".lg-amounts button", box), title = $("[data-gift-title]", box), text = $("[data-gift-text]", box), go = $("[data-gift-go]", box), honor = $("#lg-honor", box);
    const pick = (b) => {
      btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      title.textContent = b.dataset.title; text.textContent = b.dataset.text; go.href = b.dataset.href;
      go.innerHTML = `Give ${b.dataset.label} securely<span class="pbf-sr"> with Stripe (opens in a new tab)</span>`;
    };
    btns.forEach((b) => b.addEventListener("click", () => pick(b)));
    honor?.addEventListener("change", () => { $("[data-honor-note]", box).hidden = !honor.checked; });
    pick(btns.find((b) => b.getAttribute("aria-pressed") === "true") || btns[0]);
  }
})();
