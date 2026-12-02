/* =========================================================
   Brahma Studio — site behaviour
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- footer year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- nav: scrolled state ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- nav: mobile menu ---------- */
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- nav: highlight current section ---------- */
  const navMap = new Map($$("a[href^='#']:not(.btn)", links).map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = navMap.get(entry.target.id);
        if (link && entry.isIntersecting) {
          navMap.forEach((l) => l.classList.remove("is-active"));
          link.classList.add("is-active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  navMap.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* ---------- reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  const observeReveal = (root = document) => {
    $$(".reveal:not(.is-in)", root).forEach((el, i) => {
      // small stagger for siblings
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 90}ms`;
      revealObserver.observe(el);
    });
  };

  /* =========================================================
     WORK GRID
     ========================================================= */
  const grid = $("#workGrid");
  const projects = typeof PROJECTS !== "undefined" ? PROJECTS : [];
  const labels = typeof CATEGORY_LABELS !== "undefined" ? CATEGORY_LABELS : {};

  function parseYouTube(url) {
    if (!url) return null;
    const m = String(url).match(
      /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (m) return { id: m[1], vertical: /\/shorts\//.test(url) };
    if (/^[A-Za-z0-9_-]{11}$/.test(url)) return { id: url, vertical: false };
    return null;
  }

  const posterTints = [
    ["rgba(201,164,92,.28)", "rgba(110,60,40,.30)"],
    ["rgba(90,120,170,.28)", "rgba(201,164,92,.18)"],
    ["rgba(140,80,150,.26)", "rgba(40,90,110,.26)"],
    ["rgba(170,70,60,.26)", "rgba(201,164,92,.20)"],
  ];

  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>';

  function escapeHTML(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderProjects() {
    const frag = document.createDocumentFragment();

    projects.forEach((p, i) => {
      const yt = parseYouTube(p.youtube);
      const label = labels[p.category] || p.category || "";
      const el = document.createElement(yt ? "button" : "article");
      el.className = "card reveal" + (p.featured ? " card--featured" : "");
      el.dataset.category = p.category || "";
      if (yt) {
        el.type = "button";
        el.setAttribute("aria-label", `Play: ${p.title}`);
      }

      let media;
      if (yt) {
        media = `
          <img src="https://i.ytimg.com/vi/${yt.id}/maxresdefault.jpg" alt="" loading="lazy" decoding="async" data-id="${yt.id}" />
          <span class="card__play">${playIcon}</span>`;
      } else {
        const [a, b] = posterTints[i % posterTints.length];
        media = `
          <div class="card__poster" style="--poster-a:${a};--poster-b:${b}">
            <span>Coming soon</span>
          </div>`;
      }

      el.innerHTML = `
        <div class="card__media">
          ${media}
          ${label ? `<span class="card__badge">${escapeHTML(label)}</span>` : ""}
        </div>
        <div class="card__body">
          ${p.featured ? `<p class="card__kicker">Featured Film</p>` : ""}
          <p class="card__meta">${escapeHTML(p.year || "")}</p>
          <h3 class="card__title">${escapeHTML(p.title)}</h3>
          ${p.description ? `<p class="card__desc">${escapeHTML(p.description)}</p>` : ""}
          ${p.featured && yt ? `<span class="btn btn--gold btn--small card__watch">▶ Watch Film</span>` : ""}
        </div>`;

      if (yt) {
        el.addEventListener("click", () => openModal(p, yt));
        const img = $("img", el);
        // YouTube serves a tiny 120px grey image when no HD thumbnail exists — fall back.
        const fallback = () => {
          if (!img.dataset.fallback) {
            img.dataset.fallback = "1";
            img.src = `https://i.ytimg.com/vi/${yt.id}/hqdefault.jpg`;
          }
        };
        img.addEventListener("error", fallback);
        img.addEventListener("load", () => { if (img.naturalWidth <= 120) fallback(); });
      }

      frag.appendChild(el);
    });

    grid.appendChild(frag);
  }

  renderProjects();

  /* ---------- filters ---------- */
  const filterBtns = $$(".filter");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      $$(".card", grid).forEach((card) => {
        const show = f === "all" || card.dataset.category === f;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-in");
      });
    });
  });

  // hide filter buttons for categories with no projects
  filterBtns.forEach((btn) => {
    const f = btn.dataset.filter;
    if (f !== "all" && !projects.some((p) => p.category === f)) btn.hidden = true;
  });

  /* =========================================================
     VIDEO MODAL
     ========================================================= */
  const modal = $("#modal");
  const modalFrame = $("#modalFrame");
  const modalDialog = $(".modal__dialog", modal);
  let lastFocus = null;

  function openModal(p, yt) {
    lastFocus = document.activeElement;
    modalDialog.classList.toggle("is-vertical", yt.vertical);
    modalFrame.innerHTML = `<iframe
      src="https://www.youtube-nocookie.com/embed/${yt.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
      title="${escapeHTML(p.title)}"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowfullscreen></iframe>`;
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

  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!modal.hidden) closeModal();
      else if (links.classList.contains("is-open")) setMenu(false);
    }
  });

  /* =========================================================
     CONTACT FORM → opens the visitor's email app
     ========================================================= */
  const STUDIO_EMAIL = "bbhardwaj1470@gmail.com";
  const form = $("#contactForm");
  const note = $("#formNote");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach((input) => {
      const valid = input.value.trim() !== "" && (input.type !== "email" || /^\S+@\S+\.\S+$/.test(input.value.trim()));
      input.closest(".field").classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      note.textContent = "Please fill in your name, a valid email and a short message.";
      return;
    }

    const data = new FormData(form);
    const subject = `New project enquiry — ${data.get("type")}`;
    const body =
      `Name: ${data.get("name")}\n` +
      `Email: ${data.get("email")}\n` +
      `Project type: ${data.get("type")}\n\n` +
      `${data.get("message")}`;

    window.location.href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Your email app should open now. If it doesn’t, email us directly at " + STUDIO_EMAIL;
  });

  $$("input, textarea", form).forEach((input) =>
    input.addEventListener("input", () => input.closest(".field").classList.remove("is-invalid"))
  );

  /* =========================================================
     HERO — drifting cosmic dust
     ========================================================= */
  const canvas = $("#heroCanvas");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, particles = [], rafId = null, running = false;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(170, Math.round((w * h) / 8500));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.4 + 0.3,
      z: Math.random() * 0.8 + 0.2, // depth: affects speed & parallax
      vy: -(Math.random() * 0.25 + 0.05),
      vx: (Math.random() - 0.5) * 0.08,
      t: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.55,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    for (const p of particles) {
      if (!reduceMotion) {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        p.t += 0.015;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
      }
      const px = p.x + mouse.x * 18 * p.z;
      const py = p.y + mouse.y * 18 * p.z;
      const alpha = (0.35 + Math.sin(p.t) * 0.3) * p.z + 0.1;
      ctx.beginPath();
      ctx.arc(px, py, p.r * (0.6 + p.z), 0, Math.PI * 2);
      ctx.fillStyle = p.gold ? `rgba(233,205,142,${alpha})` : `rgba(236,231,223,${alpha * 0.7})`;
      ctx.fill();
    }
  }

  function loop() {
    draw();
    rafId = requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduceMotion) return;
    running = true;
    loop();
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  resize();
  draw();
  window.addEventListener("resize", () => { resize(); draw(); });
  window.addEventListener("pointermove", (e) => {
    mouse.tx = e.clientX / window.innerWidth - 0.5;
    mouse.ty = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  // only animate while the hero is on screen
  let heroVisible = true;
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    heroVisible ? start() : stop();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden || !heroVisible ? stop() : start()));

  /* ---------- kick off reveals (after cards are rendered) ---------- */
  observeReveal();
})();
