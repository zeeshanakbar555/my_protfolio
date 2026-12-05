/**
 * Featured projects
 *  - Collapsed: 3D curved carousel (viewer inside a ring of cards).
 *    Auto-rotates, speeds up with scroll and can be dragged.
 *  - "View All" turns the section into the 2-column "show more" grid.
 *  - "Show Less" brings the carousel back.
 * The carousel runs on its own animation loop (works without GSAP);
 * GSAP only adds the smooth transition between the two states.
 */
(function () {
  const App = (window.App = window.App || {});

  // Cards around the ring: a multiple of the project count (about 10–12),
  // so the same project never sits next to itself. Set in initProjects.
  let SLOTS = 12;
  let STEP = 30;
  let VISIBLE_ANGLE = 78; // cards further round than this are hidden
  let FADE_FROM = 62;

  App.initProjects = function () {
    const section = document.querySelector(".projects");
    if (!section) return;

    const projects = window.PROJECTS || [];
    const stage = section.querySelector(".projects__stage");
    const collapsed = section.querySelector(".projects__collapsed");
    const expanded = section.querySelector(".projects__expanded");
    const carousel = section.querySelector(".carousel");
    const ring = section.querySelector(".carousel__ring");
    const grid = section.querySelector(".projects__grid");
    const viewAllBtn = section.querySelector("[data-view-all]");
    const showLessBtn = section.querySelector("[data-show-less]");
    if (!projects.length) return;

    // ---------- Ring geometry ----------
    SLOTS = projects.length * Math.max(1, Math.ceil(10 / projects.length));
    STEP = 360 / SLOTS;
    VISIBLE_ANGLE = Math.min(98, STEP * 2.6);
    FADE_FROM = VISIBLE_ANGLE - 16;
    // radius so neighbouring cards sit side by side with a small gap
    const radiusFactor = 1.061 / (2 * Math.sin((STEP / 2) * (Math.PI / 180)));
    section.style.setProperty("--radius", `calc(var(--card-w) * ${radiusFactor.toFixed(4)})`);

    // ---------- Build cards ----------
    const cards = [];
    for (let i = 0; i < SLOTS; i++) {
      const el = carouselCard(projects[i % projects.length]);
      ring.appendChild(el);
      cards.push({ el, base: i * STEP });
    }
    projects.forEach((p) => grid.appendChild(gridCard(p)));
    const gridItems = Array.from(grid.querySelectorAll(".project-card"));

    // ---------- Carousel motion ----------
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const autoSpeed = reduce ? 0 : -0.06; // degrees per frame
    let rotation = 0;
    let velocity = 0; // inertia after dragging
    let push = 0; // from page scroll
    let running = true; // false while the grid is shown
    let dragging = false;

    function render() {
      for (const c of cards) {
        const a = ((((c.base + rotation) % 360) + 540) % 360) - 180; // -180..180
        const abs = Math.abs(a);
        if (abs > VISIBLE_ANGLE) {
          c.el.style.visibility = "hidden";
          continue;
        }
        c.el.style.visibility = "visible";
        c.el.style.opacity = abs > FADE_FROM ? (VISIBLE_ANGLE - abs) / (VISIBLE_ANGLE - FADE_FROM) : 1;
        c.el.style.transform = `translateZ(var(--shift)) rotateY(${a}deg) translateZ(calc(var(--radius) * -1))`;
      }
    }
    render();

    let last = performance.now();
    const loop = (now) => {
      const f = Math.min((now - last) / 16.67, 3);
      last = now;
      if (running) {
        const v = App.scroll ? App.scroll.velocity : 0;
        push += (Math.max(-3, Math.min(3, v * 0.12)) - push) * 0.1;
        if (!dragging) {
          rotation += (autoSpeed + velocity + push) * f;
          velocity *= 0.94;
        }
        render();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    // ---------- Dragging ----------
    let moved = 0;
    let lastX = 0;

    carousel.addEventListener("pointerdown", (e) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      velocity = 0;
      carousel.setPointerCapture(e.pointerId);
      carousel.classList.add("is-dragging");
    });

    carousel.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      const d = -dx * (130 / carousel.offsetWidth); // degrees per px (cards follow the pointer)
      rotation += d;
      velocity = d;
    });

    const endDrag = () => {
      dragging = false;
      carousel.classList.remove("is-dragging");
    };
    carousel.addEventListener("pointerup", endDrag);
    carousel.addEventListener("pointercancel", endDrag);

    // A drag shouldn't count as a click on a card
    carousel.addEventListener(
      "click",
      (e) => {
        if (moved > 6) e.preventDefault();
      },
      true
    );

    // ---------- View All  <->  Show Less ----------
    let busy = false;

    function swap(from, to, items, done) {
      if (busy) return;

      // No GSAP: switch instantly
      if (!window.gsap) {
        from.hidden = true;
        to.hidden = false;
        done && done();
        return;
      }

      busy = true;
      gsap
        .timeline({
          onComplete() {
            gsap.set(stage, { clearProps: "height,overflow" });
            busy = false;
            if (window.ScrollTrigger) ScrollTrigger.refresh();
            done && done();
          },
        })
        .to(from, { autoAlpha: 0, y: -30, scale: 0.97, duration: 0.5, ease: "power3.in" })
        .add(() => {
          gsap.set(stage, { height: stage.offsetHeight, overflow: "hidden" });
          from.hidden = true;
          to.hidden = false;
          gsap.set(to, { clearProps: "opacity,visibility,transform" });
          gsap.set(items, { autoAlpha: 0, y: 70 });
        })
        .to(stage, { height: () => to.offsetHeight, duration: 0.9, ease: "power3.inOut" })
        .to(items, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, "-=0.55");
    }

    viewAllBtn.addEventListener("click", () => {
      swap(collapsed, expanded, gridItems.concat(showLessBtn), () => (running = false));
    });

    showLessBtn.addEventListener("click", () => {
      running = true;
      render();
      App.scrollTo && App.scrollTo(section, 1.2);
      swap(expanded, collapsed, [carousel, viewAllBtn]);
    });
  };

  // ---------- Templates ----------
  function media(p) {
    return p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy" draggable="false" />` : "";
  }

  function external(a, p) {
    if (p.url && p.url !== "#") {
      a.target = "_blank";
      a.rel = "noopener";
    }
  }

  function carouselCard(p) {
    const a = document.createElement("a");
    a.className = "carousel__card";
    a.href = p.url || "#";
    a.draggable = false;
    a.setAttribute("aria-label", `${p.name} — ${p.tech}`);
    a.innerHTML = `${media(p)}<span class="carousel__label">${p.name}</span>`;
    external(a, p);
    return a;
  }

  function gridCard(p) {
    const a = document.createElement("a");
    a.className = "project-card";
    a.href = p.url || "#";
    a.innerHTML = `
      <div class="project-card__media">${media(p)}</div>
      <div class="project-card__meta"><span>${p.name}</span><span>${p.tech}</span></div>`;
    external(a, p);
    return a;
  }
})();
