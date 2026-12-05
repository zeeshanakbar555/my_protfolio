/**
 * Mobile menu: the 3-line button opens a fullscreen menu with the page links
 * and social icons. Animation is pure CSS (works without GSAP).
 */
(function () {
  const App = (window.App = window.App || {});

  App.initMenu = function () {
    const button = document.querySelector(".header__burger");
    const menu = document.querySelector(".mobile-menu");
    if (!button || !menu) return;
    let open = false;

    function set(state) {
      open = state;
      document.body.classList.toggle("menu-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", String(!open));
      if (App.lenis) open ? App.lenis.stop() : App.lenis.start();
      document.documentElement.style.overflow = open ? "hidden" : "";
    }

    button.addEventListener("click", () => set(!open));

    // Close when a link is tapped (the page then scrolls to that section)
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && open) set(false);
    });

    // Leaving the mobile layout closes the menu
    window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => {
      if (e.matches && open) set(false);
    });
  };
})();
