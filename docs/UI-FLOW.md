# UI Flow — New India Expert Tailoring (Upgraded Site)

> Branch: `arena/313f1a98-new-india-expert-tailoring` (separate upgrade branch — `main` is untouched)
> Live preview: open `index.html` from the repo root (or deploy to GitHub Pages / Netlify — see README).

## 1. Site Map (5 pages + 404)

```
Home (index.html)
├── Fabrics — NEW LAUNCH (fabrics.html) ✦
├── Designs (designs.html)
├── About (about.html)
├── Contact (contact.html)
└── 404 (404.html) — friendly "page not found"
```

Every page shares: **Announcement bar → Sticky Header → Footer → WhatsApp float → Back-to-top**.

## 2. User Journey (UI Flow)

```
┌─────────────────────────────────────────────────────────────────┐
│  LANDING (any page)                                             │
│  Announcement: "New Launch: Linen, Cotton & Cotton Printed"     │
│  Header: Logo | Home · Fabrics ✦ · Designs · About · Contact    │
│          | 📞 Call | Book Measurement | ☰ (mobile)              │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  HOME (index.html)                                              │
│  1. Hero — "Perfect fit is not luck. It is tailoring."          │
│     [Explore New Fabrics] [View Designs] [Book Measurement]     │
│     Proof: 23+ yrs · 450+ designs · 50+ styles                  │
│  2. Trust strip — Perfect Fit · Premium Fabrics · Expert · Alt. │
│  3. NEW FABRICS (6 cards) ──→ click → Fabrics page              │
│  4. Our Craft (6 cards, Read more expands)                      │
│  5. Designs preview (dark section, 3 cards) ──→ Designs page   │
│  6. How It Works (4 steps: Measure → Fabric → Stitch → Deliver) │
│  7. Meet the Owner (C. Ravichandhiran, 30 yrs) ──→ About page  │
│  8. FAQ (accordion, 9 questions — SEO rich)                     │
│  9. CTA — "Ready for your perfect fit?" → Contact / Call        │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
        ┌──────────────┼──────────────┬──────────────┐
        ▼              ▼              ▼              ▼
  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │ FABRICS  │  │ DESIGNS  │  │  ABOUT   │  │ CONTACT  │
  │ (new!)   │  │          │  │          │  │          │
  │ Filter:  │  │ Filter:  │  │ Story    │  │ Details  │
  │ All/Shirt│  │ All/Shirt│  │ Stats    │  │ + Form   │
  │ /Pant/   │  │ /Pant/   │  │ Owner    │  │ (Form-   │
  │ Linen/   │  │ Suit     │  │ Values   │  │ spree)   │
  │ Cotton/  │  │ Gallery  │  │          │  │ + Map    │
  │ Printed  │  │ 12 items │  │          │  │ + Whats- │
  │ + Compare│  │          │  │          │  │  App     │
  │ table    │  │          │  │          │  │          │
  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘
       │             │             │             │
       └─────────────┴──────┬──────┴─────────────┘
                            ▼
              ┌─────────────────────────┐
              │  CONVERSION (any page)  │
              │  • Call: tel:+91...     │
              │  • WhatsApp float 💬    │
              │  • Contact form submit  │
              │  • Visit shop (address) │
              └─────────────────────────┘
```

## 3. Page-by-Page Flow

### Home — `index.html`
1. **Hero** → primary CTA is *Explore New Fabrics* (pushes the launch), secondary *View Designs*, tertiary *Book Measurement*.
2. **Fabrics preview** → 6 cards (Linen, Pure Cotton, Cotton Printed, Twill/Oxford, Blend, Formal) → each links to Fabrics page.
3. **Craft** → 6 cards with *Read more* expanders (Experience, Measurements, Buttons, Workers, Machines, Skills).
4. **Designs preview** → 3 cards → Designs page.
5. **Process** → 4 steps explain the in-shop measurement journey (sets expectations: measurements only in-shop).
6. **Owner + FAQ + CTA** → trust → answers objections → call/visit.

### Fabrics — `fabrics.html` (NEW page for the launch)
1. Hero explains the launch.
2. **Filter bar** (All / Shirts / Pants / Linen / Cotton / Printed) filters the 6 fabric cards live (no page reload).
3. Each card: photo, tag (New/Bestseller/Office), best-for, feel, care, *Enquire →* (Contact page).
4. **Comparison table** — helps undecided customers choose.
5. CTA → Visit shop / WhatsApp enquiry (pre-filled message about fabrics).

### Designs — `designs.html`
1. Filter bar (All / Shirts / Pants / Suits & Safari) filters 12 gallery items.
2. Each item links conceptually to "stitch this for me" → CTA at bottom → Fabrics (choose cloth) → Contact (book measurement).

### About — `about.html`
Story → animated stats (50+, 450+) → Owner quote → Values (Honest Advice, Strong Threads, Every Job Matters) → CTA.

### Contact — `contact.html`
1. Left: shop details (2 phone numbers, email, address, hours, socials).
2. Right: form (First/Last name, mobile, email, *Interested In* dropdown incl. each new fabric, message) → Formspree.
3. Below: Google Map (Usha Complex, Puthu Veetu Santhu, opposite Mahalakshmi Theater) + *Open in Google Maps*.
4. WhatsApp float always available for quick enquiries.

### 404 — `404.html`
Friendly message + *Back to Home* / *See New Fabrics*. `noindex` so Google ignores it.

## 4. Interaction Flow (what happens on click)

