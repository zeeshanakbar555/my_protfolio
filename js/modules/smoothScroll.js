/**
 * Lenis smooth scroll synced with GSAP / ScrollTrigger.
 * Also exposes App.scroll.{velocity, direction} for other modules
 * (falls back to native scroll if Lenis didn't load).
 */
(function () {
  const App = (window.App = window.App || {});
  App.scroll = { velocity: 0, direction: 1 };

  App.initSmoothScroll = function () {
    if (window.Lenis) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      });

      lenis.on("scroll", (l) => {
        App.scroll.velocity = l.velocity;
        if (l.direction) App.scroll.direction = l.direction;
        if (window.ScrollTrigger) ScrollTrigger.update();
      });

      if (window.gsap) {
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => {
          lenis.raf(t);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }

      App.lenis = lenis;
      return lenis;
    }

    // Native fallback: still track velocity for the marquee / carousel
    let last = window.scrollY;
    const loop = () => {
      const y = window.scrollY;
      const v = y - last;
      last = y;
      App.scroll.velocity = v;
      if (v) App.scroll.direction = v > 0 ? 1 : -1;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return null;
  };

  App.scrollTo = function (target, duration = 1.4) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (App.lenis) App.lenis.scrollTo(el, { duration, force: true });
    else el.scrollIntoView({ behavior: "smooth" });
  };
})();
