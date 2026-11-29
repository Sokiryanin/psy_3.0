/* =========================================================
   Альона Снігур — interactions
   ========================================================= */

/* ---------------------------------------------------------
   1. РОЗКЛАД ГРУП — редагуйте тут
   category: "adults" | "teens" | "parents"
   date: "РРРР-ММ-ДДTГГ:ХХ" (київський час)
   payUrl: посилання на оплату WayForPay
   Групи з минулою датою автоматично ховаються.
   --------------------------------------------------------- */
const GROUPS = [
  {
    category: "adults",
    title: "Тіло без війни",
    desc: "Група для жінок, які хочуть мати тепліші стосунки зі своїм тілом, їжею та собою. Образ тіла, тривога, внутрішній критик.",
    date: "2026-12-03T19:00",
    duration: 90,
    seats: 8, seatsLeft: 3,
    price: 800,
    payUrl: "https://secure.wayforpay.com/payment/s0f1a2b3c4d5" // ← замініть на реальне посилання
  },
  {
    category: "parents",
    title: "Група для батьків",
    desc: "Для батьків, чиї діти зіткнулися з РХП. Як підтримувати, не контролюючи, і берегти себе в процесі.",
    date: "2026-12-06T11:00",
    duration: 90,
    seats: 8, seatsLeft: 5,
    price: 800,
    payUrl: "https://secure.wayforpay.com/payment/s0f1a2b3c4d6"
  },
  {
    category: "teens",
    title: "Я і моє тіло",
    desc: "Мала група для підлітків 14–17 років: арттерапевтичні практики, емоції, тиск соцмереж та порівняння.",
    date: "2026-12-09T17:30",
    duration: 90,
    seats: 6, seatsLeft: 2,
    price: 800,
    payUrl: "https://secure.wayforpay.com/payment/s0f1a2b3c4d7"
  },
  {
    category: "adults",
    title: "Одна одній: про переїдання",
    desc: "Компульсивне та емоційне переїдання: що за ним стоїть і як знаходити інші способи турботи про себе.",
    date: "2026-12-15T19:00",
    duration: 90,
    seats: 8, seatsLeft: 6,
    price: 800,
    payUrl: "https://secure.wayforpay.com/payment/s0f1a2b3c4d8"
  },
  {
    category: "parents",
    title: "Їжа за сімейним столом",
    desc: "Тематична зустріч для батьків: конфлікти навколо їжі, як говорити з дитиною та що робити, коли симптоми повертаються.",
    date: "2027-01-10T11:00",
    duration: 90,
    seats: 8, seatsLeft: 8,
    price: 800,
    payUrl: "https://secure.wayforpay.com/payment/s0f1a2b3c4d9"
  }
];

const CATEGORY_LABEL = { adults: "Дорослі", teens: "Підлітки", parents: "Батьки" };
const MONTHS = ["січ", "лют", "бер", "квіт", "трав", "черв", "лип", "серп", "вер", "жовт", "лист", "груд"];
const WEEKDAYS = ["неділя", "понеділок", "вівторок", "середа", "четвер", "п’ятниця", "субота"];

/* ---------------------------------------------------------
   helpers
   --------------------------------------------------------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const headerOffset = () => ($("[data-header]")?.offsetHeight || 80) + 12;

let lenis = null;

/* ---------------------------------------------------------
   preloader → ready
   --------------------------------------------------------- */
function finishLoading() {
  if (!document.body.classList.contains("is-loading")) return;
  document.body.classList.remove("is-loading");
  setTimeout(() => document.body.classList.add("is-ready"), 350);
}
window.addEventListener("load", () => setTimeout(finishLoading, 500));
setTimeout(finishLoading, 2500); // safety net

/* ---------------------------------------------------------
   smooth scroll (Lenis)
   --------------------------------------------------------- */
