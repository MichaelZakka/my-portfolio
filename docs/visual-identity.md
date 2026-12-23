# Visual Identity — michael-zakka.com

The site's look in one line: **deep navy, one signal-blue accent, engineering/terminal details, bilingual (EN/AR, LTR/RTL) from the start.**

Source of truth: the `:root` tokens in [app/globals.css](../app/globals.css). If this file and the CSS disagree, the CSS is right. Update this file when the CSS changes.

---

## 1. Personality

| Trait | How it shows |
|---|---|
| Technical, precise | Monospace eyebrows, numbered sections (`02 / ABOUT ME`), a typing caret, circuit-trace background |
| Calm, dark, focused | Dark navy UI only (`color-scheme: dark`), no light theme |
| Restrained | A single accent hue (blue); status colors only appear in app screens |
| Bilingual by design | Arabic gets its own typeface, spacing and line height; layout uses logical properties and mirrors in RTL |
| Accessible | Every text color meets WCAG AA; visible focus rings; reduced-motion support |

---

## 2. Color

### Surfaces
| Token | Value | Use |
|---|---|---|
| (page) | `#07122a` | `body` background, deepest layer |
| `--bg` | `#0a1628` | Base surface |
| `--bg-elevated` | `#0f1f38` | Cards, panels |
| `--bg-elevated-2` | `#13284a` | Card hover, scrollbar thumb |
| Section tint A | `rgba(10, 22, 40, 0.55)` | About, Projects, Skills, Volunteering |
| Section tint B | `rgba(6, 14, 28, 0.72)` | Strengths, Experience, Education, Contact |

Sections are translucent so the fixed circuit backdrop shows through; the two tints alternate.

### Lines
| Token | Value |
|---|---|
| `--border` | `rgba(255,255,255,0.08)` — hairlines, section dividers |
| `--border-strong` | `rgba(255,255,255,0.16)` |
| `--accent-line` | `rgba(26,115,255,0.4)` — hover border on cards |

### Text
| Token | Value | Use |
|---|---|---|
| `--text` | `#ffffff` | Headings, body |
| `--text-muted` | `#a9b4c6` | Secondary copy |
| `--text-dim` | `#7d8ba3` | Labels, eyebrow index numbers (AA on `--bg`) |

### Accent — "signal blue"
| Token | Value | Use |
|---|---|---|
| `--accent` | `#1a73ff` | Brand blue: bars, glows, decorative fills |
| `--accent-hover` | `#3d8bff` | Hover, focus outline |
| `--accent-strong` | `#1668e8` | Background behind white text (primary button, selection, skip link) — 5:1 |
| (pressed) | `#1259c6` | Primary button hover |
| `--accent-text` | `#5c9dff` | Blue used as small text (eyebrows, links) — AA on navy |
| `--accent-soft` | `rgba(26,115,255,0.12)` | Soft fills, focus halo |

Rule: never put white text on `--accent` (only 4.25:1); use `--accent-strong`.

### Status (client portal / admin only)
| Token | Value |
|---|---|
| `--success` | `#4fe08c` |
| `--warning` | `#e0c04a` |
| `--danger` | `#f07a7a` |
| `--danger-text` | `#f5a3a3` |
| `--violet` | `#c79bf0` |

---

## 3. Typography

Loaded with `next/font` in [app/components/HtmlDocument.tsx](../app/components/HtmlDocument.tsx).

| Role | Latin | Arabic | Weights |
|---|---|---|---|
| Headings (`--font-heading`) | **Space Grotesk** | IBM Plex Sans Arabic | 500, 700 |
| Body (`--font-body`) | **Inter** | IBM Plex Sans Arabic | 400–700 / 400, 700 |
| Code / labels (`--font-mono`) | `ui-monospace, SFMono-Regular, Menlo, Consolas` | falls back to body face (no good Arabic mono) | — |

