# Trek Uganda Wildlife Safaris

Website for Trek Uganda Wildlife Safaris: gorilla trekking, wildlife safaris and tailor-made journeys across Uganda. It includes an enquiries API, a Postgres database and a private admin portal, all hosted on Netlify.

## How it fits together

```
Website forms (Contact, Plan your safari)
        │  POST /api/inquiries
        ▼
Netlify Functions  ──►  Postgres (Netlify DB, powered by Neon)
        ▲
        │  /api/admin/*  (password-protected)
Admin portal  /admin/
```

| Path | What it holds |
| --- | --- |
| `public/` | The website that Netlify publishes |
| `public/admin/` | The admin portal (enquiries inbox) |
| `public/js/data.js` | All site content: packages, experiences, destinations, gallery, blog and contact settings |
| `netlify/functions/` | The API: `inquiries.mjs` (public form endpoint), `admin-session.mjs` (sign in and out), `admin-inquiries.mjs` (list, update, export, delete) |
| `netlify/lib/` | Shared API code: database, sessions, validation, email alerts |
| `scripts/dev.mjs` | Local server that runs the site and the API together |
| `scripts/test-api.mjs` | Automated API tests |

## Deploy on Netlify

1. In Netlify, choose **Add new site → Import an existing project** and pick this GitHub repo. The build settings come from `netlify.toml`, so leave them as they are.
2. **Create the database.** In the project folder, run:
   ```
   npx netlify login
   npx netlify link
   npx netlify db init
   ```
   This creates a Postgres database on Neon and sets `NETLIFY_DATABASE_URL` on the site. The `inquiries` table is created automatically the first time someone sends a form. To keep the database long-term, claim it in your Neon account when Netlify prompts you.
3. **Set the environment variables.** Go to Site configuration → Environment variables:
   - `ADMIN_PASSWORD`: the portal password. Use a long one.
   - `ADMIN_SESSION_SECRET`: a long random string, at least 32 characters. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
4. Redeploy. The admin portal is then at `https://your-site.netlify.app/admin/`.

**Optional email alerts.** To get an email for every new enquiry, create a free [Resend](https://resend.com) account, verify your domain, then set:
- `RESEND_API_KEY`
- `NOTIFY_EMAIL_TO`: one address, or several separated by commas
- `NOTIFY_EMAIL_FROM`: for example `Trek Uganda Website <website@yourdomain.com>`

Enquiries are always saved and shown in the portal, with or without email alerts.

## The admin portal

- **Inbox.** Every Contact message and safari enquiry, newest first, with counts for New, Contacted, Quote sent and Booked. The tab title shows how many are new, and the list refreshes every minute.
- **Filters and search.** Filter by type and status, or search by name, email, phone, reference, safari or country.
- **Enquiry panel.** Shows the full details. You can:
  - reply by email, which opens a draft with the reference in the subject;
  - open a WhatsApp chat or call;
  - change the status and keep private team notes;
  - delete the enquiry.
- **Export CSV.** Downloads every enquiry as a spreadsheet.

Each visitor gets a reference: `TUC-…` for messages and `TUG-…` for safari enquiries.

**Security:**
- One shared password, checked on the server.
- The session sits in an HttpOnly, SameSite=Strict cookie that lasts 12 hours.
- Wrong passwords are slowed down.
- Search engines are told not to index the portal.
- Forms have a hidden honeypot field and a timing check against spam bots.

## Run it locally

```
npm install
cp .env.example .env      # then set ADMIN_PASSWORD
npm run dev               # http://localhost:5173  (admin at /admin/)
npm test                  # API tests
```

Locally, the API uses an embedded Postgres (PGlite) stored in `.data/`, so there's nothing to set up. Set `DATABASE_URL` in `.env` to use a real Neon database instead.

## SEO and sharing

`scripts/seo.mjs` runs on every Netlify deploy. It writes into each page:
- titles, descriptions and canonical links;
- Open Graph and Twitter share tags, using the 1200×630 images in `public/assets/og/`;
- icons and structured data: TravelAgency, breadcrumbs, safari trips, parks and articles.

It also generates `sitemap.xml`, `robots.txt` and `site.webmanifest`.

**Where to make changes:**
- Page titles and descriptions: the `PAGES` list in `scripts/seo.mjs`. Don't edit the block between `seo:start` and `seo:end` in the HTML.
- Site address: comes from Netlify automatically. Once you add a custom domain, set it as the primary domain and redeploy, or set `SITE_URL`.
- After launch: submit `https://your-domain/sitemap.xml` in Google Search Console.

## Editing content

Everything shown on the site comes from `public/js/data.js`.

- **Prices:** hidden. Set `showPrices: true` in `settings` to show them again.
- **Contact details:** phone, WhatsApp, email and address are also in `settings`.

## Before going live

Replace the placeholder contact email (`contactEmail`) in `public/js/data.js`.

## Credits

Activity photos come from Wikimedia Commons under Creative Commons licences. See [CREDITS.md](CREDITS.md).

Design by [Martha](https://marthakp.netlify.app).