function initLenis() {
  if (reduceMotion || typeof window.Lenis !== "function") return;
  lenis = new window.Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  if (window.gsap && window.ScrollTrigger) {
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add(time => lenis.raf(time * 1000));
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

function scrollToTarget(hash) {
  const target = hash === "#top" ? document.body : $(hash);
  if (!target) return;
  if (lenis) lenis.scrollTo(target === document.body ? 0 : target, { offset: -headerOffset(), duration: 1.4 });
  else window.scrollTo({ top: target === document.body ? 0 : target.getBoundingClientRect().top + scrollY - headerOffset(), behavior: reduceMotion ? "auto" : "smooth" });
}

function initAnchors() {
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-scroll]");
    if (!a) return;
    const hash = a.getAttribute("href");
    if (!hash || !hash.startsWith("#")) return;
    e.preventDefault();
    const wasOpen = closeMenu();
    setTimeout(() => scrollToTarget(hash), wasOpen ? 450 : 0);
    history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
  });
  // arriving with a hash from another page
  if (location.hash && $(location.hash)) setTimeout(() => scrollToTarget(location.hash), 900);
}

/* ---------------------------------------------------------
   header: sticky glass + active section + hover pill
   --------------------------------------------------------- */
function initHeader() {
  const header = $("[data-header]");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 30);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  const nav = $(".nav");
  const pill = $(".nav__pill");
  const links = $$(".nav__list a");
  if (!nav || !pill) return;

  const movePill = el => {
    if (!el) { pill.style.opacity = 0; return; }
    const r = el.getBoundingClientRect(), n = nav.getBoundingClientRect();
    pill.style.width = r.width + "px";
    pill.style.transform = `translateX(${r.left - n.left}px)`;
    pill.style.opacity = 1;
  };
  const current = () => links.find(l => l.classList.contains("is-active"));
  links.forEach(l => l.addEventListener("mouseenter", () => movePill(l)));
  nav.addEventListener("mouseleave", () => movePill(current()));

  const sections = links.map(l => $(l.getAttribute("href"))).filter(Boolean);
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
      if (!nav.matches(":hover")) movePill(current());
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => io.observe(s));
  addEventListener("scroll", () => { if (scrollY < innerHeight * .5) { links.forEach(l => l.classList.remove("is-active")); if (!nav.matches(":hover")) movePill(null); } }, { passive: true });
  addEventListener("resize", () => movePill(current()));
}

/* ---------------------------------------------------------
   mobile menu
   --------------------------------------------------------- */
let lastFocus = null;
function openMenu() {
  const m = $("[data-mmenu]"), b = $("[data-burger]");
  if (!m) return;
  lastFocus = document.activeElement;
  m.classList.add("is-open");
  m.setAttribute("aria-hidden", "false");
  b?.setAttribute("aria-expanded", "true");
  lockScroll(true);
  setTimeout(() => $("[data-mmenu-close]")?.focus(), 300);
}
function closeMenu() {
  const m = $("[data-mmenu]");
  if (!m || !m.classList.contains("is-open")) return false;
  m.classList.remove("is-open");
  m.setAttribute("aria-hidden", "true");
  $("[data-burger]")?.setAttribute("aria-expanded", "false");
  lockScroll(false);
  lastFocus?.focus?.({ preventScroll: true });
  return true;
}
function initMenu() {
  $("[data-burger]")?.addEventListener("click", openMenu);
  $("[data-mmenu-close]")?.addEventListener("click", closeMenu);
  $(".mmenu__bg")?.addEventListener("click", closeMenu);
  matchMedia("(min-width: 1025px)").addEventListener("change", e => e.matches && closeMenu());
}

function lockScroll(lock) {
  document.documentElement.style.overflow = lock ? "hidden" : "";
  if (lenis) lock ? lenis.stop() : lenis.start();
}

/* ---------------------------------------------------------
   modals
   --------------------------------------------------------- */
