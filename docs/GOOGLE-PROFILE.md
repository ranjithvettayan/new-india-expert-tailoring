# Why your Google Business Profile says "not visible to customers"

The screenshot shows a **guidelines suspension** on the profile
*New India Expert Tailoring A/C*. Google is not saying the shop is fake; it is
saying the profile's information could not be trusted or verified. Four things in
that screenshot line up with the usual causes, in order of likelihood.

---

## 1. The website link is almost certainly dead

The profile lists:

```
https://ranjithvettayan.github.io/new-india-expert-tailoring/new project/
```

Three problems in one line:

- `new project/` is a folder with a **space** in the name — the URL Google stored
  is percent-encoded and rarely resolves
- that folder is not published: GitHub Pages here is configured to build from a
  branch called `master`, and this repository has no `master` branch
- a website that 404s is one of the strongest signals Google uses for "this
  business may not be real"

**Fix:** the site is now live at **https://new-india-expert-tailoring.netlify.app** —
paste exactly that into the profile's *Website* field, replacing the dead
`/new project/` address. The old folder has been deleted from the repository.

---

## 2. The business name has a stray "A/C"

The name on the profile is **New India Expert Tailoring A/C**. Google's naming
rules are strict: the name must be the name on the shop board, nothing added.
"A/C" reads as either air-conditioning or keyword stuffing, and both get profiles
suspended.

**Fix:** name it exactly as the board reads — **New India Expert Tailoring**.
If "A/C" genuinely appears on the board (air-conditioned showroom), keep it only
if you can photograph the board showing it.

---

## 3. The address on Google does not match the address on the website

| Where | Address shown |
|---|---|
| Google profile | 72B, Salem Main Road, A.N.B Opposite, Kallakurichi, Tamil Nadu 606202 |
| Website (footer, contact page, schema) | Puthu Veetu Santhu, Mahalakshmi Theater Opposite, Usha Complex, Kallakurichi, Tamil Nadu |

Google compares these. Two different addresses for one shop looks like two
businesses, or a moved business, and either one can trigger a review.

**Pick the address that the shop board and the rent/utility bill show**, and use
exactly that string in three places:

1. Google Business Profile
2. this website — footer, contact page, and the JSON-LD `PostalAddress`
3. any other listing (Justdial, IndiaMART, Facebook page, WhatsApp Business)

To switch the website to the Salem Main Road address, say so and it is one
search-and-replace across the site (footer, contact card, contact details,
schema, map). The map link you supplied (`maps.app.goo.gl/aAWcRmPYDsnkMxdE6`)
already points at the profile's location, so it should follow whichever address
you choose.

---

## 4. Reinstatement: the actual steps

Do **all** the edits first, in one sitting, then appeal. Editing the profile
again after filing the appeal sends it back to the start of the queue.

1. Open the profile → click **Learn more** in the red banner (or search
   *"Google Business Profile reinstatement"*) → the appeal form.
2. Before filing, correct:
   - **Name** — board name only, no suffix
   - **Website** — the live Netlify/custom-domain URL, no spaces, no subfolder
   - **Address** — the one true address, formatted the same as the website
   - **Phone** — `+91 99433 57378`, the same number as on the site
   - **Hours** — 09:00–21:00, Mon–Sat (matches the site)
   - **Category** — primary: *Tailor*; secondary: *Clothing alteration service*
3. Photograph the shop: the board with the name, the street view from the road,
   the inside with the fabric shelves. Upload them as photos. This is what a
   human reviewer looks at.
4. File the appeal. Typical first response is 3–14 days.
5. If it is rejected, the reply names the reason — fix exactly that, then appeal
   again. Do not create a second profile for the same shop; that makes it worse.

**While the profile is suspended:** it disappears from Maps and from the
knowledge panel, but the website is unaffected. Search still finds the site, and
the site now carries the phone, WhatsApp and address, so enquiries can still
arrive.

---

## 5. Keeping it consistent (NAP)

NAP = Name, Address, Phone. Every listing must be character-for-character the
same. Write the three lines once and copy-paste them everywhere:

```
New India Expert Tailoring
Puthu Veetu Santhu, Mahalakshmi Theater Opposite, Usha Complex, Kallakurichi, Tamil Nadu 606202
+91 99433 57378
```

*(or the Salem Main Road versions, once you decide — but one set only)*

The website already prints this in four places: footer of every page, the contact
card, the contact page schema, and the `ClothingStore` JSON-LD in `index.html`.
Change one, change all — `grep` for the street name and you will find every copy.
