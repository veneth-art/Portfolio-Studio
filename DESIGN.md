# DESIGN.md — Projects + Contact System
Reference: RK Services (rk-services-rho.vercel.app) → adapted for Veneth Studio (veneth-studio.pages.dev)

> **Accuracy note:** Derived from two screenshots (Contact section, Projects section), not from the site's source code. Layout, proportions, structure and motion *behavior* are read directly from the images. Hex values, font names and px sizes are close estimates (marked ≈). Verify exact values in DevTools if you need a pixel-perfect match. Motion timings are recommended defaults, since stills can't show them.

---

## 1. Style summary

Dark, minimal, "premium agency" components: soft rounded cards with hairline borders, one accent colour, tight bold headlines against light, widely tracked body text. Playful touches (googly eyes that follow the cursor, live website previews inside project cards) keep it from feeling cold.

**Scope:** components only. This file does NOT define the page background, dot grid, glows or global palette. Keep your own page style and let these components sit on top of it.

Keywords: hairline borders · big radii · tight display type · tracked micro-labels · single accent · live previews

---

## 2. Design tokens

### Colour (≈)
Component colours only. Map these to your existing page variables, and don't touch your page background. Surfaces are slightly lighter than the page, so pick values one or two steps above your own background.

| Token | Value | Use |
|---|---|---|
| `--page-bg` | *yours* | Your existing background, referenced only for the project overlay gradient |
| `--surface-1` | `#0e0e0e` | Large containers (form card, project card) |
| `--surface-2` | `#141414` | Inputs, info cards |
| `--surface-3` | `#1a1a1a` | Icon tiles |
| `--border` | `#222222` | Card hairlines, 1px |
| `--border-input` | `#262626` | Input borders |
| `--text` | `#ffffff` | Headlines, values |
| `--text-label` | `#d0d0d0` | Form labels |
| `--text-muted` | `#9a9a9a` | Section intro copy |
| `--text-placeholder` | `#555555` | Placeholders, micro-labels |
| `--accent` | `#a67f17` (muted gold) | Primary CTA (RK) |
| `--accent-text` | `#0a0a0a` | Text on accent |

**Veneth adaptation:** use your own accent and surface tones instead of RK's greys and gold. Only the structure (surface steps, hairline borders, one accent) matters.

### Typography
- **Body / UI:** geometric sans, Poppins-like (≈). Fallback: `Poppins, "DM Sans", system-ui, sans-serif`.
- **Display (project titles, statement card):** heavy grotesk with **negative tracking** (≈ `-0.04em`). Use Cabinet Grotesk / Satoshi / Clash Display 700.
- **Micro-labels:** uppercase, `letter-spacing: 0.2em`, small.

| Role | Size | Weight | Tracking | Colour |
|---|---|---|---|---|
| Section intro | 20–22px | 300 | `0.04em` | `--text-muted` |
| Form label | 16px | 500 | 0 | `--text-label` |
| Input text | 16px | 400 | 0 | `--text` |
| Micro-label (EMAIL, INSTAGRAM, DIGITAL AGENCY) | 13–14px | 500 | `0.2em` | `--text-placeholder` |
| Info value | 18px | 400 | 0 | `--text` |
| Statement card | 20px | 700 | `-0.04em` | `--text` |
| Project title | 52–56px | 700 | `-0.04em` | `--text` |
| Project index (01) | 15px | 400 | `0.1em` | `--text-muted` |

### Radius, spacing, borders
- Large card (form, project): `24–28px`
- Info card: `20px`
- Input / icon tile: `14px` / `12px`
- CTA: `999px` (pill)
- Borders: always 1px, low contrast
- Spacing: 8px base. Card padding 40px; field gap ≈ 26px column / 30px row.

---

## 3. Projects section

### Structure
1. Section intro, centred, light weight, tracked: *"A collection of digital experiences crafted with purpose and attention to detail."*
2. One **full-width project card per project**, stacked vertically. Width ≈ 1490px (container max ≈ 1500px), height ≈ 640px, radius 28px, 1px border.
3. Inside each card:
   - **Live preview:** the actual project site (iframe or auto-scrolling screenshot) fills the card, with its own scrollbar visible at the right edge.
   - **Dark gradient overlay**, heaviest bottom-left, so text stays readable.
   - **Bottom-left text stack:** index `01` → project title (huge, tight) → category in uppercase tracked grey (`DIGITAL AGENCY`).
   - **Top-right circular button** (≈ 56px, 1px border, translucent dark fill) with a ↗ arrow, linking to the live site.

### Markup
```html
<section class="projects">
  <p class="section-intro">A collection of digital experiences crafted with purpose and attention to detail.</p>

  <article class="project-card">
    <iframe class="project-preview" src="https://client-site.com" loading="lazy" tabindex="-1"></iframe>
    <div class="project-overlay"></div>
    <a class="project-link" href="https://client-site.com" aria-label="Open project">↗</a>
    <div class="project-meta">
      <span class="project-index">01</span>
      <h3 class="project-title">Sri Sakthi Decors</h3>
      <span class="project-category">Event Design Website</span>
    </div>
  </article>
</section>
```

