/* ==========================================================================
   SEO build step (runs on every Netlify deploy: see netlify.toml).

   - Writes each page's <head> SEO block: title, description, canonical URL,
     Open Graph and Twitter cards, icons, manifest and structured data (JSON-LD)
   - Generates sitemap.xml (including every safari, park and journal article)
   - Generates robots.txt and site.webmanifest

   The site address comes from SITE_URL, or from Netlify's own URL variable
   (your custom domain once you add one). Run locally with: npm run seo
   ========================================================================== */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const SITE = (process.env.SITE_URL || process.env.URL || 'https://trekug.netlify.app').replace(/\/+$/, '');
const BRAND = 'Trek Uganda Wildlife Safaris';
const TODAY = new Date().toISOString().slice(0, 10);

// Site content (same file the website uses).
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(path.join(PUB, 'js', 'data.js'), 'utf8'), sandbox);
const D = sandbox.window.TREK_UGANDA_DATA;
const S = D.settings;

const OG = {
  default: 'assets/og/og-default.jpg',
  safaris: 'assets/og/og-safaris.jpg',
  destinations: 'assets/og/og-destinations.jpg',
  experiences: 'assets/og/og-experiences.jpg',
  journal: 'assets/og/og-journal.jpg',
};

const ORG_ID = SITE + '/#organization';
const organization = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  '@id': ORG_ID,
  name: BRAND,
  url: SITE + '/',
  logo: SITE + '/assets/og/icon-512.png',
  image: SITE + '/' + OG.default,
  description: 'Kampala-based safari company planning private gorilla trekking, wildlife safaris, chimpanzee tracking and tailor-made journeys across Uganda.',
  telephone: (S.contactPhone || '').replace(/\s+/g, ''),
  address: { '@type': 'PostalAddress', addressLocality: 'Kampala', addressCountry: 'UG' },
  areaServed: { '@type': 'Country', name: 'Uganda' },
  knowsAbout: ['Gorilla trekking', 'Chimpanzee tracking', 'Wildlife safaris', 'Bird watching', 'Uganda national parks'],
  contactPoint: {
    '@type': 'ContactPoint', contactType: 'reservations', telephone: (S.contactPhone || '').replace(/\s+/g, ''),
    availableLanguage: ['English'], areaServed: 'Worldwide',
  },
};
const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: BRAND, publisher: { '@id': ORG_ID }, inLanguage: 'en' };

const crumbs = (...items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })),
});

/* Every page's SEO settings. Titles aim for under ~60 characters and
   descriptions for 140-160, so they show in full in search results. */
