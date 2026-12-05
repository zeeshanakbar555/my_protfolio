/**
 * Hero: marquee band, intro timeline and scroll parallax.
 */
(function () {
  const App = (window.App = window.App || {});

  App.initHero = function () {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    initMarquee(reduce);

    if (!window.gsap) return;
    if (reduce) {
      gsap.set("[data-intro]", { visibility: "visible" });
      gsap.set(".hero__grid-inner", { opacity: gridOpacity() });
    } else {
      playIntro();
    }

    // ---------- Scroll parallax (desktop) ----------
    if (window.ScrollTrigger) {
      gsap.matchMedia().add("(min-width: 901px)", () => {
        const st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero__line--first", { xPercent: -18, ease: "none", scrollTrigger: st });
        gsap.to(".hero__line--last", { xPercent: 18, ease: "none", scrollTrigger: st });
        // uses "y" (px) so it doesn't fight the intro, which animates "yPercent"
        gsap.to(".hero__photo", { y: () => window.innerWidth * 0.045, ease: "none", scrollTrigger: { ...st, invalidateOnRefresh: true } });
      });
    }
  };

  /**
   * Hero reveal (frames 01 → 06):
   *  01  empty screen
   *  02  "ZEESHAN AKBAR" rises letter by letter, centred on one line
   *  03  the two words slide apart (left / right)
   *  04  words settle into place while the photo rises from the bottom
   *  05  the band comes in from the left, along its own direction
   *  06  header fades in from the top, intro text + button fade up
   */
  function playIntro() {
    const first = document.querySelector(".hero__line--first");
    const last = document.querySelector(".hero__line--last");
    const lines = [first, last];

    // Each letter is its own SVG <path> (see index.html), so it can rise on its own.
    // SVG units: push every letter one full word-height down (hidden by the SVG's overflow).
    const chars = document.querySelectorAll(".hero__char");
    const riseBy = (path) => path.ownerSVGElement.viewBox.baseVal.height * 1.05;

    // Start at the top, no scrolling until the intro is done
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (App.lenis) App.lenis.stop();

    // Starting states (set before anything becomes visible)
    gsap.set(chars, { y: (i, el) => riseBy(el) });
    gsap.set(".hero__photo", { yPercent: 105 });
    gsap.set(".marquee__band", { xPercent: -102 });
    gsap.set(".header", { autoAlpha: 0, y: -24 });
    gsap.set([".hero__intro", ".hero__cta"], { autoAlpha: 0, y: 40 });
    gsap.set("[data-intro]:not(.header):not(.hero__intro):not(.hero__cta)", { visibility: "visible" });

    // Wait for the display font so word widths are measured correctly
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const timeout = new Promise((r) => setTimeout(r, 1500));

    Promise.race([fontsReady, timeout]).then(() => {
      // Offsets that move both words into one centred line ("ZEESHAN AKBAR")
      const r1 = first.getBoundingClientRect();
      const r2 = last.getBoundingClientRect();
      const gap = r2.height * 0.38; // word space
      const total = r1.width + gap + r2.width;
      const startX = (window.innerWidth - total) / 2;
      const c1 = r1.top + r1.height / 2;
      const c2 = r2.top + r2.height / 2;

      let o1, o2;
      if (total <= window.innerWidth * 0.92) {
        // One line, vertically halfway between the two final rows, so in
        // frame 04 ZEESHAN clearly moves UP and AKBAR clearly moves DOWN.
        // Bottoms are aligned (SVG boxes have no font spacing, so this is exact).
        const midY = (c1 + c2) / 2;
        const base = midY + Math.max(r1.height, r2.height) / 2;
        o1 = { x: startX - r1.left, y: base - r1.bottom };
        o2 = { x: startX + r1.width + gap - r2.left, y: base - r2.bottom };
      } else {
        // Narrow screens: the name doesn't fit on one line, so stack it centred
        const centerY = window.innerHeight * 0.45;
        const cx = window.innerWidth / 2;
        const space = r2.height * 0.15;
        o1 = { x: cx - (r1.left + r1.width / 2), y: centerY - space / 2 - r1.bottom };
        o2 = { x: cx - (r2.left + r2.width / 2), y: centerY + space / 2 - r2.top };
      }

      gsap.set(first, o1);
      gsap.set(last, o2);

      gsap
        .timeline({
          delay: 0.35,
          onComplete() {
            if (App.lenis) App.lenis.start();
            if (window.ScrollTrigger) ScrollTrigger.refresh();
            revealGrid();
          },
        })
        // 02 — letters rise
        .to(chars, { y: 0, duration: 1, ease: "expo.out", stagger: 0.045 })
        // 03 — words slide apart
        .to(lines, { x: 0, duration: 1.1, ease: "power4.inOut" }, "+=0.15")
        // 04 — words settle + photo rises from the bottom
        .to(lines, { y: 0, duration: 1.1, ease: "power4.inOut" }, "+=0.1")
        .to(".hero__photo", { yPercent: 0, duration: 1.5, ease: "expo.out" }, "<0.2")
        // 05 — band slides in from the left
        .to(".marquee__band", { xPercent: 0, duration: 1.3, ease: "power4.out" }, "<0.45")
        // 06 — header + intro text + button
        .to(".header", { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" }, "<0.5")
        .to([".hero__intro", ".hero__cta"], { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 }, "<0.1");
    });
  }

  /**
   * Grid pattern: appears only after every intro frame has finished.
   * Grows out from the centre of the hero while fading in.
   */
  function gridOpacity() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--grid-opacity")) || 0.5;
  }

  function revealGrid() {
    gsap.fromTo(
      ".hero__grid-inner",
      { opacity: 0, clipPath: "circle(0% at 50% 50%)" },
      {
        opacity: gridOpacity(),
        clipPath: "circle(75% at 50% 50%)",
        duration: 1.6,
        ease: "power3.inOut",
        clearProps: "clipPath",
      }
    );
  }

  /**
   * Band text keeps moving to the RIGHT along the band.
   * Scrolling makes it run faster for a moment.
   */
  function initMarquee(reduce) {
    const track = document.querySelector(".marquee__track");
    if (!track || reduce) return;

    const baseSpeed = 0.03; // % of the track per frame
    let x = -50; // track holds two identical halves; loop between -50% and 0%
    let boost = 0;
    let last = performance.now();

    const loop = (now) => {
      const f = Math.min((now - last) / 16.67, 3);
      last = now;

      const v = Math.abs(App.scroll ? App.scroll.velocity : 0);
      boost += (Math.min(v * 0.35, 8) - boost) * 0.1;

      x += baseSpeed * (1 + boost) * f;
      if (x >= 0) x -= 50;

      track.style.transform = `translate3d(${x}%, 0, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
