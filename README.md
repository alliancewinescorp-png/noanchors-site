# No Anchors — Modernized Website

A zero-build, responsive, ultra-low-cost website combining:
- **Personal Side (Public):** Home hero, Prose (`words.html`), Photography & Video Gallery (`gallery.html`), About, and Howl contact form.
- **Software Side (Public):** Free Apps & Utilities storefront (`apps.html`).
- **Private Side (Owner Only):** Private Vault portal (`private.html`) ready for Cloudflare Zero Trust Access or Hetzner Nextcloud (1 TB).

## How to Edit Content (No Coding Required)
Open `assets/data/site-data.js` in any text editor to:
- Add new **Prose** pieces under `prose: [...]`
- Add new **Gallery** photos or videos under `gallery: [...]` (drop new photos in `assets/img/`)
- Add or update your **Free Apps & Utilities** under `apps: [...]` (paste GitHub Releases or Backblaze B2 download URLs)
- Add your **Howl contact form endpoint** (free at Web3Forms or Formspree) under `site.contactFormEndpoint`
- Add your **1 TB Private Cloud URL** under `site.privateCloudUrl`

## How to Preview Locally
- **Easiest (zero setup):** Just double-click `index.html` — every page, filter, lightbox, prose reader, and menu works directly in your browser with no web server or Node/Python required.
- **Optional local server:** If you prefer `http://localhost`, open the `no-anchors-site` folder in VS Code with the **Live Server** extension.

## Free Deployment (Cloudflare Pages — $0/month)
1. Push this `new-site` folder to a GitHub repo (or drag-and-drop it directly into **Cloudflare Pages**).
2. No build command is needed — set the output directory to `.` (root).
3. Attach your custom domain (e.g., via Cloudflare Registrar at wholesale cost, ~$10–$11/year).
4. Lock `/private.html` (or `private.yourdomain.com`) with **Cloudflare Zero Trust Access** ($0/mo for up to 50 users), or point `private.yourdomain.com` to a **1 TB Hetzner Storage Share (Nextcloud)** instance.

## Before Going Live: 2-Minute SEO Checklist
1. **Update domain URLs (only if you choose a domain other than `noanchors.com`):** Find and replace `https://noanchors.com` with your actual domain across `robots.txt`, `sitemap.xml`, and the `.html` files (canonical, Open Graph `og:url` / `og:image`, and JSON-LD blocks).
2. **Submit your sitemap ($0):** Add your live domain to **Google Search Console** and **Bing Webmaster Tools** and submit `https://yourdomain.com/sitemap.xml`.
3. **Update `SoftwareApplication` JSON-LD:** Whenever you add a real free utility to `assets/data/site-data.js`, also list it in the `<script type="application/ld+json">` block in `apps.html` (or give it its own dedicated HTML landing page).

