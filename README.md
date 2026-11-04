# SHL Solutions website

The website for SHL Solutions (https://shlsolutions.co.in). Built with Astro and Tailwind as a static site.

## Run it locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Where things live

- `src/data/site.ts`: business details, services, prices, FAQs. Most text changes happen here.
- `src/data/legal/`: privacy policy and terms, in English, Hindi, Marathi and Gujarati.
- `src/pages/`: one file per page.
- `src/components/`: shared parts (header, footer, showcases, contact pieces).
- `public/`: files served as-is (logo, icons, link preview image, security headers).

## Settings

Copy `.env.example` to `.env` and fill in:

- `PUBLIC_WEB3FORMS_KEY`: the contact form's email delivery key. Restrict it to the domain in the Web3Forms dashboard.

The business WhatsApp number goes in `site.whatsapp` in `src/data/site.ts` (digits with country code).

## Security

The site runs under a strict Content-Security-Policy. It is set in two places, which must be kept in sync: `src/layouts/Base.astro` and `public/_headers`.

- No inline scripts.
- Visitor input is only ever handled as plain text.

## Hosting

Cloudflare Pages, built from this repo (build command `npm run build`, output `dist`).
