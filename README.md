# Zeeshan Akbar — Portfolio

One-page portfolio built with vanilla HTML/CSS/JS, **GSAP + ScrollTrigger**, **Lenis** smooth scroll and an **inverted-color dot cursor**.

## Structure

```
portfolio/
├── index.html                    # All page markup
├── README.md
├── assets/
│   ├── fonts/integral-cf/        # Integral CF Heavy + Heavy Oblique (woff2 + woff)
│   ├── icons/logo.svg            # ZA logo (also the favicon)
│   ├── images/zeeshan.png        # Hero photo
│   ├── images/zeeshan-about.jpg  # Photo that follows the cursor over the About text
│   ├── images/projects/          # Project screenshots
│   ├── images/grid.svg           # Hero grid pattern
│   ├── files/Zeeshan_Akbar_Resume.pdf  # CV (Download CV button)
│   └── videos/
├── css/
│   ├── reset.css
│   ├── fonts.css                 # @font-face for Integral CF
│   ├── variables.css             # Colors, fonts, gutter, cursor size
│   ├── base.css                  # Global styles, hides native cursor
│   ├── cursor.css                # Dot cursor (mix-blend-mode: difference)
│   ├── layout.css                # Buttons, header, fullscreen menu, footer
│   └── sections/
│       ├── hero.css              # Name, photo, tilted DEVELOPER marquee
│       ├── about.css             # About statement + services list
│       ├── projects.css          # 3D carousel + "show more" grid
│       └── contact.css           # Contact info + form
└── js/
    ├── main.js                   # Entry point
    ├── data/
    │   └── projects.js           # ← edit your projects here
    └── modules/
        ├── smoothScroll.js       # Lenis synced with GSAP / ScrollTrigger
        ├── cursor.js             # Dot cursor follow + hover grow
        ├── hero.js               # Intro animation, parallax, marquee
        ├── about.js              # Word-by-word color fill on scroll
        ├── projects.js           # Carousel (auto/scroll/drag) + View All ↔ Show Less
        ├── contact.js            # Form validation + mailto send
        ├── footer.js             # Giant name letter reveal
        └── animations.js         # Generic data-animate="fade-up"
```

## Run it

Just open `index.html` in the browser (or use VS Code → Live Server).
An internet connection is needed for GSAP, Lenis and the Manrope font (loaded from CDN).
If the CDN is unreachable, the cursor, carousel, marquee and about-text reveal still work.

## Editing

- **Social links** — the three orange circles in the header (LinkedIn, GitHub, Email) are in `index.html` → `.header__social`.
- **CV** — replace `assets/files/Zeeshan_Akbar_Resume.pdf` (keep the name, or update the link in `index.html`).
- **Projects** — `js/data/projects.js`. Add a screenshot path to `image` (e.g. `assets/images/projects/shop.jpg`) and a link to `url`. The carousel and the grid both update.
- **Colors / sizes** — `css/variables.css`.
- **Carousel feel** — size: `--card-w` in `css/sections/projects.css`; speed: `autoSpeed` in `js/modules/projects.js`.
- **Contact form** — currently opens the visitor's email app pre-filled. To send directly, replace `send()` in `js/modules/contact.js` with Formspree / EmailJS / your API.
- **Cursor hover** — links and buttons grow the dot automatically; add `data-cursor="hover"` to anything else.
- **Scroll animations** — add `data-animate="fade-up"` to any element.
