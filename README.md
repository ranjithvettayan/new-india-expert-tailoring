# New India Expert Tailoring — Website

Bespoke gents tailoring site for the shop in Kallakurichi: home, fabrics launch,
designs gallery, about, contact and shop info.
Static HTML + CSS + vanilla JS — no build step, no dependencies, no framework.

> **Branch:** `arena/313f1a98-new-india-expert-tailoring` · **Base:** `main @ ae6191e`

## View it locally

The site needs a tiny static server (opening the files directly will not load the
CSS reliably). Any one of these works:

```bash
# macOS / Linux
./start.sh                  # http://localhost:8000
./start.sh 8080             # any other port

# Windows
start.bat                   # double-click it, or run it from cmd

# or, plainly
python3 serve.py            # http://localhost:8000
```

Then open **http://localhost:8000** in a browser. Resize the window or use the
phone emulation in DevTools to check the mobile layout. Stop with `Ctrl+C`.

`serve.py` is a zero-dependency Python 3 server (gzip, HTTP/1.1 keep-alive, range
requests, MIME types, clean 404). Python 3.8+ is the only requirement.

### Show it to someone outside your computer

Run the site locally, then in a **second terminal** expose it:

```bash
cloudflared tunnel --url http://localhost:8000
```

Cloudflare prints a `https://<random-words>.trycloudflare.com` link — that is a
public link to the site while both commands keep running. (A tunnel pointed at
anything else, such as a code editor, will show that editor instead of the site.)

For a permanent link see **[docs/DEPLOY.md](docs/DEPLOY.md)** — Cloudflare Pages or
GitHub Pages, both free.

---
---

## What's New in This Upgrade

| Area | Before | Now |
|---|---|---|
| **Images** | Celebrity/Instagram photos pulled into the design gallery | Borrowed photos removed. Original studio photography generated for the shop: 6 fabric close-ups, 12 garment shots, studio models — no stock or celebrity licensing, no real people who are not the shop's own |
| **Design** | Dark purple theme, broken layout, hidden duplicate YouTube iframes | Ivory + ink + brass-gold boutique theme, **Marcellus + Manrope**, new gold crest logo, rounded cards, generous whitespace |
| **Pages** | 4 pages in `new project/` (space in folder name = ugly URLs) | 7 pages at root: Home, **Fabrics**, Designs, About, Contact, **Shop Info** (privacy/terms/refunds/care) + 404 |
| **New Launch** | — | Dedicated **Fabrics page**: Premium Linen, Pure Cotton, Cotton Printed, Cotton Twill/Oxford, Linen–Cotton Blend, Formal Pant Cloth — with filters + comparison table |
| **SEO** | Only `<title>`, no meta description, no sitemap, no schema | Full SEO: meta/OG/Twitter, canonical, geo tags, JSON-LD (Store + FAQ + Products), `sitemap.xml`, `robots.txt`, semantic HTML, alt text, breadcrumbs |
| **Bugs fixed** | `windows` typo, `querySelectionAll`, undefined `dots`, broken FAQ/menu JS | Rewritten `assets/js/app.js` — accessible accordion, mobile menu, filters, counters, reveal animations |
| **Performance** | 4 MB preloader GIF, Swiper + Matomo + Unicons on every page | No heavy libs, CSS preloader, lazy images, deferred JS, preconnected fonts |
| **Hosting** | GitHub Pages only (from subfolder) | Root-based: works on **GitHub Pages AND Netlify (free)** — `netlify.toml`, `_redirects`, `.nojekyll` included |
| **Conversion** | Phone in footer only | Sticky call CTA, Book Measurement flow, Google Map, Formspree form with fabric dropdown, WhatsApp + phone + email in the footer |
| **Brand** | 87×136 pixelated gold thumbnail | The owner's own mark, re-cut at 3× with a contrast lift, in a charcoal plate with a gold hairline; proper favicon set (32 / 180 / 192 / 512) + `site.webmanifest` |
| **Theme** | One fixed light palette | **Dark / light mode** — toggle in the header and mobile menu, remembered per visitor, no flash on load (ivory by default) |
| **Assistant** | — | Client-side shop chatbot: 16-intent keyword engine (no cost, works offline) **plus an optional AI model** — swap the key/model in one block at the top of the file |

---

## Project Structure