const PAGES = [
  { file: 'index.html', url: '/', image: OG.default, priority: '1.0',
    title: 'Trek Uganda Wildlife Safaris | Gorilla Trekking & Uganda Safaris',
    description: 'Private, tailor-made Uganda safaris: Bwindi gorilla trekking, Kibale chimpanzees, Murchison Falls and Queen Elizabeth game drives, planned by local experts.',
    ogTitle: 'Discover the wild. Experience Uganda. | Trek Uganda Wildlife Safaris',
    schema: [organization, website] },
  { file: 'safaris.html', url: '/safaris.html', image: OG.safaris, priority: '0.9',
    title: 'Uganda Safari Packages & Itineraries | Trek Uganda',
    description: 'Sample Uganda safari itineraries from 3 to 10 days: gorilla trekking in Bwindi, chimpanzees in Kibale, Murchison Falls and Queen Elizabeth, all fully tailor-made.',
    schema: [crumbs(['Safaris', '/safaris.html']), {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Uganda safari packages',
      itemListElement: D.packages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/safari-detail.html?slug=${p.slug}`, name: p.title })),
    }] },
  { file: 'safari-detail.html', url: '/safari-detail.html', image: OG.safaris, sitemap: false,
    title: 'Uganda Safari Itinerary | Trek Uganda Wildlife Safaris',
    description: 'Day-by-day Uganda safari itinerary with lodges, inclusions and practical information, tailored to your dates and group by our Kampala team.' },
  { file: 'destinations.html', url: '/destinations.html', image: OG.destinations, priority: '0.9',
    title: 'Uganda National Parks & Safari Destinations | Trek Uganda',
    description: "Explore Uganda's national parks with an interactive map: Bwindi, Murchison Falls, Queen Elizabeth, Kibale, Kidepo Valley, Lake Mburo, Rwenzori and more.",
    schema: [crumbs(['Destinations', '/destinations.html'])] },
  { file: 'destination-detail.html', url: '/destination-detail.html', image: OG.destinations, sitemap: false,
    title: 'Uganda Park Guide | Trek Uganda Wildlife Safaris',
    description: 'Uganda park guide with wildlife highlights, activities, the best time to visit and the safaris that include it.' },
  { file: 'experiences.html', url: '/experiences.html', image: OG.experiences, priority: '0.9',
    title: '18 Things to Do in Uganda | Safari Experiences | Trek Uganda',
    description: 'Gorilla and chimpanzee tracking, Nile rafting in Jinja, rhino tracking at Ziwa, shoebill canoe trips, Sipi Falls, Batwa culture, Kampala art and more.',
    schema: [crumbs(['Experiences', '/experiences.html']), {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Things to do in Uganda',
      itemListElement: D.experiences.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/experiences.html#${e.slug}`, name: e.title })),
    }] },
  { file: 'gallery.html', url: '/gallery.html', image: OG.default, priority: '0.6',
    title: 'Uganda Wildlife & Landscape Photo Gallery | Trek Uganda',
    description: 'Photographs from Uganda safaris: mountain gorillas, chimpanzees, tree-climbing lions, Murchison Falls, the Kazinga Channel and Lake Bunyonyi.',
    schema: [crumbs(['Gallery', '/gallery.html'])] },
  { file: 'blog.html', url: '/blog.html', image: OG.journal, priority: '0.8',
    title: 'Uganda Travel Guides & Safari Journal | Trek Uganda',
    description: 'Practical Uganda safari guides: gorilla trekking permits, the best parks, what to pack, when to go and chimpanzee tracking in Kibale Forest.',
    schema: [crumbs(['Journal', '/blog.html'])] },
  { file: 'blog-detail.html', url: '/blog-detail.html', image: OG.journal, sitemap: false,
    title: 'Uganda Travel Guide | Trek Uganda Wildlife Safaris',
    description: 'Uganda travel guide from the Trek Uganda Wildlife Safaris team in Kampala.' },
  { file: 'about.html', url: '/about.html', image: OG.default, priority: '0.7',
    title: 'About Us | Kampala Safari Company | Trek Uganda',
    description: 'Trek Uganda Wildlife Safaris is a Kampala-based safari company crafting private, unhurried journeys with Ugandan guides, conservation at heart and personal planning.',
    schema: [crumbs(['About', '/about.html'])] },
  { file: 'contact.html', url: '/contact.html', image: OG.default, priority: '0.8',
    title: 'Contact Our Kampala Safari Desk | Trek Uganda',
    description: `Ask about gorilla permits, custom dates, resident rates or group trips. Call or WhatsApp ${S.contactPhone}, or send a message and we reply within 24 hours.`,
    schema: [crumbs(['Contact', '/contact.html']), { '@context': 'https://schema.org', '@type': 'ContactPage', url: SITE + '/contact.html', about: { '@id': ORG_ID } }] },
  { file: 'book.html', url: '/book.html', image: OG.safaris, priority: '0.8',
    title: 'Plan Your Uganda Safari | Free Tailored Quote | Trek Uganda',
    description: 'Choose a safari, dates, travellers, lodge style and extras, and get a tailored Uganda safari quote from our Kampala team within 24 hours. No payment online.',
    schema: [crumbs(['Plan your safari', '/book.html'])] },
  { file: 'privacy-policy.html', url: '/privacy-policy.html', image: OG.default, priority: '0.2',
    title: 'Privacy Policy | Trek Uganda Wildlife Safaris',
    description: 'How Trek Uganda Wildlife Safaris collects, uses and protects the information you share when you contact us or request a safari quote.' },
  { file: 'terms.html', url: '/terms.html', image: OG.default, priority: '0.2',
    title: 'Terms & Conditions | Trek Uganda Wildlife Safaris',
    description: 'Terms covering sample itineraries, quotes, enquiries, bookings and primate trekking age limits with Trek Uganda Wildlife Safaris.' },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const abs = (u) => (/^https?:/.test(u) ? u : SITE + '/' + u.replace(/^\//, ''));

function headBlock(p) {
  const url = SITE + p.url;
  const ogTitle = p.ogTitle || p.title;
  const lines = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${BRAND}" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(ogTitle)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:image" content="${esc(abs(p.image))}" />`,
    `<meta property="og:image:secure_url" content="${esc(abs(p.image))}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(ogTitle)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(p.description)}" />`,
    `<meta name="twitter:image" content="${esc(abs(p.image))}" />`,
    `<link rel="icon" type="image/png" sizes="32x32" href="assets/og/favicon-32.png" />`,
    `<link rel="icon" type="image/png" sizes="192x192" href="assets/og/icon-192.png" />`,
    `<link rel="apple-touch-icon" href="assets/og/apple-touch-icon.png" />`,
    `<link rel="manifest" href="site.webmanifest" />`,
    `<meta name="site-url" content="${esc(SITE)}" />`,
  ];
  for (const s of p.schema || []) {
    lines.push(`<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`);
  }
  return '  <!-- seo:start (generated by scripts/seo.mjs; edit there, not here) -->\n  ' + lines.join('\n  ') + '\n  <!-- seo:end -->';
}

for (const p of PAGES) {
  const file = path.join(PUB, p.file);
  let html = readFileSync(file, 'utf8');
  // Remove the old managed block, or the legacy tags on first run.
  html = html.replace(/\s*<!-- seo:start[\s\S]*?<!-- seo:end -->/, '');
  html = html
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/\s*<meta name="robots"[^>]*>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*>/g, '')
    .replace(/\s*<meta property="og:[^>]*>/g, '')
    .replace(/\s*<meta name="twitter:[^>]*>/g, '')
    .replace(/\s*<link rel="(icon|apple-touch-icon|manifest)"[^>]*>/g, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  html = html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n${headBlock(p)}`);
  writeFileSync(file, html);
}

// sitemap.xml
const urls = [
  ...PAGES.filter((p) => p.sitemap !== false).map((p) => ({ loc: SITE + p.url, priority: p.priority || '0.5' })),
  ...D.packages.map((p) => ({ loc: `${SITE}/safari-detail.html?slug=${p.slug}`, priority: '0.8' })),
  ...D.destinations.map((d) => ({ loc: `${SITE}/destination-detail.html?slug=${d.slug}`, priority: '0.7' })),
  ...D.blogPosts.map((b) => ({ loc: `${SITE}/blog-detail.html?slug=${b.slug}`, priority: '0.6' })),
];
writeFileSync(path.join(PUB, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${TODAY}</lastmod><priority>${u.priority}</priority></url>`).join('\n') +
  '\n</urlset>\n');

// robots.txt
writeFileSync(path.join(PUB, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);

// Web app manifest (home-screen icon and colours)
writeFileSync(path.join(PUB, 'site.webmanifest'), JSON.stringify({
  name: BRAND, short_name: 'Trek Uganda', start_url: '/', display: 'standalone',
  background_color: '#f4efe6', theme_color: '#0e0f0c',
  icons: [
    { src: 'assets/og/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'assets/og/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2) + '\n');

console.log(`SEO: ${PAGES.length} pages, ${urls.length} sitemap URLs, site ${SITE}`);
