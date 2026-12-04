# Glore Aesthetic — Website Export for Next.js Migration

Source: `https://gloreaesthetic.ca/`

## Directory Structure

- `pages/*.json` — Structured per-page JSON containing full SEO metadata (`title`, `description`, `robots`, `canonical`, `openGraph`, `twitter`, `jsonLd`), headings hierarchy, page sections, forms, internal/external links, media references, clean HTML, and Markdown content.
- `html/*.html` — Raw HTML snapshots for every crawled page (for exact layout/class/markup reference).
- `markdown/*.md` — Clean Markdown files with YAML frontmatter for every page (especially useful for blog articles, service pages, and legal pages).
- `public/` — Ready-to-copy static assets (`public/assets/...`, `public/booking-modal/...`, and `public/external/...` for external blog cover images). Copy its contents directly into your Next.js `public/` directory.
- `seo-inventory.json` & `seo-inventory.csv` — Master SEO table across all 40 fetched URLs (36 canonical pages + 4 query-filtered category views) for building Next.js `metadata` / `generateMetadata()`.
- `media-manifest.json` — Complete inventory of all 43 downloaded assets (sizes, MIME types, local paths, referencing pages) plus 5 external script/CSS/image references.
- `site-meta/`
  - `site-summary.json` — Crawl totals and complete page index.
  - `sitemap.xml`, `robots.txt`, `llms.txt` — Original crawler/LLM discovery files.
  - `navigation.json` — Header navigation, footer links, and business contact text.
  - `booking-services.json` — Public JSON catalog fetched from `/ajax/get-services.php` (16 services across Skin Treatments, Brow Services, and Waxing).
  - `broken-links.json` — 16 broken relative links found on `/service/*/` pages (`services.php?cat=...` resolving to 404).

## Page Breakdown (36 Canonical Pages + 4 Category Query Variants)

- **Core Pages (11):** `/`, `/about-us/`, `/skin-treatments/`, `/brow-services/`, `/waxing-services/`, `/gallery/`, `/contact-us/`, `/book-appointment/`, `/privacy-policy/`, `/terms-conditions/`, `/blog/`
- **Service Detail Pages (16):**
  - Skin Treatments (8): `/service/oxygen-facial/`, `/service/hydrating-glow-facial/`, `/service/age-defying-facial/`, `/service/radiance-reset-facial/`, `/service/pregnancy-glow-facial/`, `/service/dermaplaning-facial/`, `/service/classic-dermaplaning/`, `/service/back-facial/`
  - Brow Services (4): `/service/brow-mapping-shaping/`, `/service/brow-lamination/`, `/service/brow-tinting/`, `/service/brow-trio/`
  - Waxing (4): `/service/full-face-wax/`, `/service/brazilian-wax/`, `/service/full-legs/`, `/service/underarms/`
- **Blog Articles (9):** `/blog/laser-hair-removal-and-tanning-why-timing-matters-before-and-after-a-session`, `/blog/how-to-take-care-of-your-skin-before-any-event`, `/blog/dehydrated-vs-dry-skin-why-do-people-think-that-dry-skin-and-dehydrated-skin-are`, `/blog/factors-that-cause-post-inflammatory-pigmentation-on-the-skin-after-irritation-o`, `/blog/microneedling-vs-chemical-peel-which-treatment-targets-texture-pigmentation-or-a`, `/blog/facial-before-a-big-event-how-far-in-advance-should-you-book`, `/blog/are-beauty-salon-products-safe-for-skin-benefits-of-skin-treatments-that-you-must-know`, `/blog/what-is-polynucleotide-treatment-and-its-benefits`, `/blog/why-are-collagen-supplements-popular`
- **Category Query Variants (4):** `/skin-treatments/?cat=Brow+Services`, `/blog/?cat=Laser+Hair+Removal`, `/blog/?cat=Skin+Care`, `/blog/?cat=Skin+Tips`

## Migration Notes & SEO Issues Found on Original Site

1. **Duplicate SEO/Canonical on Category Landing Pages:** `/brow-services/` and `/waxing-services/` currently output the exact same `<title>`, `<meta name="description">`, and `<link rel="canonical" href="https://gloreaesthetic.ca/skin-treatments/">` as `/skin-treatments/`. In Next.js, give each its own unique metadata and self-referencing canonical URL.
2. **Missing Canonicals on Service & Blog Pages:** `/service/*/` and `/blog/*` pages currently have empty/missing `<link rel="canonical">` tags; configure `alternates.canonical` in Next.js `generateMetadata()`.
3. **Broken Relative Links on Service Pages:** All 16 `/service/<slug>/` pages link to `services.php?cat=...` (relative URL), which resolves to `/service/<slug>/services/` and returns 404 (logged in `site-meta/broken-links.json`). Update these links to `/skin-treatments/`, `/brow-services/`, or `/waxing-services/`.
4. **JSON-LD Logo Placeholder:** On the homepage JSON-LD (`BeautySalon`), `"logo.url"` is literally `"ADD-EXACT-LOGO-IMAGE-URL-HERE"`. Replace it with `https://gloreaesthetic.ca/assets/images/logo.png` during migration.
5. **External Dependencies:** The site loads Google Fonts (`Cormorant Garamond`, `Manrope`), `@phosphor-icons/web` (`unpkg.com`), and Google Analytics (`G-8EPC4FTGNH`). External blog images from `img.magnific.com` have been downloaded locally into `public/external/img.magnific.com/...`.
6. **Dynamic Booking Backend:** `booking-modal.js` calls PHP endpoints under `/ajax/` (`get-services.php`, `get-month-status.php`, `get-slots.php`, `send-otp.php`, `verify-otp.php`, `get-customer-bookings.php`, `submit-booking.php`) which will need Next.js Route Handlers or an external booking API.