| Element | Setting |
|---|---|
| Body | 16px, line-height 1.6, antialiased |
| h1–h4 | 700, letter-spacing −0.02em, line-height 1.15 |
| h1–h4 in Arabic | letter-spacing 0, line-height 1.35 |
| Section title | `clamp(1.75rem, 3.4vw, 2.5rem)` |
| Eyebrow | mono, 12px, 600, uppercase, letter-spacing 0.1em, `--accent-text` (Arabic: body face, 13px, no tracking) |
| Button | Inter 15px, 600 |

---

## 4. Signature elements

1. **Numbered eyebrow** — every section opens with `NN / LABEL` (number in `--text-dim`, label in blue mono caps).
2. **Section heading stack** — eyebrow → title → **accent bar** (40×3px, radius 2px, `--accent`).
3. **Terminal typing** — on reveal, the eyebrow types out behind a blue block caret that blinks twice and disappears; then the accent bar draws out (from the start side, or from the center in centered heads).
4. **Circuit backdrop** — fixed SVG of PCB-style traces ([CircuitBackground.tsx](../app/components/CircuitBackground.tsx)): a mirrored bundle of horizontal lines that bend at 45° into an arrow shape, with a blue radial glow (`#1a73ff` at 32% → 0).
5. **Intro console** — a one-per-session boot screen ([IntroScreen.tsx](../app/components/IntroScreen.tsx)), skipped with reduced motion.
6. **Logo mark** — geometric "M" stroke (white → `#5c9dff` gradient, round caps) on a 14px-radius navy tile (`#13284a` → `#07122a`) with a blue glow and a thin `#5c9dff` border ([public/portfolio-icon.svg](../public/portfolio-icon.svg)).

---

## 5. Shape, space, depth

| | |
|---|---|
| Radii | `--radius-sm` 6px (buttons, focus) · `--radius` 10px · `--radius-lg` 14px (cards, logo) |
| Spacing scale | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 (`--s-1`…`--s-9`) |
| Container | 1200px max + `--gutter` `clamp(16px, 4vw, 40px)` |
| Section padding | `clamp(64px, 10vw, 112px)` top and bottom, 1px `--border` on top |
| Shadow | Only on hover: `0 10px 30px rgba(0,0,0,0.35)` |

Depth comes from lighter navy layers and borders, not shadows.

---

## 6. Components

**Card** — `--bg-elevated`, 1px `--border`, 14px radius. Interactive hover: lift 4px, border `--accent-line`, background `--bg-elevated-2`, hover shadow.

**Buttons** — 44px tall, 22px side padding, 6px radius.
- Primary: `--accent-strong` fill, white text; hover `#1259c6`.
- Outline: transparent, white text, `rgba(255,255,255,0.3)` border; hover white border + 6% white fill.
- Press: move down 1px. Focus: 2px white outline + 5px `--accent-soft` halo.

**Focus (global)** — 2px `--accent-hover` outline, 3px offset.
**Selection** — `--accent-strong` background, white text.
**Scrollbar** — 10px, track `--bg`, thumb `--bg-elevated-2`, blue on hover.

---

## 7. Motion

| | |
|---|---|
| Easing | `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` |
| Reveal | fade in + rise 16px, 0.6s, staggered 80ms per item |
| Hover | 0.2–0.25s |
| Heading | eyebrow types 0.6s (16 steps) → bar draws 0.6s after 0.75s |
| Reduced motion | all animations and transitions effectively off; content shown at once |

Motion is short and purposeful. No color wipes over titles (tried and rejected).

---

## 8. Bilingual / RTL rules

- `lang` and `dir` are rendered on the server per locale.
- Use logical properties (`margin-inline`, `inset-inline-start`, …) everywhere.
- Directional icons get `.flip-rtl`; the typing caret and bar origin mirror in RTL.
- Arabic: no letter-spacing, taller line height, no monospace.

---

## 9. Quick do / don't

- **Do** use tokens, not raw hex (the admin CSS still has hard-coded hex — don't copy it).
- **Do** keep one accent hue; status colors only for real status.
- **Do** check contrast: blue text = `--accent-text`, blue behind white text = `--accent-strong`.
- **Don't** add a light theme, extra brand colors, heavy shadows or gradients on text.
- **Don't** use monospace for Arabic.