```
.
├── index.html            ← Home (hero, fabrics preview, craft, designs, process, owner, FAQ, CTA)
├── fabrics.html          ← NEW: Gents fabrics launch (filters + comparison table)
├── designs.html          ← 450+ designs gallery (filterable)
├── about.html            ← Story, achievements, owner, values
├── contact.html          ← Details + Formspree form + Google Map
├── shop-info.html        ← Privacy, stitching terms, alterations & refunds, fabric care
├── 404.html              ← Friendly not-found page (noindex)
├── start.sh / start.bat   ← One-click local server
├── _headers              ← Cache + security headers (Cloudflare Pages / Netlify)
├── sitemap.xml           ← SEO: all 5 pages
├── robots.txt            ← SEO: allow all + sitemap URL
├── netlify.toml          ← Netlify: publish root, functions dir, redirects, headers
├── netlify/functions/ask.js ← Optional proxy so the OpenRouter key stays server-side
├── _redirects            ← Old "new project" URLs → new URLs (Netlify)
├── .nojekyll             ← GitHub Pages: serve files as-is (no Jekyll)
├── assets/
│   ├── css/style.css     ← Single elegant design system (all pages)
│   ├── js/app.js         ← Fixed, accessible vanilla JS (no libraries)
│   ├── js/chatbot.js     ← Shop assistant: keyword engine + optional AI model (config at top)
│   └── images/           ← Owner's own photos + original fabric-swatch artwork (no borrowed images)
├── docs/UI-FLOW.md       ← Full UI flow + SEO flow + theme flow + hosting flow
├── docs/LEGAL-AND-LICENCES.md ← Image licensing, Udyam/GST/trade licence, trademark (name lock)
└── new project/          ← OLD site (kept for reference — not linked anywhere)
```

---

## UI Flow (summary — full diagram in `docs/UI-FLOW.md`)

```
Home → Hero [Explore New Fabrics] → Fabrics preview (6 cards) → Craft → Designs preview
     → How It Works (Measure → Fabric → Stitch → Deliver) → Owner → FAQ → CTA
       ├─ Fabrics page: filter (All/Shirt/Pant/Linen/Cotton/Printed) → compare table → Enquire
       ├─ Designs page: filter (All/Shirt/Pant/Suit) → gallery → Choose Fabric → Book Measurement
       ├─ About page: story → stats → owner → values
       └─ Contact page: details + form (fabric dropdown) + map + WhatsApp
Every page: Announcement bar → Header (Call + Book Measurement) → Footer → WhatsApp 💬 → Back-to-top
```

---

## SEO — How It's Set Up (and How to Keep It Good)

Everything below is **already implemented** in this branch. You only need to do the Search Console steps once.

### ✅ Already done in code
- **Unique title + meta description per page** (keyword-rich: "tailor in Kallakurichi", "linen fabric gents", "cotton printed shirt fabric"…).
- **Canonical URL** on every page (currently the GitHub Pages URL — update when you move domains, see below).
- **Open Graph + Twitter cards** (nice WhatsApp/Facebook sharing previews).
- **Geo tags** (`IN-TN`, Kallakurichi) + **JSON-LD structured data**: `ClothingStore` (address, phone, hours, owner), `FAQPage`, `ItemList` (fabrics), `ContactPage`.
- **`sitemap.xml`** (5 pages) + **`robots.txt`** pointing to it.
- **Semantic HTML**: one `<h1>` per page, `<header>/<main>/<footer>`, descriptive `alt` text, `width/height` on images (no layout shift), lazy-loading below the fold.
- **Internal linking**: every page links to Fabrics (launch keywords) and Contact (conversion).
- **Performance & accessibility**: deferred JS, preconnected fonts, skip-link, focus rings, `aria-expanded` on menus/accordions, `prefers-reduced-motion` support.
- **404 page** with `noindex` so Google doesn't index errors.

### 📋 Do these once (free, 10 minutes)
1. Go to **Google Search Console** (search.google.com/search-console) → Add property → enter your live URL.
2. **Sitemaps** → paste `sitemap.xml` → Submit.
3. **URL Inspection** → paste each page URL → *Request Indexing*.
4. Create/claim your **Google Business Profile** (business.google.com) — search "tailor near me in Kallakurichi" is won here. Use the exact same name, address (Puthu Veetu Santhu, Usha Complex), phone and hours as on the website.
5. Share the site on WhatsApp/Instagram/Facebook — OG tags make the preview look professional automatically.