| Element | Behaviour |
|---|---|
| ☰ menu (mobile) | Opens/closes menu, `aria-expanded` toggles, closes on link click & `Esc` |
| Read more | Expands hidden text, button text flips to *Read less* |
| FAQ `+` | Accordion opens/closes one item, icon rotates 45°, smooth height animation |
| Filter buttons | Highlights active pill, shows/hides cards with `data-category` (instant, no reload) |
| Counters | Animate 0 → 23+ / 450+ / 50+ when scrolled into view |
| Reveal | Sections fade/slide up on scroll (respects `prefers-reduced-motion`) |
| Header | Gains shadow on scroll; Back-to-top appears after 600px |
| Preloader | Thin gold bar animation, hides on load (2.5s fallback) — no heavy GIF |
| WhatsApp 💬 | Opens `wa.me/919943357378` with pre-filled enquiry text |
| Ask us 💬 (chat) | Opens the shop assistant panel; quick-reply chips; Escape closes |
| ☀️ / 🌙 theme | Swaps every colour token, saves the choice, updates `theme-color`; also in the mobile menu |

## 5. Design System (elegant boutique look)

- **Palette:** Ivory `#FAF7F1` background · Ink `#1C1A17` text/dark sections · Brass gold `#B9975B` accents · Soft gold `#F3EAD9` highlights.
- **Type:** *Marcellus* (engraved Roman serif, headings) + *Manrope* (humanist sans, body and UI). Single-weight serif, so headings carry size and spacing rather than bold.
- **Logo:** new vector crest — ink disc, gold double ring, *N* monogram and a stitch-diamond; `logo.svg` (scales to any size) with a PNG fallback for icons.
- **Shape:** 20px rounded cards, pill buttons, soft shadows — premium tailor feel (replaces the old dark-purple theme).
- **Floating stack (bottom-right, low→high):** WhatsApp 💬 (20px) → Ask-us chatbot (88px) → back-to-top (152px).
- **Responsive:** 3-col → 2-col (≤1024px) → 1-col (≤640px); mobile menu under 1024px; hero stacks; CTAs go full-width on phones.

## 6. Shop Assistant Flow (client-side chatbot)

```
Visitor taps "Ask us"  →  panel opens with greeting + chips
        │
        ├─ taps a chip ("New fabrics", "Prices", "Timings", "Location", "Call the shop")
        │        └─ instant answer + next set of chips
        │
        └─ types a question
                 ├─ keyword score vs 16 shop intents
                 ├─ best match → answer with links (tel:, wa.me, fabrics.html, contact.html)
                 └─ no match / off-topic → polite redirect + phone + WhatsApp
```

* Answers cover: new fabrics (linen, cotton, cotton printed, twill/oxford, blend, formal pant cloth),
  stitching & alterations, measurements, prices, timings, address/map, contact, designs, experience,
  delivery timing, booking, greetings and thanks.
* Default mode is **purely local** (keyword engine): no network, no cost, off-topic questions declined.
* If a key/proxy is configured in the `AI` block at the top of `chatbot.js`, the question goes to the model with a
  **shop-only system prompt** (address, phone, timings, six fabrics, services, experience — never invents prices).
  Any error/timeout falls back to the keyword answer, so the chat never dies.
* To change model or key later: one block, no other code to touch. `useProxy: true` keeps the key on Netlify.
* Accessible: `role="log"` + `aria-live="polite"`, `aria-expanded` on the launcher, Escape closes and returns focus,
  reduced-motion respected.

## 7. Theme Flow (light ⇄ dark)

```
First visit   → inline script reads localStorage('nit-theme')
                 ├─ saved value  → use it
                 └─ nothing saved → follow prefers-color-scheme (OS)
Paint         → html[data-theme] picks the palette before CSS renders (no flash)
Toggle        → sun/moon button (header) or "Light / Dark mode" (mobile menu)
                 └─ data-theme swaps, localStorage saves, theme-color updates,
                    aria-pressed + label update; OS changes are ignored once chosen
```

## 8. SEO Flow (how Google finds & ranks the site)

```
Crawl:  robots.txt → sitemap.xml (5 URLs) → each page
Rank:   Unique title + meta description per page
        Canonical URL per page (GitHub Pages URL; update on Netlify/custom domain)
        JSON-LD: ClothingStore + FAQPage + ItemList (fabrics) + ContactPage
        Geo tags: Kallakurichi, Tamil Nadu (IN-TN)
        Semantic HTML: one <h1> per page, <header>/<main>/<footer>, alt text on every image
        Internal links: every page links to Fabrics (launch keyword) + Contact (conversion)
        Performance: lazy images, deferred JS, no heavy libs (Swiper/Matomo removed), CSS preloader
        Accessibility: skip link, focus rings, aria labels, contrast
Submit: Google Search Console → Sitemaps → paste sitemap.xml URL → Request Indexing
```

## 9. Hosting Flow (GitHub Pages vs Netlify — both free)

```
Option A — GitHub Pages (current, keep as backup)
  Repo Settings → Pages → Deploy from branch → main/root → Save
  Site serves from repo root (index.html at /). .nojekyll included.

Option B — Netlify (recommended for a business site, free tier)
  netlify.com → Add new site → Import GitHub repo → 
  Build command: (empty) · Publish directory: . → Deploy
  Free HTTPS + custom domain + headers + redirects + deploy previews.
  After deploy: update canonical/OG URLs in all 5 HTML files + sitemap.xml + robots.txt
  to the Netlify/custom domain, commit, push → both hosts update.
  See README.md § "GitHub Pages vs Netlify" for the full comparison + checklist.
```
