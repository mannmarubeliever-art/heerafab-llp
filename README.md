# Heera Fab LLP - website

Single-page wholesale shirting fabric site for **Heera Fab LLP**, Bhiwandi, Maharashtra.

**Live:** https://heera-fab-llp-qnxz8r.freebuff.site

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The whole page: hero, collection (4 fabrics), wholesale quote, credentials, visit us, footer |
| `styles.css` | All styling - navy / gold palette, serif headings, motion |
| `main.js` | Scroll reveals, parallax, filtering, quote calculator, WhatsApp links |
| `assets/img/` | The fabric photos (`giza` Brightland Checks, `superfine` Rose Print 1257, `satin` F.W. Print 289, `realmadrid` Real Madrid 9232) |
| `robots.txt`, `sitemap.xml` | Google indexing |
| `build-offline.py` | Builds shareable offline copies into `download/` |
| `deploy/` | Host config - a Worker that serves the static files |

No build step, no framework. Open `index.html` and it runs.

## Editing

1. Edit `index.html` / `styles.css` / `main.js`.
2. `python3 build-offline.py` to rebuild the WhatsApp copies in `download/`.
3. Sync `index.html`, `styles.css`, `main.js`, `assets/` into `deploy/public/`, then deploy `deploy/`.

## Site facts used in the page

- Address: 1st Floor, Gala 105, B2/A, Anmol Textile Market, Anjurphata, Bhiwandi 421302
- Phone / WhatsApp: +91 93248 18269
- Email: maruatul@gmail.com
- Hours: Mon-Sat 9:00-20:00, Sun 9:00-13:00
- Office: Kalbadevi, Mumbai (address on request)
- Instagram: @heera_fab

## How the files in this repo are kept current

The workflow in `.github/workflows/sync-site.yml` pulls `index.html`, `styles.css`, `main.js`, `robots.txt`, `sitemap.xml` and the photos from the live site and commits them. Run it from the Actions tab after any change goes live, so the repo always matches what is published.