### ✏️ When you edit content, keep SEO strong
- Keep titles under ~60 characters, descriptions 150–160 characters, unique per page.
- Add `alt="..."` to every new image (describe what it shows + include a keyword naturally).
- Add new pages to `sitemap.xml` and link them from the nav/footer.
- Update `<lastmod>` in `sitemap.xml` when you change a page.

---

## Hosting — GitHub Pages vs Netlify (both FREE)

### GitHub Pages (what you have now)
- ✅ Free, automatic HTTPS, custom domain supported, deploys on every push.
- ❌ No custom headers (no security/cache control), no redirects (except via meta tags), no forms, no deploy previews, no analytics, 1 GB site limit, slower CDN than Netlify.
- **This upgrade works on GitHub Pages as-is**: repo root is the site root. Settings → Pages → *Deploy from a branch* → select this branch (or merge to `main`) → folder `/ (root)`.

### Netlify (recommended for a business site — free tier)
- ✅ Everything GitHub Pages has, **plus**: security + cache headers, real redirects, built-in forms, deploy previews (every branch gets a preview URL), analytics, A/B testing, faster global CDN, 100 GB bandwidth/month free, 300 build minutes/month free.
- ❌ Slightly more setup (one-time, ~5 minutes). Still free for a site this size.

### How to move to Netlify (step by step)
1. Go to [netlify.com](https://www.netlify.com) → sign up free → **Add new site → Import an existing project → GitHub** → pick this repo.
2. Build settings: **Build command:** *(leave empty)* · **Publish directory:** `.` → **Deploy site**.
3. Netlify gives you a URL like `new-india-tailoring.netlify.app`. Test all 5 pages + mobile.
4. (Optional) Add a custom domain: Netlify → Domain settings → add your domain → it provisions free HTTPS automatically.
5. **Update the domain in code** (important for SEO): in all 5 HTML files + `sitemap.xml` + `robots.txt`, replace `https://ranjithvettayan.github.io/new-india-expert-tailoring` with your new domain. Commit & push — both Netlify and GitHub Pages update automatically.
6. Re-submit `sitemap.xml` in Google Search Console with the new domain.
7. Keep GitHub Pages enabled as a backup (or disable it to avoid duplicate-content — if you keep both live, the canonical tags already point to one URL, so it's safe).

> **Tip:** You don't have to choose forever. Run Netlify as the main site and GitHub Pages as backup — the `netlify.toml` redirects also handle old `new project/` URLs.

---

## How to Update the Site

| Task | Where to edit |
|---|---|
| Add/change a fabric | `fabrics.html` (card) + homepage preview card in `index.html` |
| Add a design photo | Drop image in `assets/images/`, add a `.gallery-item` in `designs.html` |
| Change phone/email/address | Search-replace across all 5 HTML files (footer + contact page) |
| Change opening hours | Footer + `contact.html` + JSON-LD in `index.html` |
| Add a FAQ | Copy a `.faq-item` block in `index.html` (and JSON-LD FAQ if it's important) |
| Change colours/fonts | `assets/css/style.css` → `:root` variables at the top |
| Add a new page | Copy any HTML file, update title/meta/canonical/nav, add to `sitemap.xml` |

---

## Local Preview

No build step needed. Either:
- Open `index.html` directly in a browser, **or**
- Run the included zero-dependency dev server:

```bash
python3 serve.py            # http://localhost:8000  (binds 0.0.0.0 for live previews)
python3 serve.py 8080       # custom port
HOST=127.0.0.1 python3 serve.py   # loopback only
```

`serve.py` is a small stdlib-only static server (HTTP/1.1 keep-alive, gzip, Range
requests, ETag, `Cache-Control: no-store` on HTML so edits show instantly, and a
proper 404 that serves `404.html`). It replaces `python3 -m http.server`, which
spams `BrokenPipeError` tracebacks and serves a generic 404.

## Light / dark mode

The whole site has two fully themed palettes (not an inverted filter — every token is designed):

* **Toggle:** sun/moon button in the header (`#themeToggle`) and a “Light / Dark mode” row in the mobile menu.
* **Memory:** choice is saved in `localStorage` (`nit-theme`); first-time visitors follow their OS setting.
* **No flash:** a 3-line inline script in each `<head>` sets `data-theme` before the stylesheet paints.
* **How it works:** all colours are CSS variables on `:root`; `html[data-theme="dark"]` re-maps them
  (ink→cream, ivory→near-black, cards→#1B1714, gold stays brass, shadows deepen, dark panels get hairline borders).
* **Extras:** `color-scheme` is set so native form controls/scrollbars match, the Google Map is inverted in dark mode,
  the browser `theme-color` follows the toggle, product photos are never filtered.

To tweak a colour: edit the `html[data-theme="dark"]{ … }` block at the top of `assets/css/style.css`.
Add `data-theme="light"` or `"dark"` to `<html>` to force a theme for testing.

## Chatbot — shop assistant (offline engine + optional AI model)

`assets/js/chatbot.js` powers the **"Ask us"** button. It has two layers:

| Layer | What it does | Cost / network |
|---|---|---|
| **Keyword engine** (always on) | 16 shop intents — fabrics, linen, cotton, printed, stitching, measurements, prices, timings, location, contact, designs, experience, delivery, booking, greetings, thanks. Instant answers + quick-reply chips. Declines off-topic questions. | None — no request, works offline |
| **AI model** (optional) | Sends the question + a shop-only system prompt to OpenRouter. Used when a key/proxy is configured; any failure silently falls back to the keyword engine. | Only when enabled |

### Turn the model on — edit ONE block

Open `assets/js/chatbot.js`, top of the file:

```js
var AI = window.NEW_INDIA_AI || {
  enabled: true,
  endpoint: 'https://openrouter.ai/api/v1/chat/completions',
  model: 'meta-llama/llama-3.3-70b-instruct:free',   // ← swap anytime
  key: '',                                            // ← paste your key here
  useProxy: false,                                    // ← true = key stays on server
  proxyPath: '/.netlify/functions/ask',
  maxHistory: 6,
  timeout: 20000
};
```

* **`key`** — left empty on purpose: **GitHub's secret scanning rejects any push containing an OpenRouter key**
  (it blocked this exact commit), and even without that, a key in a public file is readable by every visitor.
  Use `useProxy: true` + the Netlify function below — that is the only way to have AI answers on this site safely.
  You can still paste a key locally for testing; just never commit it.

> The chat is designed to never show an error: after two AI failures it silently switches to the offline engine.
* **`model`** — any OpenRouter id. Free ones to try:
  `meta-llama/llama-3.3-70b-instruct:free`, `deepseek/deepseek-r1:free`,
  `google/gemma-3-27b-it:free`, `qwen/qwen3-8b:free`.
  Model names change often — the current free list is at `openrouter.ai/models?max_price=0`.
* **`useProxy: true`** — the browser calls `/.netlify/functions/ask` instead and the key lives in a
  Netlify environment variable (already implemented in `netlify/functions/ask.js`). **This is the safe mode.**
* The assistant is **restricted to this shop** by the system prompt: it knows the address, phone, timings,
  the six fabrics, services, designs and experience — and it is told never to invent prices or promise bookings.

### ⚠️ About the key that is in the file now

As you asked, the key you sent is now in `chatbot.js`. Remember that **every visitor downloads this file**, so the key
is readable by anyone (View → Source, or DevTools) — that is the trade-off for a keyless server. Practical rules:

1. Use a key with **no stored credit** and a **daily limit** (OpenRouter → Keys → set limit).
2. If the chat suddenly fails, the key was probably rate-limited or revoked — rotate it.
3. For a long-term public site use `useProxy: true` instead; the key never leaves Netlify.
4. Any key that has been posted in chat, a screenshot or a commit should be treated as **leaked** → rotate it.

### Proxy setup (5 minutes, free)

1. Netlify → **Site configuration → Environment variables**:
   `OPENROUTER_KEY = sk-or-v1-...` (and optionally `OPENROUTER_MODEL`).
2. In `chatbot.js`: `useProxy: true`, `key: ''`.
3. Deploy. Check `/.netlify/functions/ask` responds (it returns a JSON error until the env var exists).

## Credits & Notes
- Owner: **C. Ravichandhiran** (30 years experience) · Shop since 2002 (23+ years) · Puthu Veetu Santhu, Mahalakshmi Theater Opp., Usha Complex, Kallakurichi.
- Contact form uses your existing **Formspree** endpoint (`xyyabeok`) — keep it, or switch to Netlify Forms later (free, no third party).
- Old `new project/` folder is kept untouched for reference. New canonical URLs point to the root pages, so search engines will consolidate ranking there.

| `docs/DEPLOY.md` | Hosting, Pages fix, Cloudflare Pages setup |
