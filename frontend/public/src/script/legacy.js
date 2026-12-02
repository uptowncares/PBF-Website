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

  document.addEventListener("DOMContentLoaded", () => { stage(); doors(); chain(); breathe(); pour(); hydrate(); quiz(); builder(); give(); });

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
    const box = $(".lg-chain"); if (!box) return;
    const people = $$(".p:not(.gm)", box), arms = $$(".arm", box), btn = $("[data-chain-add]", box), reset = $("[data-chain-reset]", box), out = $(".lg-chain-count", box);
    let n = 0;
    const paint = () => {
      people.forEach((p, i) => p.classList.toggle("on", i < n));
      arms.forEach((a, i) => a.classList.toggle("on", i < n));
      if (n === 0) out.textContent = "Grandma at the foot of the hill. Nobody linked yet.";
      else if (n < people.length) out.textContent = `${n} of ${people.length} linked. Keep going.`;
      else out.textContent = "Everyone is linked. Together, we pulled her up the hill.";
      btn.disabled = n >= people.length;
    };
    btn.addEventListener("click", () => { n = Math.min(people.length, n + 1); paint(); });
    reset.addEventListener("click", () => { n = 0; paint(); btn.focus(); });
    paint();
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
      body.textContent = count >= target ? "Goal reached for today. Your body thanks you, and so would Peggy and Bea." : `${target - count} cup${target - count === 1 ? "" : "s"} to go. Tap a glass each time you drink one.`;
    };
    const save = () => store.set("pbf-water", JSON.stringify({ d: today, n: count }));
    segs.forEach((b) => b.addEventListener("click", () => { target = +b.dataset.cups; store.set("pbf-water-target", target); count = Math.min(count, target); save(); paint(); }));
    paint();
  }

  /* ---------- Lesson 4: The world Grandma Peggy knew (quiz) ---------- */
  function quiz() {
    const box = $(".lg-quiz"); if (!box) return;
    const Q = [
      { q: "Duke Ellington, who the family remembers visiting Grandma Peggy's house, was born in which city?", o: ["New Orleans", "Washington, D.C.", "Chicago", "Harlem, New York"], a: 1, why: "Edward Kennedy \"Duke\" Ellington was born in Washington, D.C., in 1899 and grew up there before taking his band to New York." },
      { q: "Washington's U Street corridor was so full of theaters and jazz clubs that it earned what nickname?", o: ["Tin Pan Alley", "The Great White Way", "Black Broadway", "Music Row"], a: 2, why: "U Street was known as \"Black Broadway\", the heart of Black arts, business and nightlife in Washington, D.C., before Harlem's Renaissance took the spotlight." },
      { q: "Before his first book was published, poet Langston Hughes worked in Washington, D.C. as what?", o: ["A newspaper editor", "A hotel busboy", "A jazz pianist", "A schoolteacher"], a: 1, why: "In 1925 Hughes bussed tables at the Wardman Park Hotel, where he left poems beside the plate of poet Vachel Lindsay. His first book, The Weary Blues, followed in 1926." },
      { q: "Saxophonist and singer Bull Moose Jackson, Grandma Peggy's husband for a time, had a number 1 R&B hit with which song?", o: ["\"I Love You, Yes I Do\"", "\"Take the A Train\"", "\"At Last\"", "\"Mood Indigo\""], a: 0, why: "\"I Love You, Yes I Do\" (1947) sold about a million copies and topped the R&B chart. \"Take the A Train\" and \"Mood Indigo\" are Ellington classics, and \"At Last\" belongs to Etta James." },
      { q: "After his touring years, Bull Moose Jackson took a job at which Washington, D.C. institution?", o: ["The Smithsonian", "Howard University", "The Kennedy Center", "The Library of Congress"], a: 1, why: "When rock and roll changed the music business, he worked in Howard University's food service before returning to the stage in the 1980s." },
    ];
    let i = 0, score = 0;
    const card = $(".lg-q", box), bar = $(".lg-q-bar span", box), next = $("[data-quiz-next]", box);
    const render = () => {
      if (i >= Q.length) {
        bar.textContent = `Score: ${score} of ${Q.length}`;
        card.innerHTML = `<h3>${score === Q.length ? "Perfect. Grandma Peggy would be proud." : `You scored ${score} of ${Q.length}.`}</h3><p class="lg-why">Every answer is part of the world that raised the women who raised our founder. Share the quiz with someone who loves this music.</p>`;
        next.textContent = "Play again"; next.hidden = false; card.querySelector("h3").setAttribute("tabindex", "-1"); card.querySelector("h3").focus(); return;
      }
      const it = Q[i]; bar.textContent = `Question ${i + 1} of ${Q.length}`; next.hidden = true; next.textContent = i === Q.length - 1 ? "See my score" : "Next question";
      card.innerHTML = `<h3 tabindex="-1">${it.q}</h3><div class="lg-opts" role="group" aria-label="Answers">${it.o.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join("")}</div><p class="lg-why" role="status" aria-live="polite"></p>`;
      $$(".lg-opts button", card).forEach((b) => b.addEventListener("click", () => {
        const j = +b.dataset.j, ok = j === it.a; if (ok) score++;
        $$(".lg-opts button", card).forEach((x, k) => { x.disabled = true; if (k === it.a) x.classList.add("right"); else if (k === j) x.classList.add("wrong"); });
        $(".lg-why", card).textContent = (ok ? "Correct. " : "Not quite. ") + it.why;
        next.hidden = false; next.focus();
      }));
    };
    next.addEventListener("click", () => { if (i >= Q.length) { i = 0; score = 0; } else i++; render(); if (i < Q.length) card.querySelector("h3").focus(); });
    render();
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
      go.textContent = `Give ${b.dataset.label} securely`;
    };
    btns.forEach((b) => b.addEventListener("click", () => pick(b)));
    honor?.addEventListener("change", () => { $("[data-honor-note]", box).hidden = !honor.checked; });
    pick(btns.find((b) => b.getAttribute("aria-pressed") === "true") || btns[0]);
  }
})();
