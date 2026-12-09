# Benevolent Bandwidth design system

The site is plain HTML, CSS and JavaScript with no build step, so GitHub Pages serves it as is.

| File | What it holds |
| --- | --- |
| `assets/css/tokens.css` | Every color, type size, space, radius, shadow and motion value. Change the brand here. |
| `assets/css/site.css` | Base styles, components and page sections. Uses only tokens. |
| `assets/js/site.js` | Scroll reveals, counters, the hero canvas, chat and console animations, the countdown and the nav. |
| `assets/img/b2-mark*.png` | The logo mark, cropped, in teal and white. |

## Brand

- **Teal `#17494E`** is the logo color and the anchor. Dark sections use the deeper ink shades (`--ink-900`, `--ink-950`).
- **Mint `#63DCAB`** is the signal color. Use it for primary buttons, live states and accent words on dark backgrounds.
- **Amber** is only for "needs review" states and placeholders. Never use it as decoration.
- **Paper `#F7F5EF`** is the default light background, not pure white, so the page feels warm.

## Type

- **Geist** for everything.
- **Instrument Serif italic** for one or two accent words per headline: `<h2 class="h2">Teach. Automate. <em>Build.</em></h2>`.
- **Geist Mono** for eyebrows, labels, dates and code.

## Components

| Class | Use |
| --- | --- |
| `.btn--primary` / `.btn--ghost` / `.btn--quiet` | Primary call to action, secondary action, inline text action. Sizes: `--sm`, `--lg`, `--xl`. |
| `.eyebrow` | Small mono label above a section heading. |
| `.section-head`, `.section-head--split` | Section intro, stacked or as two columns. |
| `.pillar`, `.area`, `.repo`, `.path`, `.session` | Card types. Add `data-spotlight` for the pointer glow. |
| `.tag`, `.badge--amber`, `.lab`, `.live-dot` | Small labels and status markers. |
| `.icon-tile` | 48px icon container for 24px line icons. |

## Motion

- Add `data-reveal` to fade an element up as it scrolls into view. Put `data-reveal-group` on the parent to stagger its children.
- Add `data-count="42"` to make a number count up when it comes into view.
- Add `data-magnetic` to a button to make it lean toward the pointer.
- Every effect turns off under `prefers-reduced-motion`.

## Placeholders to replace

- **Impact numbers:** the "Impact so far" band in `index.html`. Set each `data-count` and its text, then remove the `is-placeholder` class.
- **Countdown:** `data-countdown` on the Academy ticket holds the session start time. It's currently 10:00 ET on Jan 30, 2027.
- **Save a seat:** these buttons open an email. Point them at a registration form once one exists.
