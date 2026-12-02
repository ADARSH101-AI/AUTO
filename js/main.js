/* =========================================================
   Brahma Studio — site behaviour
   No dependencies. Everything degrades to a readable static page.
   ========================================================= */
(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const projects = typeof PROJECTS !== "undefined" ? PROJECTS : [];
  const labels = typeof CATEGORY_LABELS !== "undefined" ? CATEGORY_LABELS : {};
  // Preview mode (e.g. a sandboxed preview page): videos open on YouTube, thumbnails are inlined.
  const PREVIEW = !!window.PREVIEW;

  function escapeHTML(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function parseYouTube(url) {
    if (!url) return null;
    const m = String(url).match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (m) return { id: m[1], vertical: /\/shorts\//.test(url) };
    if (/^[A-Za-z0-9_-]{11}$/.test(url)) return { id: url, vertical: false };
    return null;
  }

  function thumb(id, small) {
    if (small && window.THUMBS_SM && window.THUMBS_SM[id]) return window.THUMBS_SM[id];
    if (window.THUMBS && window.THUMBS[id]) return window.THUMBS[id];
    return `https://i.ytimg.com/vi/${id}/${small ? "mqdefault" : "maxresdefault"}.jpg`;
  }

  // YouTube serves a tiny grey image when no HD thumbnail exists — fall back to hqdefault.
  function guardThumb(img, id) {
    const fallback = () => {
      if (img.dataset.fb) return;
      img.dataset.fb = "1";
      img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    };
    img.addEventListener("error", fallback);
    img.addEventListener("load", () => { if (img.naturalWidth > 0 && img.naturalWidth <= 120) fallback(); });
  }

  const items = projects.map((p) => ({ ...p, yt: parseYouTube(p.youtube) })).filter((p) => p.yt);

  /* ---------- year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* =========================================================
     INTRO LOADER
     ========================================================= */
  const loader = $("#loader");
  const start = performance.now();
  document.body.classList.add("is-loading");
  let introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    const wait = reduceMotion ? 0 : Math.max(0, 1900 - (performance.now() - start));
    setTimeout(() => {
      if (loader) loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      setTimeout(() => root.classList.add("is-ready"), reduceMotion ? 0 : 250);
      setTimeout(() => loader && loader.remove(), 1400);
    }, wait);
  }
  if (document.readyState === "complete") finishIntro();
  else window.addEventListener("load", finishIntro, { once: true });
  setTimeout(finishIntro, 2600); // never wait longer than this

  /* =========================================================
     HERO — wall of films + rotating word
     ========================================================= */
  const wall = $("#heroWall");
  if (wall && items.length) {
    const ids = items.map((p) => p.yt.id);
    const cols = window.innerWidth < 640 ? 4 : 6;
    let html = "";
    for (let c = 0; c < cols; c++) {
      // rotate the list per column so neighbours differ
      const k = (c * 5) % ids.length;
      const list = ids.slice(k).concat(ids.slice(0, k)).slice(0, 7);
      const imgs = list.map((id) => `<img src="${thumb(id, true)}" alt="" loading="eager" decoding="async" />`).join("");
      html += `<div class="wall__col" style="--dur:${48 + (c % 3) * 14}s">${imgs}${imgs}</div>`;
    }
    wall.innerHTML = html;
  }

  const rotator = $("#rotator");
  if (rotator && !reduceMotion) {
    const words = $$("span", rotator);
    let i = 0;
    setInterval(() => {
      const cur = words[i];
      i = (i + 1) % words.length;
      const next = words[i];
      cur.classList.remove("is-active");
      cur.classList.add("is-leaving");
      next.classList.remove("is-leaving");
      next.classList.add("is-active");
      setTimeout(() => cur.classList.remove("is-leaving"), 900);
    }, 2400);
  }

  /* =========================================================
     NAV
     ========================================================= */
  const nav = $("#nav");
  let lastY = window.scrollY;
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const menuOpen = () => links.classList.contains("is-open");

  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!menuOpen()));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  const navMap = new Map($$("a[href^='#']:not(.btn)", links).map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const link = navMap.get(entry.target.id);
      if (link && entry.isIntersecting) {
        navMap.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navMap.forEach((_, id) => { const el = document.getElementById(id); if (el) sectionObserver.observe(el); });

  /* =========================================================
     REVEAL
     ========================================================= */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  function observeReveal(scope = document) {
    $$(".reveal:not(.is-in)", scope).forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 90}ms`;
      revealObserver.observe(el);
    });
  }

  /* =========================================================
     STATEMENT — words light up as you scroll
     ========================================================= */
  const statement = $("#statementText");
  let words = [];
  if (statement) {
    const golden = /^(cinema|film|frame|watching)/i;
    statement.innerHTML = statement.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w${golden.test(w) ? " gold" : ""}">${escapeHTML(w)}</span>`).join(" ");
    words = $$(".w", statement);
  }

  /* =========================================================
     REEL — top films, horizontal on scroll (desktop) / swipe (mobile)
     ========================================================= */
  const reel = $("#reel");
  const reelTrack = $("#reelTrack");
  const reelBar = $("#reelBar");
  const reelViewport = $(".reel__viewport");
  const desktopReel = window.matchMedia("(min-width: 901px)");
  let reelDistance = 0;

  function videoAttrs(p) {
    const href = `https://www.youtube.com/watch?v=${p.yt.id}`;
    return `href="${href}" target="_blank" rel="noopener" data-id="${p.yt.id}" data-cursor="Play"`;
  }

  if (reelTrack) {
    reelTrack.innerHTML = items.slice(0, 7).map((p, i) => `
      <a class="film" ${videoAttrs(p)} aria-label="Watch: ${escapeHTML(p.title)}">
        <img src="${thumb(p.yt.id)}" alt="" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" data-thumb="${p.yt.id}" />
        <span class="film__num">${String(i + 1).padStart(2, "0")}</span>
        <div class="film__body">
          <span class="film__cat">${escapeHTML(labels[p.category] || "")}</span>
          <h3 class="film__title">${escapeHTML(p.title)}</h3>
          <span class="film__watch"><i>▶</i> Watch film</span>
        </div>
      </a>`).join("");
  }

  function sizeReel() {
    if (!reel || !reelTrack) return;
    if (desktopReel.matches && !reduceMotion) {
      reelDistance = Math.max(0, reelTrack.scrollWidth - window.innerWidth);
      reel.style.height = `${window.innerHeight + reelDistance}px`;
    } else {
      reelDistance = 0;
      reel.style.height = "";
      reelTrack.style.transform = "";
    }
  }

  if (reelViewport) {
    reelViewport.addEventListener("scroll", () => {
      if (desktopReel.matches) return;
      const max = reelViewport.scrollWidth - reelViewport.clientWidth;
      if (reelBar) reelBar.style.transform = `scaleX(${max > 0 ? reelViewport.scrollLeft / max : 0})`;
    }, { passive: true });
  }

  /* =========================================================
     LIBRARY GRID
     ========================================================= */
  const grid = $("#workGrid");
  if (grid) {
    grid.innerHTML = items.map((p) => `
      <a class="card reveal" ${videoAttrs(p)} data-category="${escapeHTML(p.category)}" aria-label="Watch: ${escapeHTML(p.title)}">
        <div class="card__media">
          <img src="${thumb(p.yt.id)}" alt="" loading="lazy" decoding="async" data-thumb="${p.yt.id}" />
          ${labels[p.category] ? `<span class="card__badge">${escapeHTML(labels[p.category])}</span>` : ""}
        </div>
        <div class="card__body">
          <p class="card__meta">${escapeHTML(p.year || "")}</p>
          <h3 class="card__title">${escapeHTML(p.title)}</h3>
          ${p.description ? `<p class="card__desc">${escapeHTML(p.description)}</p>` : ""}
        </div>
      </a>`).join("");
  }
  $$("img[data-thumb]").forEach((img) => { if (!window.THUMBS) guardThumb(img, img.dataset.thumb); });

  // filters
  const filterBtns = $$(".filter");
  filterBtns.forEach((btn) => {
    const f = btn.dataset.filter;
    if (f !== "all" && !items.some((p) => p.category === f)) btn.hidden = true;
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => { const on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", String(on)); });
      $$(".card", grid).forEach((card) => {
        const show = f === "all" || card.dataset.category === f;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-in");
      });
    });
  });

  // 3D tilt on cards
  if (finePointer && !reduceMotion) {
    $$(".card", grid).forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* =========================================================
     VIDEO MODAL (full site) — preview mode just follows the link
     ========================================================= */
  const modal = $("#modal");
  const modalFrame = $("#modalFrame");
  const modalDialog = modal && $(".modal__dialog", modal);
  let lastFocus = null;

  function openModal(p) {
    lastFocus = document.activeElement;
    modalDialog.classList.toggle("is-vertical", p.yt.vertical);
    modalFrame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${p.yt.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
      title="${escapeHTML(p.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    $("#modalTitle").textContent = p.title;
    $("#modalDesc").textContent = p.description || "";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal__close", modal).focus();
  }
  function closeModal() {
    modal.hidden = true;
    modalFrame.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  if (modal) {
    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
    if (!PREVIEW) {
      document.addEventListener("click", (e) => {
        const a = e.target.closest("a[data-id]");
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        const p = items.find((it) => it.yt.id === a.dataset.id);
        if (!p) return;
        e.preventDefault();
        openModal(p);
      });
    }
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal && !modal.hidden) closeModal();
    else if (menuOpen()) setMenu(false);
  });

  /* =========================================================
     SERVICES — floating preview follows the cursor
     ========================================================= */
  const svcFloat = $("#svcFloat");
  const svcImg = $("#svcFloatImg");
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const floatPos = { x: pointer.x, y: pointer.y };
  if (svcFloat && finePointer) {
    $$(".svc__row").forEach((row) => {
      row.addEventListener("pointerenter", () => {
        const id = row.dataset.thumb;
        if (id) svcImg.src = thumb(id);
        svcFloat.classList.add("is-on");
      });
      row.addEventListener("pointerleave", () => svcFloat.classList.remove("is-on"));
    });
  }

  /* =========================================================
     CURSOR + MAGNETIC BUTTONS + CTA GLOW
     ========================================================= */
  const cursor = $("#cursor");
  const cursorLabel = $("#cursorLabel");
  const cur = { x: pointer.x, y: pointer.y };
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (cursor && e.pointerType === "mouse") cursor.classList.add("is-visible");
  }, { passive: true });
  document.addEventListener("pointerleave", () => cursor && cursor.classList.remove("is-visible"));

  if (cursor && finePointer) {
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      cursor.classList.toggle("is-big", !!t);
      cursorLabel.textContent = t ? t.dataset.cursor : "";
    });
  }

  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  const cta = $("#cta");
  const ctaGlow = $("#ctaGlow");
  if (cta && ctaGlow && finePointer && !reduceMotion) {
    cta.addEventListener("pointermove", (e) => {
      const r = cta.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height * 0.6;
      ctaGlow.style.transform = `translate(${x * 0.5}px, ${y * 0.5}px)`;
    });
  }

  /* =========================================================
     ONE ANIMATION LOOP for everything scroll / pointer driven
     ========================================================= */
  const processLine = $("#processLine");
  const processEl = $(".process");
  const heroEl = $(".hero");

  function frame() {
    const vh = window.innerHeight;
    const y = window.scrollY;

    // nav: solid after scrolling, hides on the way down
    if (nav) {
      nav.classList.toggle("is-scrolled", y > 40);
      if (!menuOpen()) nav.classList.toggle("is-hidden", y > lastY && y > vh * 0.8);
      lastY = y;
    }

    // hero wall parallax
    if (wall && heroEl && y < vh * 1.2) {
      const mx = (pointer.x / window.innerWidth - 0.5) * 30;
      const my = (pointer.y / vh - 0.5) * 20;
      wall.style.translate = `${-mx}px ${-my + y * 0.25}px`;
    }

    // statement words
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25), 0, 1);
      const lit = Math.round(p * words.length);
      for (let i = 0; i < words.length; i++) words[i].style.opacity = i < lit ? 1 : 0.16;
    }

    // reel
    if (reel && reelDistance > 0) {
      const r = reel.getBoundingClientRect();
      const p = clamp(-r.top / reelDistance, 0, 1);
      reelTrack.style.transform = `translate3d(${-p * reelDistance}px,0,0)`;
      if (reelBar) reelBar.style.transform = `scaleX(${p})`;
    }

    // process line
    if (processLine && processEl) {
      const r = processEl.getBoundingClientRect();
      processLine.style.transform = `scaleX(${clamp((vh * 0.85 - r.top) / (vh * 0.6), 0, 1)})`;
    }

    // cursor + floating preview (eased)
    cur.x += (pointer.x - cur.x) * 0.22;
    cur.y += (pointer.y - cur.y) * 0.22;
    if (cursor) cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
    if (svcFloat) {
      floatPos.x += (pointer.x - floatPos.x) * 0.12;
      floatPos.y += (pointer.y - floatPos.y) * 0.12;
      svcFloat.style.left = `${floatPos.x}px`;
      svcFloat.style.top = `${floatPos.y}px`;
    }

    requestAnimationFrame(frame);
  }

  /* =========================================================
     CONTACT FORM → opens the visitor's email app
     ========================================================= */
  const STUDIO_EMAIL = "bbhardwaj1470@gmail.com";
  const form = $("#contactForm");
  const note = $("#formNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("[required]", form).forEach((input) => {
        const v = input.value.trim();
        const valid = v !== "" && (input.type !== "email" || /^\S+@\S+\.\S+$/.test(v));
        input.closest(".field").classList.toggle("is-invalid", !valid);
        if (!valid) ok = false;
      });
      if (!ok) { note.textContent = "Please fill in your name, a valid email and a short message."; return; }
      const data = new FormData(form);
      const subject = `New project enquiry — ${data.get("type")}`;
      const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nProject type: ${data.get("type")}\n\n${data.get("message")}`;
      window.location.href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = `Your email app should open now. If it doesn’t, email us directly at ${STUDIO_EMAIL}`;
    });
    $$("input, textarea", form).forEach((input) => input.addEventListener("input", () => input.closest(".field").classList.remove("is-invalid")));
  }

  /* =========================================================
     TEAM
     ========================================================= */
  const teamGrid = $("#teamGrid");
  const team = typeof TEAM !== "undefined" ? TEAM : [];
  if (teamGrid) {
    if (!team.length) {
      const sec = $("#team");
      if (sec) sec.hidden = true;
    } else {
      const initials = (n) => String(n).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
      teamGrid.innerHTML = team.map((m) => `
        <li class="member reveal">
          <div class="member__photo">
            ${m.photo ? `<img src="${escapeHTML(m.photo)}" alt="${escapeHTML(m.name)}" loading="lazy" decoding="async" />`
                      : `<span class="member__initials" aria-hidden="true">${escapeHTML(initials(m.name))}</span>`}
          </div>
          <h3 class="member__name">${escapeHTML(m.name)}</h3>
          ${m.role ? `<p class="member__role">${escapeHTML(m.role)}</p>` : ""}
        </li>`).join("");
    }
  }

  /* =========================================================
     BOOK A CALL — pick a date + IST slot, send by WhatsApp / email,
     or add to Google Calendar with the studio invited as a guest
     ========================================================= */
  const bookForm = $("#bookForm");
  if (bookForm) {
    const B = Object.assign({
      daysAhead: 21, closedDays: [0], slots: ["11:00", "12:00", "15:00", "16:00", "17:00", "18:00"],
      durationMinutes: 20, minNoticeHours: 2, whatsapp: "919759268617", email: "bbhardwaj1470@gmail.com",
    }, typeof BOOKING !== "undefined" ? BOOKING : {});
    const IST = 330; // minutes ahead of UTC
    const datesEl = $("#bookDates");
    const slotsEl = $("#bookSlots");
    const monthEl = $("#bookMonth");
    const summaryEl = $("#bookSummary");
    const noteEl = $("#bookNote");
    const doneEl = $("#bookDone");
    let picked = { date: null, time: null };

    // "now" as IST wall-clock time, kept in a UTC Date for simple maths
    const nowIST = () => new Date(Date.now() + IST * 60000);
    const t0 = nowIST();
    const today = Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth(), t0.getUTCDate());
    const fmt = (ms, opts) => new Date(ms).toLocaleDateString("en-IN", Object.assign({ timeZone: "UTC" }, opts));
    const to12 = (hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
    };
    const slotMs = (dayMs, hhmm) => { const [h, m] = hhmm.split(":").map(Number); return dayMs + (h * 60 + m) * 60000; };
    const slotOpen = (dayMs, hhmm) => slotMs(dayMs, hhmm) > nowIST().getTime() + B.minNoticeHours * 3600000;

    const days = [];
    for (let i = 0; i < B.daysAhead; i++) {
      const ms = today + i * 86400000;
      const dow = new Date(ms).getUTCDay();
      days.push({ ms, open: !B.closedDays.includes(dow) && B.slots.some((t) => slotOpen(ms, t)) });
    }

    datesEl.innerHTML = days.map((d, i) => `
      <button type="button" class="date" data-i="${i}" role="option" aria-selected="false" ${d.open ? "" : "disabled"}
        aria-label="${fmt(d.ms, { weekday: "long", day: "numeric", month: "long" })}${d.open ? "" : " (unavailable)"}">
        <small>${i === 0 ? "Today" : fmt(d.ms, { weekday: "short" })}</small>
        <b>${fmt(d.ms, { day: "numeric" })}</b>
        <em>${fmt(d.ms, { month: "short" })}</em>
      </button>`).join("");

    function setMonth() {
      const first = $$(".date", datesEl).find((b) => b.offsetLeft + b.offsetWidth > datesEl.scrollLeft + 4);
      const ms = picked.date !== null ? picked.date : days[first ? +first.dataset.i : 0].ms;
      monthEl.textContent = fmt(ms, { month: "long", year: "numeric" });
    }

    function renderSlots() {
      if (picked.date === null) { slotsEl.innerHTML = `<p class="book__empty">Choose a date first.</p>`; return; }
      slotsEl.innerHTML = B.slots.map((t) => {
        const ok = slotOpen(picked.date, t);
        const sel = picked.time === t;
        return `<button type="button" class="slot${sel ? " is-selected" : ""}" data-t="${t}" role="option" aria-selected="${sel}" ${ok ? "" : "disabled"}>${to12(t)}</button>`;
      }).join("");
    }

    function renderSummary() {
      if (picked.date === null || !picked.time) {
        summaryEl.textContent = picked.date === null ? "Pick a date and time to continue." : "Now pick a time.";
        return;
      }
      summaryEl.innerHTML = `Your call: <b>${fmt(picked.date, { weekday: "long", day: "numeric", month: "long" })}</b> at <b>${to12(picked.time)} IST</b> · ${B.durationMinutes} min`;
    }

    datesEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".date");
      if (!btn || btn.disabled) return;
      $$(".date", datesEl).forEach((b) => { b.classList.toggle("is-selected", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
      picked = { date: days[+btn.dataset.i].ms, time: null };
      renderSlots(); renderSummary(); setMonth();
    });
    slotsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".slot");
      if (!btn || btn.disabled) return;
      picked.time = btn.dataset.t;
      renderSlots(); renderSummary();
    });
    const scrollDates = (dir) => datesEl.scrollBy({ left: dir * datesEl.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
    $("#datePrev").addEventListener("click", () => scrollDates(-1));
    $("#dateNext").addEventListener("click", () => scrollDates(1));
    datesEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); scrollDates(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollDates(-1); }
    });

    // preselect the first available day
    const firstOpen = $(".date:not(:disabled)", datesEl);
    if (firstOpen) firstOpen.click();
    else { renderSlots(); renderSummary(); setMonth(); }

    const gcal = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

    bookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#b-name"), email = $("#b-email");
      let ok = true;
      [name, email].forEach((input) => {
        const v = input.value.trim();
        const valid = v !== "" && (input.type !== "email" || /^\S+@\S+\.\S+$/.test(v));
        input.closest(".field").classList.toggle("is-invalid", !valid);
        if (!valid) ok = false;
      });
      if (picked.date === null || !picked.time) { noteEl.textContent = "Please choose a date and a time."; return; }
      if (!ok) { noteEl.textContent = "Please add your name and a valid email."; return; }
      noteEl.textContent = "";

      const checked = bookForm.querySelector("input[name=calltype]:checked");
      const type = checked ? checked.value : "Google Meet";
      const phone = $("#b-phone").value.trim();
      const topic = $("#b-topic").value.trim();
      const when = `${fmt(picked.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}, ${to12(picked.time)} IST`;
      const lines = [
        "Hi Brahma Studio! I'd like to book a call.",
        "",
        `Date & time: ${when}`,
        `Call type: ${type}`,
        `Name: ${name.value.trim()}`,
        `Email: ${email.value.trim()}`,
      ];
      if (phone) lines.push(`WhatsApp/Phone: ${phone}`);
      if (topic) lines.push(`Project: ${topic}`);
      const msg = lines.join("\n");

      const startUTC = slotMs(picked.date, picked.time) - IST * 60000;
      const endUTC = startUTC + B.durationMinutes * 60000;
      const cal = new URL("https://calendar.google.com/calendar/render");
      cal.searchParams.set("action", "TEMPLATE");
      cal.searchParams.set("text", `Call: ${name.value.trim()} × Brahma Studio`);
      cal.searchParams.set("dates", `${gcal(startUTC)}/${gcal(endUTC)}`);
      cal.searchParams.set("details", msg);
      cal.searchParams.set("location", type);
      cal.searchParams.set("add", B.email);

      $("#bookWa").href = `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(msg)}`;
      $("#bookMail").href = `mailto:${B.email}?subject=${encodeURIComponent("Call request: " + when)}&body=${encodeURIComponent(msg)}`;
      $("#bookCal").href = cal.toString();
      $("#bookWhen").textContent = `${fmt(picked.date, { weekday: "long", day: "numeric", month: "long" })} · ${to12(picked.time)} IST · ${type}`;

      bookForm.hidden = true;
      doneEl.hidden = false;
      $("#bookPanel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });

    $("#bookChange").addEventListener("click", () => { doneEl.hidden = true; bookForm.hidden = false; });
    [$("#b-name"), $("#b-email")].forEach((i) => i.addEventListener("input", () => i.closest(".field").classList.remove("is-invalid")));
  }

  /* ---------- go ---------- */
  sizeReel();
  window.addEventListener("resize", sizeReel);
  window.addEventListener("load", sizeReel);
  desktopReel.addEventListener?.("change", sizeReel);
  observeReveal();
  requestAnimationFrame(frame);
})();
