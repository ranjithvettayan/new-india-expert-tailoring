# Why the shop is not at the top of Google — and what actually moves it

Seen on 22 Dec 2026, searching *new india expert tailoring* from a phone in Chennai:

| What Google showed | Why |
|---|---|
| "New Fashion Tailors", "New Indian Men's Wear" (Chennai) | Google used the **current location** — Ashtalakshmi Nagar, Valasaravakkam. A shop 250 km away cannot appear in a local pack for a Chennai searcher. |
| "New India **Master** Tailoring and Textiles", Kallakurichi, 4.7 ★ (6) | A **different shop** with a similar name, reviews and photos. It outranks you for your own name. |
| Justdial: *New INDIA Expert Tailoring, Pudhu Veetu Chandhu* 4.0 ★ (2) | Your oldest listing. Category shows "Readymade Garment Retailers" — wrong. |
| idbf.in: *New India Expert Tailoring **A/C***, Salem Main Road | A scraper site. It repeats the "A/C" name and the **other** address. |

**The blunt reason:** your Google Business Profile is suspended, so you have no map pin, no knowledge panel and no reviews feeding the ranking. A brand-new website cannot out-rank a live profile. Nothing on the site can fix that — but everything below compounds once the profile is back.

---

## Priority order

### 1. Get the profile reinstated (worth more than every other item combined)

Full checklist in `docs/GOOGLE-PROFILE.md`. Short version:

- website → `https://new-india-expert-tailoring.netlify.app`
- name → `New India Expert Tailoring` (drop the "A/C")
- one address, identical on the site and in the profile
- 10+ photos: board, street view, shelves, your new portrait, work in progress
- then file the appeal **once**

### 2. Google Search Console (5 minutes, do it today)

1. https://search.google.com/search-console → **Add property** → *URL prefix* →
   `https://new-india-expert-tailoring.netlify.app`
2. Verify by **HTML tag** (paste the meta tag into `<head>` of `index.html` — tell me and I'll add it)
3. **Sitemaps** → submit `sitemap.xml`
4. **URL inspection** → paste the homepage → **Request indexing**

Until this is done, Google may not have crawled the site at all.

### 3. Reviews — the only way to beat the shop next door

| Shop | Rating | Reviews |
|---|---|---|
| New India **Master** Tailoring | 4.7 | 6 |
| You (Justdial) | 4.0 | 2 |
| You (Google) | — | profile suspended |

Ask every regular customer at collection time. Ten honest reviews at 4.8 beats any amount of page tuning. Never buy them.

### 4. Fix the listings you don't control

- **Justdial**: claim the listing, change category from *Readymade Garment Retailers* to **Tailor**, add the website, correct the spelling of the street (`Pudhu Veetu Chandhu` → your official spelling).
- **idbf.in / other scrapers**: usually can't be edited. Overwrite them over time by publishing the correct data yourself (site, profile, Justdial, Bing Places).
- **Bing Places** (free): https://www.bingplaces.com — feeds Bing and Copilot answers.
- **WhatsApp Business profile**: add the website link and the shop category.

### 5. One address, everywhere

Right now there are two:

- *Puthu Veetu Santhu, Mahalakshmi Theater Opposite, Usha Complex* (this site)
- *72B, Salem Main Road, A.N.B Opposite* (Google profile, idbf)

Pick the one on the shop board and the rent receipt. Use that exact string on the site, the profile, Justdial, Bing and WhatsApp. Mismatches are a suspension trigger and they split your ranking.

---

## What the site now does for you

| Done | Where |
|---|---|
| `llms.txt` — a plain-language fact sheet that AI assistants read | `/llms.txt` |
| `robots.txt` opens the door to GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended | `/robots.txt` |
| `ClothingStore` schema: services catalogue, alternate name, languages, map, hours, geo | `index.html` |
| `FAQPage` schema now mirrors **all 10 visible Q&As** exactly (it used to list 5 that were not on the page — a structured-data mismatch) | `index.html` |
| Titles 52–59 chars, unique per page; descriptions 136–149 | all pages |
| Breadcrumb schema, `noindex` 404, canonical, sitemap, Open Graph | all pages |
| Content for the phrases people type: *gents tailoring Kallakurichi, dress shirts, printed fabrics, alterations* | all pages |

## What the site cannot do

- Put a pin on the map — that is the suspended profile.
- Buy reviews — that is customers.
- Make Google crawl in hours — that is Search Console plus time. A new domain typically takes 1–4 weeks to settle.

Realistic expectation: profile reinstated + 10 reviews + Search Console submitted → you appear in the Kallakurichi map pack within days, and for your own name within a couple of weeks. The Chennai searches you tried will still show Chennai shops, because that is what the searcher's location asked for.
