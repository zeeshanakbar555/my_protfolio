/**
 * About: the paragraph is revealed letter by letter as you scroll —
 * each letter turns from #EABE7C to #311E10.
 */
(function () {
  const App = (window.App = window.App || {});

  App.initAbout = function () {
    const text = document.querySelector(".about__text");
    if (!text) return;

    initFloatingPhoto(text);

    // Split into words → letters (words stay together so lines don't break mid-word)
    const original = text.textContent.trim().replace(/\s+/g, " ");
    text.setAttribute("aria-label", original);
    text.innerHTML = original
      .split(" ")
      .map(
        (word) =>
          `<span class="word" aria-hidden="true">${[...word]
            .map((ch) => `<span class="char">${ch}</span>`)
            .join("")}</span>`
      )
      .join(" ");

    const chars = text.querySelectorAll(".char");
    const total = chars.length;
    let shown = 0;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      chars.forEach((c) => c.classList.add("is-on"));
      return;
    }

    // Progress: starts when the paragraph's top reaches 85% of the screen,
    // finishes when its bottom reaches 45%.
    const update = () => {
      const r = text.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const distance = vh * 0.4 + r.height;
      const p = Math.min(Math.max((start - r.top) / distance, 0), 1);
      const count = Math.round(p * total);

      if (count > shown) for (let i = shown; i < count; i++) chars[i].classList.add("is-on");
      else if (count < shown) for (let i = count; i < shown; i++) chars[i].classList.remove("is-on");
      shown = count;

      requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  /**
   * Zeeshan's photo appears and sticks to the cursor while the cursor is over
   * the about paragraph — also while scrolling (the check runs every frame).
   */
  function initFloatingPhoto(text) {
    const img = document.querySelector(".about__float");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!img || !fine || reduce) return;

    const mouse = { x: -999, y: -999 };
    const pos = { x: 0, y: 0 };
    let hasMouse = false;
    let scale = 0;
    let rotate = 0;

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!hasMouse) {
        pos.x = mouse.x;
        pos.y = mouse.y;
        hasMouse = true;
      }
    });
    document.addEventListener("mouseleave", () => (hasMouse = false));

    const loop = () => {
      const r = text.getBoundingClientRect();
      const pad = 24;
      const inside =
        hasMouse &&
        mouse.x > r.left - pad &&
        mouse.x < r.right + pad &&
        mouse.y > r.top - pad &&
        mouse.y < r.bottom + pad;

      const prevX = pos.x;
      pos.x += (mouse.x - pos.x) * 0.16;
      pos.y += (mouse.y - pos.y) * 0.16;
      scale += ((inside ? 1 : 0) - scale) * 0.14;

      // tilt a little in the direction of movement
      const vx = pos.x - prevX;
      rotate += (Math.max(-12, Math.min(12, vx * 0.6)) - rotate) * 0.12;

      if (scale > 0.005) {
        img.style.opacity = Math.min(1, scale * 1.4);
        img.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`;
      } else if (img.style.opacity !== "0") {
        img.style.opacity = "0";
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
