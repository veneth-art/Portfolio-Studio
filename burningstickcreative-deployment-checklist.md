# Burning Stick Creative — SEO / GEO / AEO / AIO / SXO Deployment Checklist
# Target: 9-10 across all dimensions

## Phase 1: Machine-Readable Files (CRITICAL — deploy first)

- [ ] Upload `llms.txt` to `https://burningstickcreative.com/llms.txt`
- [ ] Upload `robots.txt` to `https://burningstickcreative.com/robots.txt` (includes Sitemap directives + AI bot policy)
- [ ] Verify sitemap.xml is accessible at `https://burningstickcreative.com/sitemap.xml`

## Phase 2: JSON-LD Schema (CRITICAL — deploy to all pages)

- [ ] Add `burningstickcreative-schema.json` Organization + WebSite + LocalBusiness block to `<head>` of ALL pages
- [ ] Add `burningstickcreative-faq-geo.json` FAQPage schema to `<head>` of `/geo` page only
- [ ] Add `burningstickcreative-faq-ai.json` FAQPage schema to `<head>` of `/ai` page only
- [ ] Add `burningstickcreative-faq-seo.json` FAQPage schema to `<head>` of `/seo` page only
- [ ] Add `burningstickcreative-speakable-geo.json` SpeakableSpecification to `<head>` of `/geo` page only
- [ ] Add `burningstickcreative-speakable-ai.json` SpeakableSpecification to `<head>` of `/ai` page only
- [ ] Add `burningstickcreative-howto-geo.json` HowTo schema to `<head>` of `/geo` page only
- [ ] Add `burningstickcreative-breadcrumb-geo.json` BreadcrumbList to `<head>` of `/geo` page only
- [ ] Add `burningstickcreative-breadcrumb-ai.json` BreadcrumbList to `<head>` of `/ai` page only

## Phase 3: Meta Tags (HIGH — deploy to all pages)

- [ ] Add unique `<title>` tag per page (50-60 chars, primary keyword included)
- [ ] Add unique `<meta name="description">` per page (150-160 chars, compelling CTA)
- [ ] Add `<link rel="canonical" href="https://burningstickcreative.com/page-url">` per page
- [ ] Add Open Graph meta tags (see `burningstickcreative-opengraph-meta.md`)
- [ ] Add Twitter Card meta tags (see `burningstickcreative-opengraph-meta.md`)
- [ ] Add `max-snippet:-1, max-image-preview:large, max-video-preview:-1` to robots meta

## Phase 4: Content & Images (MEDIUM)

- [ ] Add descriptive `alt` text to all images (keyword-relevant, not stuffed)
- [ ] Verify H1 is present and singular per page
- [ ] Verify heading hierarchy (H1 > H2 > H3) is logical
- [ ] Add publication/update dates to blog posts and case studies
- [ ] Ensure NAP (Name, Address, Phone) is consistent: Lafayette 337-230-3623, Lake Charles 337-532-0574

## Phase 5: Technical Verification (verify after deploy)

- [ ] Run Google PageSpeed Insights: https://pagespeed.web.dev/ (target: 90+ mobile)
- [ ] Run Mobile-Friendly Test: https://search.google.com/test/mobile-friendly
- [ ] Validate JSON-LD: https://search.google.com/test/rich-results
- [ ] Validate llms.txt loads: https://burningstickcreative.com/llms.txt
- [ ] Verify robots.txt: https://burningstickcreative.com/robots.txt
- [ ] Check Google Search Console for coverage and errors

## Expected Score Impact

| Dimension | Before | After Deploy | Target |
|-----------|--------|--------------|--------|
| SEO | 6/10 | 8-9/10 | 9-10/10 |
| GEO | 7/10 | 9-10/10 | 9-10/10 |
| AEO | 6/10 | 8-9/10 | 9-10/10 |
| AIO | 7/10 | 9-10/10 | 9-10/10 |
| SXO | 6/10 | 8-9/10 | 9-10/10 |

## Notes

- FAQPage schema makes your existing GEO/AI FAQ answers eligible for featured snippets and voice answers.
- SpeakableSpecification tells voice assistants which sections are optimized for reading aloud.
- HowTo schema gives AI engines a structured step-by-step process to cite.
- BreadcrumbList helps search engines understand site structure and improves sitelinks.
- Speakable + HowTo + FAQPage together maximize AEO (Answer Engine Optimization).
