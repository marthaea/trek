# Trek Uganda Wildlife Safaris

Website for Trek Uganda Wildlife Safaris: gorilla trekking, wildlife safaris and tailor-made journeys across Uganda.

A static site (HTML, CSS and vanilla JavaScript) with no build step. Open `index.html` through any static web server, or host it on GitHub Pages or Netlify.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html` and the other `*.html` files | The pages |
| `js/data.js` | All content: packages, experiences, destinations, gallery, blog posts and contact settings |
| `js/site.js` | Shared header, footer, icons, cards and scroll animations |
| `js/home.js` | Homepage hero slider, safari coverflow and experiences list |
| `js/pages.js` | Inner pages: safaris, itinerary, destinations and map, gallery, blog, contact and booking |
| `js/art.js`, `css/art.css` | Earth-painting art layer (barkcloth texture, brush strokes, woven motif) |
| `css/site.css`, `css/pages.css` | Styles |
| `assets/` | Logo and photos |
| `vendor/leaflet/` | Map library |

## Editing content

Everything shown on the site comes from `js/data.js`.

- **Prices:** prices are hidden. Set `showPrices: true` in `settings` to show them again.
- **Contact details:** phone, WhatsApp, email and address are also in `settings`.

## Before going live

- Replace the placeholder contact email in `js/data.js`.
- The contact and booking forms open WhatsApp or email and keep a copy in the browser. Connect a form service (for example Formspree or Netlify Forms) to receive enquiries directly.

## Credits

Activity photos come from Wikimedia Commons under Creative Commons licences. See [CREDITS.md](CREDITS.md).

Design by [Martha](https://marthakp.netlify.app).
