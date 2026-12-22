# Hosting & preview links

Two things are separate: **where the public link lives**, and **what it serves**.
This file covers both, plus how to hand a preview link to someone else.

---

## 0. Netlify — where the site now lives

**Already connected.** The Netlify project `new-india-expert-tailoring` is linked to
this repository, so there is nothing left to set up:

| | |
|---|---|
| Live URL | https://new-india-expert-tailoring.netlify.app |
| Production branch | `main` |
| Build command | *(empty)* |
| Publish directory | `.` |
| Deploy previews | one per pull request, e.g. `deploy-preview-1--new-india-expert-tailoring.netlify.app` |
| Canonical tags | point at the live URL, set by `tools/set-site-url.py` |

Pushing to `main` (or merging a PR into it) rebuilds and republishes automatically.
`netlify.toml` supplies the headers, the cache rules and the 301s from the old
`new project/` URLs, which have now been deleted from the repository.

**One thing left to switch off:** GitHub Pages is still configured for a branch
called `master`, which does not exist, so `ranjithvettayan.github.io/...` stays
dead. Either leave it dead (Netlify is the host now) or remove it in
**Settings → Pages**. Do not point Pages at `main` as well — two hosts serving the
same pages splits your search ranking.


**Fastest (drag and drop, no account linking):**
1. https://app.netlify.com/drop
2. Drag the unzipped `new-india-website` folder onto the page
3. You get a live URL immediately (`https://<name>.netlify.app`)

**Better (connected to GitHub, redeploys on every push):**
1. https://app.netlify.com → **Add new site** → **Import an existing project**
2. **GitHub** → pick `ranjithvettayan/new-india-expert-tailoring`
3. Branch to deploy: **`main`** (or this branch, to preview first)
4. Build command: *(leave empty)* · Publish directory: **`.`** · **Deploy**
5. Site settings → **Change site name** → e.g. `newindiatailoring` → `https://newindiatailoring.netlify.app`

`netlify.toml` is already in the repo: publish root, security headers, cache rules,
301s from the old `new project/` URLs, and the optional chatbot proxy function.

### After the site has its final URL

Google needs one canonical address, and it must match the site everywhere:

```bash
python3 tools/set-site-url.py https://newindiatailoring.netlify.app
git commit -am "point canonical + sitemap at the live domain" && git push
```

That one command rewrites `canonical`, `og:url`, `og:image`, `twitter:image`, the
JSON-LD URLs, `sitemap.xml` and `robots.txt`. Do it **once**, after you know the
domain — mixed canonicals are worse than a slow domain change.

### Custom domain (optional, ~₹700–900/year for a .in)

Netlify → **Domain settings** → **Add a domain** → follow the DNS steps. HTTPS is
automatic and free. When the custom domain works, run `set-site-url.py` again with it.

---

## 1. GitHub Pages — currently broken

`https://ranjithvettayan.github.io/new-india-expert-tailoring/` returns an error.

GitHub Pages is configured to build from branch **`master`** — and this repository
has no `master` branch (the default branch is `main`). Nothing is being published,
so every `canonical`, `og:url` and `og:image` URL in the pages points at an address
that does not exist.

### Fix it in 20 seconds (repo owner only)

1. GitHub → repository → **Settings** → **Pages**
2. **Build and deployment → Source**: *Deploy from a branch*
3. **Branch**: `main` — folder: `/ (root)` → **Save**
4. Wait ~1 minute. The site is live at the URL above.

Skip step 2–4 if you would rather publish from Cloudflare (below).

---

## 2. Cloudflare Pages — the `*.pages.dev` link

Cloudflare Pages gives you a free public URL such as
`https://new-india-expert-tailoring.pages.dev`, plus **a separate preview URL for
every branch** (`https://<hash>.new-india-expert-tailoring.pages.dev`). It cannot be
created from inside this workspace: it needs your Cloudflare login (an account, or
"sign in with GitHub"), so it is a two-minute job for you.

1. Go to **https://dash.cloudflare.com** → sign up / log in (free plan is enough).
2. Left menu → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Authorise GitHub, pick **`ranjithvettayan/new-india-expert-tailoring`**.
4. Build settings — this is a plain static site, so:
   - **Framework preset**: `None`
   - **Build command**: *(leave empty)*
   - **Build output directory**: `/`
5. **Save and Deploy**. The first build takes about a minute.
6. Copy the `*.pages.dev` address — that is the link you can send to anyone.

After that, every push to `main` redeploys automatically, and Cloudflare also builds
a preview for every branch and pull request.

**Custom domain (later):** Cloudflare → your Pages project → *Custom domains* → add
e.g. `newindiaexperttailoring.in`. A `.in` domain costs roughly ₹700–900/year; the
hosting itself stays free.

### What is already prepared for it

| File | Why it matters on Cloudflare Pages |
|---|---|
| `_headers` | security headers + caching rules, read automatically by Cloudflare Pages and Netlify |
| `_redirects` | URL redirects, same syntax on both |
| `.nojekyll` | stops any Jekyll processing (GitHub Pages, if you stay there) |
| `netlify.toml` | the Netlify equivalent, harmless on Cloudflare |

There is no build step, no framework and no dependencies — the folder is the website.

---

## 3. Sharing a preview before it is published

| Route | Link looks like | Needs |
|---|---|---|
| Cloudflare Pages branch preview | `https://<hash>.project.pages.dev` | Cloudflare account (step 2) |
| GitHub Pages | `https://<user>.github.io/<repo>/` | Pages pointed at the branch you want |
| Netlify branch deploy | `https://<branch>--site.netlify.app` | Netlify account |

A third-party mirror such as `raw.githack.com` or `cdn.jsdelivr.net/gh/...` will serve
the files, but those services show an interstitial or serve HTML as plain text, so they
are not a real preview for a customer.

**If you do not want to open a Cloudflare account just to show the site:** point
GitHub Pages at the working branch instead of `main` (Settings → Pages → Branch:
`arena/313f1a98-new-india-expert-tailoring`). Same URL, no account, one click — and
switch it back to `main` after the pull request is merged.

---

## 4. The chatbot function (optional)

`netlify/functions/ask.js` is the proxy that keeps the OpenRouter key out of the
browser. It only runs on Netlify (or anywhere that runs Netlify Functions). On
GitHub Pages / Cloudflare Pages the site falls back to the built-in offline answer
engine, which is why the chatbot still works without it.

If you want the AI answers live on Cloudflare, deploy the same handler as a
Cloudflare Pages Function at `functions/ask.js` and set `AI.useProxy` /
`AI.proxyPath` in `assets/js/chatbot.js`. The key goes in the host's environment
variables — never in the repository.
