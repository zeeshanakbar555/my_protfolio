/**
 * Dot cursor with inverted colors (mix-blend-mode: difference in cursor.css).
 * Follows the mouse with a slight lag and grows over links / buttons.
 * Runs on its own animation loop, so it works even without GSAP.
 */
(function () {
  const App = (window.App = window.App || {});
  const HOVER_TARGETS = 'a, button, [data-cursor="hover"]';

  App.initCursor = function () {
    const cursor = document.querySelector(".cursor");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!cursor || !finePointer) return;

    // Only hide the system cursor once ours is running
    document.documentElement.classList.add("has-cursor");

    // The dot grows by changing its real size (not scale), so it stays sharp
    const rootStyle = getComputedStyle(document.documentElement);
    const baseSize = parseFloat(rootStyle.getPropertyValue("--cursor-size")) || 12;
    const hoverScale = parseFloat(rootStyle.getPropertyValue("--cursor-hover-scale")) || 5;

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { x: pos.x, y: pos.y };
    let scale = 1;
    let targetScale = 1;
    let hovering = false;

    window.addEventListener("mousemove", (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      cursor.classList.add("is-visible");
      hovering = !!(e.target.closest && e.target.closest(HOVER_TARGETS));
      targetScale = hovering ? hoverScale : 1;
    });

    document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
    document.addEventListener("mouseenter", () => cursor.classList.add("is-visible"));
    window.addEventListener("mousedown", () => (targetScale = (hovering ? hoverScale : 1) * 0.75));
    window.addEventListener("mouseup", () => (targetScale = hovering ? hoverScale : 1));

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.22;
      pos.y += (target.y - pos.y) * 0.22;
      scale += (targetScale - scale) * 0.18;
      const size = Math.round(baseSize * scale * 10) / 10;
      cursor.style.width = cursor.style.height = `${size}px`;
      cursor.style.transform = `translate(${pos.x - size / 2}px, ${pos.y - size / 2}px)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
})();