### CSS
```css
.project-card {
  position: relative; overflow: hidden;
  height: 640px; max-width: 1500px; margin: 0 auto 48px;
  border: 1px solid var(--border); border-radius: 28px;
  background: var(--surface-1);
  transition: transform .6s cubic-bezier(.2,.7,.2,1), border-color .3s;
}
.project-card:hover { border-color: #3a3a3a; transform: translateY(-4px); }
.project-preview { width: 100%; height: 100%; border: 0; pointer-events: none; }
.project-overlay {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to top right,
    color-mix(in srgb, var(--page-bg) 92%, transparent) 0%,
    color-mix(in srgb, var(--page-bg) 55%, transparent) 35%,
    transparent 70%);
}
.project-meta { position: absolute; left: 50px; bottom: 50px; }
.project-index { font-size: 15px; letter-spacing: .1em; color: var(--text-muted); }
.project-title { font: 700 clamp(36px, 4vw, 56px)/1 var(--font-display); letter-spacing: -.04em; margin: 12px 0 8px; }
.project-category { font-size: 14px; letter-spacing: .2em; text-transform: uppercase; color: var(--text-muted); }
.project-link {
  position: absolute; top: 40px; right: 40px; width: 56px; height: 56px;
  display: grid; place-items: center; border-radius: 50%;
  border: 1px solid rgba(255,255,255,.25); background: rgba(10,10,10,.5);
  backdrop-filter: blur(8px); transition: .3s;
}
.project-link:hover { background: var(--accent); color: #0a0a0a; transform: rotate(45deg); }
```

### Effects (Projects)
- **Auto-scrolling preview:** the embedded site slowly scrolls on its own so each card feels alive. Pause on hover or scroll the preview on hover. Use an iframe with `scrollTo` animation, or a tall screenshot animated with `transform: translateY()`.
- **Scroll reveal:** card fades up (`opacity 0→1`, `translateY(40px→0)`, 700ms, `cubic-bezier(.2,.7,.2,1)`) when it enters the viewport.
- **Sticky stacking (optional, a common pattern for this layout):** `position: sticky; top: 100px` on each card so the next one slides over the previous.
- **Hover:** card lifts 4px, border brightens, arrow button fills with accent and rotates 45°.

**Veneth adaptation:** since your offer is luxury websites, you could place each live preview inside a MacBook Pro 16 frame, or add an iPhone 17 Pro Max inset in the corner for the mobile view. Keep the same overlay and text stack.

---

## 4. Contact section

### Structure
Centred intro line, then a **two-column layout** (≈ 55 / 45):

**Left: form card** (≈ 834 × 612, radius 24px, padding 40px)
- Row 1: **Name** | **Email**
- Row 2: **Phone Number** | **Service Required** (select)
- Row 3: **Project Details** (textarea, full width, ≈ 158px tall)
- **Send Inquiry** pill button + paper-plane icon, bottom-left

**Right: info stack**
- Googly eyes widget, top-right: two white circles (≈ 52px) with black pupils that follow the cursor
- Three info cards: icon tile + uppercase label + value (Email, WhatsApp, Instagram)
- Statement card: **"Tell us about your project. We'll take it from there."**

### Copy
- Intro: *"Have an idea, a project, or a business that needs a better digital presence? Let's talk."*
- Placeholders: `Your name` · `you@example.com` · `+91 00000 00000` · `Select a service` · `Tell us a little about your project…`
- CTA: `Send Inquiry`
- ⚠️ The email, phone and Instagram in the screenshot are RK's. Replace with yours: Instagram `@veneth.studio`, Fiverr `venethstudio`, plus your own email and WhatsApp.

### Markup
```html
<section class="contact">
  <p class="section-intro">Have an idea, a project, or a business that needs a better digital presence?<br>Let's talk.</p>

  <div class="contact-grid">
    <form class="contact-form">
      <div class="field"><label>Name</label><input placeholder="Your name"></div>
      <div class="field"><label>Email</label><input type="email" placeholder="you@example.com"></div>
      <div class="field"><label>Phone Number</label><input type="tel" placeholder="+91 00000 00000"></div>
      <div class="field"><label>Service Required</label>
        <select><option>Select a service</option><option>Luxury Website Design</option><option>Framer Development</option><option>Business Card Design</option></select></div>
      <div class="field full"><label>Project Details</label><textarea rows="5" placeholder="Tell us a little about your project…"></textarea></div>
      <button class="btn-primary" type="submit">Send Inquiry <svg><!-- paper-plane --></svg></button>
    </form>

    <aside class="contact-info">
      <div class="eyes"><span class="eye"><i class="pupil"></i></span><span class="eye"><i class="pupil"></i></span></div>
      <a class="info-card"><span class="icon-tile"><!-- mail --></span><div><small>EMAIL</small><strong>you@domain.com</strong></div></a>
      <a class="info-card"><span class="icon-tile"><!-- chat --></span><div><small>WHATSAPP</small><strong>+91 00000 00000</strong></div></a>
      <a class="info-card"><span class="icon-tile"><!-- camera --></span><div><small>INSTAGRAM</small><strong>@veneth.studio</strong></div></a>
      <div class="statement">Tell us about your project. We'll take it from there.</div>
    </aside>
  </div>
</section>
```

