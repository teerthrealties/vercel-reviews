# Teerth Realties — Reviews

This directory is a static, independently deployable landing page. It contains no PHP and includes only the CSS, JavaScript, fonts and images used by this page.

## Deploy

1. Create a separate site for this page and use this directory as the publish root.
2. Deploy with the platform folder from the repository root as its project configuration.
3. Add the platform’s free subdomain to the site, then confirm that the canonical URL matches the deployed hostname.
4. Serve `index.html` for `/` and keep directory paths intact.

## Settings

- Runtime: static HTML, CSS and JavaScript
- Canonical: `https://teerth-realties-reviews.vercel.app/reviews`
- Sitemap: `sitemap.xml`
- Robots: `robots.txt`
- Form endpoint: `assets/js/config.js`
- Reduced motion: honoured through `prefers-reduced-motion`

## Environment variables

No runtime environment variables are needed. The PHP source renderer accepts `PUBLIC_ORIGIN` and `PAGE_PATH`, but those are build-time only.

## Form endpoint

`assets/js/config.js` contains the single `endpoint` value used by every form on this page. It currently targets the Cloudflare Worker enquiry endpoint. Change that one value to a deployed CRM or HTTPS form endpoint if required. A failed request shows the sales phone number and WhatsApp number as a fallback.

## SEO notes

- The page has a unique title, description, keywords, H1, canonical, Open Graph card, Twitter card and JSON-LD graph.
- `sitemap.xml` contains this page only.
- `robots.txt` points crawlers to this page’s sitemap.
- All navigation links remain inside this page.
