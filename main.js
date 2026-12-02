/* ============================================================
   HEERA FAB LLP — motion, filters, quote calculator
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- hero load-in ---------- */
  const revealHero = () => document.body.classList.add("is-loaded");
  if (document.readyState === "complete") revealHero();
  else window.addEventListener("load", revealHero);
  setTimeout(revealHero, 700); // safety net for slow fonts/images

  /* ---------- footer year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- sticky nav ---------- */
  const nav = $("#nav");
  const burger = $("#burger");
  const navLinks = $("#navLinks");

  const syncNav = () => {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  syncNav();

  const closeMenu = () => {
    if (!navLinks || !burger) return;
    navLinks.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- scroll progress ---------- */
  const bar = $("#progressBar");
  const syncProgress = () => {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = pct.toFixed(2) + "%";
  };

  /* ---------- scroll reveal ---------- */
  const revealEls = $$("[data-reveal]");

  revealEls.forEach((el) => {
    const v = el.dataset.reveal;
    if (v && v !== "left" && v !== "right" && !Number.isNaN(parseFloat(v))) {
      el.style.setProperty("--d", parseFloat(v) + "s");
    }
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- parallax + horizontal drift ---------- */
  const parallaxEls = $$("[data-parallax]");
  const driftEls = $$("[data-drift]");

  const runParallax = () => {
    const vh = window.innerHeight;

    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const amount = parseFloat(el.dataset.parallax) || 0;
      const shift = (r.top + r.height / 2 - vh / 2) * amount;
      el.style.translate = `0 ${shift.toFixed(1)}px`;
    });

    driftEls.forEach((el) => {
      const wrap = el.parentElement.getBoundingClientRect();
      if (wrap.bottom < 0 || wrap.top > vh) return;
      const progress = (wrap.top + wrap.height / 2 - vh / 2) / vh; // -1 … 1
      const amount = parseFloat(el.dataset.drift) || 1;
      el.style.transform = `translate3d(${(progress * amount * 11).toFixed(2)}vw, 0, 0)`;
    });
  };

  /* ---------- hero mouse light ---------- */
  const mouseEls = $$("[data-mouse]");
  let mx = 0, my = 0, cx = 0, cy = 0;

  if (!reduceMotion && mouseEls.length) {
    window.addEventListener("pointermove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const driftLoop = () => {
      cx += (mx - cx) * 0.055;
      cy += (my - cy) * 0.055;
      mouseEls.forEach((el) => {
        const amt = parseFloat(el.dataset.mouse) || 12;
        el.style.transform = `translate3d(${(cx * amt).toFixed(2)}px, ${(cy * amt).toFixed(2)}px, 0)`;
      });
      requestAnimationFrame(driftLoop);
    };
    driftLoop();
  }

  /* ---------- single scroll loop ---------- */
  let ticking = false;
  const onScroll = () => {
    syncNav();
    syncProgress();
    if (reduceMotion) return;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        runParallax();
        ticking = false;
      });
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  if (!reduceMotion) runParallax();

  /* ---------- catalog filter ---------- */
  const filterBtns = $$(".filter");
  const cards = $$(".card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      const filter = btn.dataset.filter;
      let visibleIndex = 0;

      cards.forEach((card) => {
        const cats = (card.dataset.cat || "").split(" ");
        const match = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !match);

        if (match) {
          card.classList.remove("is-in");
          void card.offsetWidth; // restart the transition
          card.style.setProperty("--d", (visibleIndex * 0.07).toFixed(2) + "s");
          const el = card;
          requestAnimationFrame(() => el.classList.add("is-in"));
          visibleIndex += 1;
        }
      });
    });
  });

  /* ---------- swatch tilt ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    cards.forEach((card) => {
      const media = $(".card__media", card);
      if (!media) return;
      media.style.transition = "transform 0.6s cubic-bezier(0.19,1,0.22,1)";

      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        media.style.transform = `perspective(1000px) rotateX(${(-py * 3).toFixed(2)}deg) rotateY(${(px * 3).toFixed(2)}deg)`;
      });

      card.addEventListener("pointerleave", () => {
        media.style.transform = "";
      });
    });
  }

  /* ---------- bulk quote calculator ---------- */
  const calc = $("#calc");
  const summaryEl = $("#calcSummary");
  const sendBtn = $("#calcSend");
  const exactInput = $("#exactQty");

  if (calc && summaryEl && sendBtn) {
    const WHATSAPP = "https://wa.me/919324818269";

    const checkedValue = (name, fallback) => {
      const input = calc.querySelector(`input[name="${name}"]:checked`);
      return input ? input.value : fallback;
    };

    const getQuantity = () => {
      const exact = exactInput && exactInput.value.trim();
      if (exact && Number(exact) > 0) return `${Number(exact).toLocaleString("en-IN")} meters`;
      return checkedValue("qty", "500 meters");
    };

    const update = () => {
      const cat = checkedValue("cat", "Brightland Checks");
      const buyer = checkedValue("buyer", "Garment Manufacturer");
      const qty = getQuantity();

      summaryEl.innerHTML =
        `<b>${cat}</b> &middot; ${qty}<br /><span style="opacity:.62;font-size:.8em;letter-spacing:.04em">${buyer}</span>`;

      const message =
        `Hello Heera Fab LLP, I would like a wholesale quote.\n\n` +
        `Fabric category: ${cat}\n` +
        `Estimated quantity: ${qty}\n` +
        `Buyer type: ${buyer}\n\n` +
        `Please share your best rates, MOQ and dispatch timeline.`;

      sendBtn.href = `${WHATSAPP}?text=${encodeURIComponent(message)}`;
    };

    calc.addEventListener("change", update);
    calc.addEventListener("input", update);

    if (exactInput) {
      exactInput.addEventListener("input", () => {
        if (exactInput.value.trim() !== "") {
          calc.querySelectorAll('input[name="qty"]').forEach((r) => { r.checked = false; });
        }
        update();
      });
    }

    calc.querySelectorAll('input[name="qty"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (exactInput) exactInput.value = "";
        update();
      });
    });

    update();
  }
})();
