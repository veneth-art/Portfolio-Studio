# Veneth Studio — SEO / GEO / AEO / AIO / SXO Deployment Checklist
# Target: 9-10 across all dimensions

## Phase 1: Machine-Readable Files (CRITICAL — deploy first)

- [ ] Upload `llms.txt` to `https://veneth-studio.pages.dev/llms.txt`
- [ ] Upload `robots.txt` to `https://veneth-studio.pages.dev/robots.txt` (includes Sitemap directive + AI bot policy)
- [ ] Verify sitemap.xml is accessible at `https://veneth-studio.pages.dev/sitemap.xml`
- [ ] Fix sitemap to point to `veneth-studio.pages.dev` (not `venethstudio.com`)

## Phase 2: JSON-LD Schema (CRITICAL — deploy to all pages)

- [ ] Add `veneth-studio-schema.json` Organization + WebSite + LocalBusiness block to `<head>` of ALL pages
- [ ] Add `veneth-studio-faq.json` FAQPage schema to `<head>` of homepage
- [ ] Add `veneth-studio-speakable.json` SpeakableSpecification to `<head>` of homepage
- [ ] Add `veneth-studio-howto.json` HowTo schema to `<head>` of homepage
- [ ] Add `veneth-studio-breadcrumb.json` BreadcrumbList to `<head>` of homepage

## Phase 3: Meta Tags (HIGH — deploy to all pages)

- [ ] Add unique `<title>` tag per page (50-60 chars, primary keyword included)
- [ ] Add unique `<meta name="description">` per page (150-160 chars, compelling CTA)
- [ ] Add `<link rel="canonical" href="https://veneth-studio.pages.dev/">` per page
- [ ] Add Open Graph meta tags (see `veneth-studio-opengraph-meta.md`)
- [ ] Add Twitter Card meta tags (see `veneth-studio-opengraph-meta.md`)
- [ ] Add `max-snippet:-1, max-image-preview:large, max-video-preview:-1` to robots meta

## Phase 4: Content & Structure (CRITICAL for SPA)

- [ ] Enable server-side rendering (SSR) or prerendering so crawlers see real HTML
- [ ] Create indexable pages for /about, /services, /projects, /contact (not just client-side routes)
- [ ] Add descriptive `alt` text to all images
- [ ] Verify H1 is present and singular per page
- [ ] Verify heading hierarchy (H1 > H2 > H3) is logical
- [ ] Add NAP (Name, Address, Phone) visible on homepage and contact page

## Phase 5: Technical Verification (verify after deploy)

- [ ] Run Google PageSpeed Insights: https://pagespeed.web.dev/ (target: 90+ mobile)
- [ ] Run Mobile-Friendly Test: https://search.google.com/test/mobile-friendly
- [ ] Validate JSON-LD: https://search.google.com/test/rich-results
- [ ] Validate llms.txt loads: https://veneth-studio.pages.dev/llms.txt
- [ ] Verify robots.txt: https://veneth-studio.pages.dev/robots.txt
- [ ] Check Google Search Console for coverage and errors
- [ ] Fix custom domain `venethstudio.com` DNS or redirect to pages.dev

## Expected Score Impact

| Dimension | Before | After Deploy | Target |
|-----------|--------|--------------|--------|
| SEO | 2/10 | 8-9/10 | 9-10/10 |
| GEO | 2/10 | 9-10/10 | 9-10/10 |
| AEO | 1/10 | 8-9/10 | 9-10/10 |
| AIO | 2/10 | 9-10/10 | 9-10/10 |
| SXO | 2/10 | 7-8/10 | 9-10/10 |
| Combined | 9/50 | 42-47/50 | — |

## Notes

- The site is a client-side React SPA — without SSR/prerendering, crawlers see almost no content. This is the #1 blocker.
- FAQPage schema makes your service Q&A eligible for featured snippets and voice answers.
- SpeakableSpecification tells voice assistants which sections are optimized for reading aloud.
- HowTo schema gives AI engines a structured step-by-step process to cite.
- BreadcrumbList helps search engines understand site structure.