function openModal(name) {
  const m = $(`[data-modal="${name}"]`);
  if (!m) return;
  lastFocus = document.activeElement;
  m.classList.add("is-open");
  m.setAttribute("aria-hidden", "false");
  lockScroll(true);
  setTimeout(() => $(".modal__close", m)?.focus(), 200);
}
function closeModal(m) {
  if (!m) return;
  m.classList.remove("is-open");
  m.setAttribute("aria-hidden", "true");
  lockScroll(false);
  const frame = $("[data-video-frame]", m);
  if (frame) setTimeout(() => (frame.innerHTML = ""), 400);
  lastFocus?.focus?.({ preventScroll: true });
}
function initModals() {
  document.addEventListener("click", e => {
    const opener = e.target.closest("[data-modal-open]");
    if (opener) { e.preventDefault(); openModal(opener.dataset.modalOpen); return; }
    const closer = e.target.closest("[data-modal-close]");
    if (closer) closeModal(closer.closest(".modal"));
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const open = $(".modal.is-open");
    open ? closeModal(open) : closeMenu();
  });
  // simple focus trap
  document.addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const scope = $(".modal.is-open .modal__dialog") || $(".mmenu.is-open .mmenu__panel");
    if (!scope) return;
    const f = $$('a[href], button:not([disabled]), input, textarea, select, iframe, [tabindex]:not([tabindex="-1"])', scope);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

/* ---------------------------------------------------------
   reveal on scroll
   --------------------------------------------------------- */
function initReveal() {
  const els = $$(".reveal-up, .reveal-card, .reveal-mask");
  // stagger siblings
  const groups = new Map();
  els.forEach(el => {
    const p = el.parentElement;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(el);
  });
  groups.forEach(list => list.forEach((el, i) => { if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", `${Math.min(i * 0.08, 0.5)}s`); }));

  if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("is-in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("is-in");
      io.unobserve(el);
      if (el.classList.contains("reveal-card")) {
        const delay = parseFloat(getComputedStyle(el).transitionDelay) || 0;
        setTimeout(() => el.classList.add("is-settled"), (delay + 1.3) * 1000);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(el => {
    if (el.closest(".hero")) return; // hero handled on ready
    io.observe(el);
  });
  // hero elements reveal after preloader
  const heroEls = $$(".hero .reveal-up");
  const showHero = () => heroEls.forEach((el, i) => { el.style.setProperty("--d", `${0.35 + i * 0.12}s`); el.classList.add("is-in"); });
  if (document.body.classList.contains("is-ready")) showHero();
  else new MutationObserver((_, obs) => { if (document.body.classList.contains("is-ready")) { showHero(); obs.disconnect(); } }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

function splitHeroTitle() {
  $$(".hero__title .line").forEach((line, i) => {
    const inner = document.createElement("span");
    inner.innerHTML = line.innerHTML;
    inner.style.setProperty("--d", `${0.1 + i * 0.12}s`);
    line.innerHTML = "";
    line.appendChild(inner);
  });
}

function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(" ");
  return $$(".w", el);
}

/* ---------------------------------------------------------
   scroll-driven effects (GSAP if available, rAF fallback)
   --------------------------------------------------------- */
function initScrollFx() {
  const hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);

  // quote words light up
  const quote = $(".quote__text p[data-split-words]");
  const qWords = quote ? splitWords(quote) : [];
  // cta words
  const ctaTitle = $(".cta__title[data-split-words]");
  const cWords = ctaTitle ? splitWords(ctaTitle) : [];

  if (reduceMotion) { qWords.forEach(w => w.classList.add("is-lit")); return; }

  if (hasGsap) {
    const { gsap } = window;
    // hero media parallax + zoom out
    gsap.to("[data-hero-media]", { yPercent: 18, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__inner", { yPercent: -10, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });

    // generic parallax
    $$("[data-parallax]").forEach(el => {
      const amt = parseFloat(el.dataset.parallax) || 6;
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // quote word highlight
    if (qWords.length) {
      window.ScrollTrigger.create({
        trigger: ".quote", start: "top 75%", end: "bottom 60%", scrub: true,
        onUpdate: self => { const n = Math.round(self.progress * qWords.length); qWords.forEach((w, i) => w.classList.toggle("is-lit", i < n)); }
      });
    }
    // cta words rise
    if (cWords.length) gsap.from(cWords, { yPercent: 60, opacity: 0, stagger: .06, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".cta__card", start: "top 75%" } });

    // services cards slight stagger float
    gsap.utils.toArray(".bento__item").forEach((el, i) => gsap.fromTo(el, { y: 30 + (i % 3) * 14 }, { y: 0, ease: "none", scrollTrigger: { trigger: ".bento", start: "top bottom", end: "center center", scrub: true } }));
  } else {
    // light fallback: quote highlight
    const onScroll = () => {
      if (qWords.length) {
        const r = $(".quote").getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height * .8)));
        const n = Math.round(p * qWords.length);
        qWords.forEach((w, i) => w.classList.toggle("is-lit", i < n));
      }
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
}

/* steps progress line */
function initSteps() {
  const wrap = $("[data-steps]");
  if (!wrap) return;
  const bar = $("[data-steps-progress]");
  const steps = $$(".step", wrap);
  const update = () => {
    const r = wrap.getBoundingClientRect();
    const mid = innerHeight * 0.6;
    const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    bar.style.transform = `scaleY(${p})`;
    steps.forEach(s => { const sr = s.getBoundingClientRect(); s.classList.toggle("is-active", sr.top < mid); });
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

/* counters */
function initCounters() {
  const els = $$("[data-count]");
  if (reduceMotion) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, end = +el.dataset.count, dur = 1600, t0 = performance.now();
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(end * e).toLocaleString("uk-UA").replace(/\s/g, " ");
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = "0";
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

/* card tilt + spotlight */
function initTilt() {
  if (!finePointer || reduceMotion) return;
  $$("[data-tilt]").forEach(card => {
    let raf = 0;
    card.addEventListener("pointermove", e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.classList.add("is-tilting");
        card.style.transform = `perspective(1100px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-6px)`;
      });
    });
    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf);
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
  });
}

/* magnetic buttons */
function initMagnetic() {
  if (!finePointer || reduceMotion) return;
  $$("[data-magnetic]").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
    });
    btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
  });
}

/* ---------------------------------------------------------
   groups schedule
   --------------------------------------------------------- */
function renderGroups() {
  const list = $("[data-groups-list]");
  if (!list) return;
  const now = new Date();
  const items = GROUPS
    .map(g => ({ ...g, d: new Date(g.date) }))
    .filter(g => g.d > now)
    .sort((a, b) => a.d - b.d);

  list.innerHTML = items.map(g => {
    const day = g.d.getDate();
    const month = MONTHS[g.d.getMonth()];
    const wd = WEEKDAYS[g.d.getDay()];
    const hh = String(g.d.getHours()).padStart(2, "0"), mm = String(g.d.getMinutes()).padStart(2, "0");
    const end = new Date(g.d.getTime() + g.duration * 60000);
    const eh = String(end.getHours()).padStart(2, "0"), em = String(end.getMinutes()).padStart(2, "0");
    const low = g.seatsLeft <= 3;
    return `
      <li class="gcard gcard--${g.category} reveal-up" data-cat="${g.category}">
        <div class="gcard__date" aria-label="${day} ${month}, ${wd}">
          <span class="gcard__day">${day}</span>
          <span class="gcard__month">${month}</span>
          <span class="gcard__wd">${wd.slice(0, 3)}</span>
        </div>
        <div>
          <span class="gcard__cat">${CATEGORY_LABEL[g.category] || ""}</span>
          <h3 class="gcard__title">${g.title}</h3>
          <p class="gcard__desc">${g.desc}</p>
        </div>
        <ul class="gcard__info">
          <li><svg><use href="#i-clock"/></svg>${hh}:${mm} – ${eh}:${em} (Київ)</li>
          <li><svg><use href="#i-globe"/></svg>Онлайн, Zoom</li>
          <li><svg><use href="#i-users"/></svg><span class="gcard__seats ${low ? "is-low" : ""}">${g.seatsLeft > 0 ? `Залишилось місць: ${g.seatsLeft} з ${g.seats}` : "Місць немає"}</span></li>
        </ul>
        <div class="gcard__buy">
          <span class="gcard__price">${g.price} <small>грн / сесія</small></span>
          ${g.seatsLeft > 0
            ? `<a href="${g.payUrl}" target="_blank" rel="noopener" class="btn btn--primary btn--sm"><span>Оплатити участь</span><svg class="btn__icon"><use href="#i-arrow-up"/></svg></a>`
            : `<a href="contacts.html?service=group" class="btn btn--sm" style="border:1px solid var(--line)"><span>Лист очікування</span></a>`}
        </div>
      </li>`;
  }).join("");
}

function initFilters() {
  const wrap = $("[data-filters]");
  if (!wrap) return;
  const pill = $(".filters__pill", wrap);
  const btns = $$(".filters__btn", wrap);
  const empty = $("[data-groups-empty]");
  const move = b => { pill.style.width = b.offsetWidth + "px"; pill.style.transform = `translateX(${b.offsetLeft}px)`; };
  const apply = cat => {
    let shown = 0;
    $$(".gcard").forEach(c => {
      const ok = cat === "all" || c.dataset.cat === cat;
      c.classList.toggle("is-hidden", !ok);
      c.classList.remove("is-entering");
      if (ok) { void c.offsetWidth; c.classList.add("is-entering", "is-in"); c.style.animationDelay = `${shown * 0.07}s`; shown++; }
    });
    if (empty) empty.hidden = shown > 0;
  };
  btns.forEach(b => b.addEventListener("click", () => {
    btns.forEach(x => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b); });
    move(b); apply(b.dataset.filter);
  }));
  const init = () => move($(".filters__btn.is-active", wrap));
  init(); addEventListener("resize", init);
  document.fonts?.ready.then(init);
  if (!$$(".gcard").length && empty) empty.hidden = false;
}

/* ---------------------------------------------------------
   webinars slider + video modal
   --------------------------------------------------------- */
function initWebinars() {
  const track = $("[data-slider]");
  if (!track) return;
  const prev = $("[data-slider-prev]"), next = $("[data-slider-next]");
  const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) + 20;
  prev?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  next?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  const sync = () => {
    if (prev) prev.disabled = track.scrollLeft < 4;
    if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
  };
  track.addEventListener("scroll", sync, { passive: true }); sync();
  addEventListener("resize", sync);

  // drag to scroll (desktop)
  let down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
  addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
    track.scrollLeft = sl - dx;
  });
  addEventListener("pointerup", () => { if (!down) return; down = false; setTimeout(() => track.classList.remove("is-dragging"), 0); });
  track.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  // open video
  $$("[data-video]", track).forEach(card => card.addEventListener("click", () => {
    const id = card.dataset.video;
    const frame = $("[data-video-frame]");
    if (!frame) return;
    if (!id || id.startsWith("YOUTUBE_ID")) {
      frame.innerHTML = `<div style="height:100%;display:grid;place-items:center;color:#FAF6ED;text-align:center;padding:24px;font-family:var(--f-serif);font-size:1.5rem"><div>Тут буде відео з YouTube.<br><small style="font-family:var(--f-sans);font-size:.9rem;opacity:.7">Вкажіть ID відео в атрибуті data-video картки.</small></div></div>`;
    } else {
      frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1" title="Вебінар" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    }
    openModal("video");
  }));
}

