/**
 * Entry point. Plain scripts (no ES modules) so the site also works when
 * index.html is opened directly from the file system.
 */
(function () {
  const App = window.App;

  function boot() {
    const hasGsap = !!(window.gsap && window.ScrollTrigger);

    if (hasGsap) {
      gsap.registerPlugin(ScrollTrigger);
      window.__appReady = true;
    } else {
      // Libraries didn't load — show everything without intro animations
      document.documentElement.classList.remove("js");
      console.warn("GSAP / ScrollTrigger did not load — check your internet connection.");
    }
    if (!window.Lenis) console.warn("Lenis did not load — using native scrolling.");

    App.initSmoothScroll();
    App.initCursor();
    App.initMenu();
    App.initHero();
    App.initAbout();
    App.initProjects();
    App.initContact();
    App.initFooter();
    App.initAnimations();

    // Smooth anchor links
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href");
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        App.scrollTo(el, 1.6);
      });
    });

    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
