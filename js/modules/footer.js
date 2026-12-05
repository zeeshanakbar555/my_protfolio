/**
 * Footer: giant name rises letter by letter when it scrolls into view.
 */
(function () {
  const App = (window.App = window.App || {});

  App.initFooter = function () {
    const giant = document.querySelector(".footer__giant");
    if (!giant) return;

    giant.innerHTML = giant.textContent
      .split("")
      .map((ch) => (ch === " " ? " " : `<span class="char">${ch}</span>`))
      .join("");

    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.from(giant.querySelectorAll(".char"), {
      yPercent: 100,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.04,
      scrollTrigger: { trigger: giant, start: "top 98%" },
    });
  };
})();