/* ---------------------------------------------------------
   accordion (smooth height for <details>)
   --------------------------------------------------------- */
function initAccordion() {
  $$("[data-accordion] details").forEach(d => {
    const summary = $("summary", d), body = $(".acc__body", d);
    summary.addEventListener("click", e => {
      if (reduceMotion || !body.animate) return;
      e.preventDefault();
      if (d.open) {
        const h = body.offsetHeight;
        d.classList.add("is-closing");
        body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => { d.open = false; d.classList.remove("is-closing"); };
      } else {
        // close others
        $$("[data-accordion] details[open]").forEach(o => { if (o !== d) $("summary", o).click(); });
        d.open = true;
        const h = body.offsetHeight;
        body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 550, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    });
  });
}

/* hero video: graceful fallback */
function initHeroVideo() {
  const v = $("[data-hero-video]");
  if (!v) return;
  if (reduceMotion) { v.removeAttribute("autoplay"); v.pause(); return; }
  const p = v.play?.();
  if (p && p.catch) p.catch(() => {});
}

/* ---------------------------------------------------------
   boot
   --------------------------------------------------------- */
function boot() {
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
  splitHeroTitle();
  renderGroups();
  initLenis();
  initAnchors();
  initHeader();
  initMenu();
  initModals();
  initReveal();
  initScrollFx();
  initSteps();
  initCounters();
  initTilt();
  initMagnetic();
  initFilters();
  initWebinars();
  initAccordion();
  initHeroVideo();
  if (typeof window.initContactForm === "function") window.initContactForm();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
