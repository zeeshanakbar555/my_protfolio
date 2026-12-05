/**
 * Generic scroll animations driven by data attributes:
 *   data-animate="fade-up"  → fades in and slides up when scrolled into view
 */
(function () {
  const App = (window.App = window.App || {});

  App.initAnimations = function () {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.utils.toArray('[data-animate="fade-up"]').forEach((el) => {
      gsap.from(el, {
        y: 50,
        autoAlpha: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    // Recalculate trigger positions once fonts & images are in
    window.addEventListener("load", () => ScrollTrigger.refresh());
    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  };
})();