### CSS
```css
.contact-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 60px; max-width: 1490px; margin: 0 auto; }
.contact-form {
  display: grid; grid-template-columns: 1fr 1fr; gap: 30px 26px;
  padding: 40px; background: var(--surface-1);
  border: 1px solid var(--border); border-radius: 24px;
}
.field.full { grid-column: 1 / -1; }
.field label { display: block; margin-bottom: 10px; font-weight: 500; color: var(--text-label); }
.field input, .field select, .field textarea {
  width: 100%; height: 56px; padding: 0 20px;
  background: var(--surface-2); border: 1px solid var(--border-input); border-radius: 14px;
  color: var(--text); font: 400 16px var(--font-body); transition: border-color .25s, box-shadow .25s;
}
.field textarea { height: 158px; padding: 18px 20px; resize: none; }
.field ::placeholder { color: var(--text-placeholder); }
.field :focus { outline: 0; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(166,127,23,.15); }

.btn-primary {
  grid-column: 1 / -1; justify-self: start;
  display: inline-flex; align-items: center; gap: 12px;
  height: 70px; padding: 0 40px; border: 0; border-radius: 999px;
  background: var(--accent); color: var(--accent-text);
  font: 500 20px var(--font-body); cursor: pointer; transition: transform .25s, filter .25s;
}
.btn-primary:hover { transform: translateY(-2px); filter: brightness(1.12); }
.btn-primary:hover svg { transform: translate(3px,-3px); }

.info-card {
  display: flex; align-items: center; gap: 20px; margin-bottom: 20px; padding: 24px;
  background: var(--surface-2); border: 1px solid var(--border); border-radius: 20px;
  transition: border-color .3s, transform .3s;
}
.info-card:hover { border-color: #3a3a3a; transform: translateX(4px); }
.icon-tile { width: 60px; height: 60px; display: grid; place-items: center; background: var(--surface-3); border: 1px solid var(--border); border-radius: 12px; }
.info-card small { display: block; font-size: 13px; letter-spacing: .2em; color: var(--text-placeholder); }
.info-card strong { font-size: 18px; font-weight: 400; }
.statement { padding: 40px 30px; background: var(--surface-2); border: 1px solid var(--border); border-radius: 20px; font: 700 20px var(--font-display); letter-spacing: -.04em; }

.eyes { display: flex; justify-content: flex-end; gap: 14px; margin-bottom: 30px; }
.eye { position: relative; width: 52px; height: 52px; border-radius: 50%; background: #f5f5f5; }
.pupil { position: absolute; width: 18px; height: 18px; border-radius: 50%; background: #0a0a0a; top: 50%; left: 50%; transform: translate(-50%,-50%); }

@media (max-width: 900px) { .contact-grid { grid-template-columns: 1fr; } .contact-form { grid-template-columns: 1fr; padding: 24px; } }
```

### Effects (Contact)
**Googly eyes follow the cursor**
```js
const eyes = document.querySelectorAll('.eye');
addEventListener('mousemove', e => {
  eyes.forEach(eye => {
    const r = eye.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const a = Math.atan2(e.clientY - cy, e.clientX - cx);
    const d = Math.min(r.width * 0.22, Math.hypot(e.clientX - cx, e.clientY - cy) / 12);
    eye.firstElementChild.style.transform =
      `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px))`;
  });
});
```
- Optional: blink every 4–6s by scaling the eyes `scaleY(.1)` for 120ms.
- **Focus state:** input border switches to accent with a soft 4px ring.
- **Stagger reveal:** form fields and info cards fade up 60ms apart.
- **Button hover:** lifts 2px, brightens, and the paper-plane nudges up-right.

---

## 5. Shared motion rules
| Property | Value |
|---|---|
| Easing | `cubic-bezier(.2,.7,.2,1)` for entrances; `ease` for hovers |
| Entrance | 600–800ms, `translateY(40px) → 0`, fade in, once only |
| Hover | 250–300ms |
| Respect | `@media (prefers-reduced-motion: reduce)` → disable auto-scroll, eyes tracking, parallax |

## 6. Do / Don't
- **Do** keep one accent colour, and use it only for CTAs, focus and hover.
- **Do** keep borders at 1px and low contrast; depth comes from surface steps, not shadows.
- **Do** pair tight bold display type with light, widely tracked body text.
- **Don't** add drop shadows or gradients on cards.
- **Don't** use more than one pill button per section.
- **Don't** copy RK's contact details, copy or project names into your portfolio.
