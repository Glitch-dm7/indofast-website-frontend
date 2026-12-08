# Indofast Energy

Run `npm ci` and `npm run dev`. For production, run `npm run build` and `npm start`. The App Router pre-renders /, /about, /partners/individuals, /partners/fleet and /partners/franchise. Links to remaining routes use the production domain.

## Editing the site

| Area | Source |
| --- | --- |
| Common header, partner menu, footer, back to top | app/shared/SiteShell.tsx and adjacent components |
| Font families, weights, Unicode ranges, fallback metrics | app/shared/fonts.css and public/fonts |
| Homepage | app/page.tsx and app/sections |
| About section order and SEO | app/about/page.tsx |
| About copy and layout | app/about/sections and app/about/about.css |
| Profile groups, portrait crops, biographies and LinkedIn destinations | app/about/leaders.ts and public/media/about |
| Shared reference layout and text presets | app/design.css |

## Motion

| Effect | Trigger and settings | Implementation |
| --- | --- | --- |
| Heading spring | Scroll in either direction across viewport midpoint. Offset 73px, mass 1, stiffness 500, damping 60. About uses data-motion="heading-spring" on Values and Leadership. | app/motion/scrollEffects.ts |
| Leadership biography | Hover on desktop, tap on mobile, keyboard toggle and Escape. 400ms transition approximates the original spring. | app/about/LeaderCard.tsx and LeaderCard.module.css |
| Partner menu | Pointer entry, click or keyboard. Escape closes it. | app/motion/navigation.ts and app/styles.css |
| Smooth scrolling and video playback | Lenis scrolling, visible videos play on the homepage. | app/motion/mountSiteMotion.ts |
| Benefit columns and swap progress | Scroll-relative translation. | app/motion/scrollEffects.ts |
| Testimonial and partner rows | Loop at 30px/s. Partner rows slow on hover. | app/motion/tickers.ts |
| Feature videos and accordion | Desktop selection or mobile expansion. | app/motion/differences.ts |

Review the desktop layout from 1200px, tablet from 810px and mobile below 810px. Enable reduced motion to check static headings and immediate biography expansion.

## Partners

PartnerPage.tsx owns the shared hero, tabs, introduction, benefits and testimonials. Setup.tsx renders the onboarding videos for Fleet and Franchise. Each route owns its page composition and content.json. Edit partners.css for layout at the 810 and 1200 px breakpoints. Join opens the local /join route.

| Motion label | Implementation |
| --- | --- |
| benefits-carousel, gallery-carousel | PartnerCarousel.tsx uses a spring with stiffness 200 and damping 40. Desktop benefits advance every 2500 ms. Mobile benefits and the photo gallery advance every 1500 ms. |
| rider-quotes, fleet-logos | app/motion/tickers.ts |
| heading-spring | app/motion/scrollEffects.ts |
| setup-video | app/motion/mountSiteMotion.ts manages viewport playback |
| impact-count | franchise/Counter.tsx |
| estimate-bar | franchise/Calculator.tsx and partners.css |

The calculator reads a snapshot of the published estimates in franchise/rates.json by space type, QIS count and city. Update these values when the business updates its assumptions.

For the optional browser checks, install Python Playwright and its Chromium browser, run npm run build and npm start -- -p 3201, then run python tests/partners.py from the project root.

## Vehicles

The catalog at /vehicles and one /vehicles/[slug] template read nine fixtures via getCatalog in app/vehicles/repository.ts. The five categories, default ordering, covers, gallery photos and nullable metrics are in fixtures.json. The E-Rickshaw record is illustrative and has no specifications. Adjacent links wrap in fixture order. The back link selects the displayed model's category.

To connect the API, map its response to CatalogData in model.ts through getCatalog. Supply unique URL-safe slugs, matching category IDs, image URLs and numeric metrics in km and km/h. A missing gallery falls back to the cover. A missing metric displays a dash. The routes currently prerender at build time and reject unknown slugs. If new models need to appear between deployments, adjust dynamicParams and caching in [slug]/page.tsx. Both routes set noindex during fixture review. Remove that setting once production data is approved.

| Motion label | Source and behavior |
| --- | --- |
| category-select | Catalog.tsx centers the selected pill on the horizontal rail and syncs the category query with history. |
| category-results | vehicles.css fades in filtered cards. |
| card-zoom | vehicles.css scales the image to 1.1 on hover. |
| photo-scroll | Gallery.tsx supports touch and horizontal trackpad scroll, arrow keys and CSS snap points. Circular links navigate between models. |

Run python tests/vehicles.py with the same browser setup as the Partners checks. CATALOG_URL can also point to a standalone file preview.

## Contact Us

/contactus prerenders the support channels and both office addresses. ContactPage.tsx owns these details and the lazy iframe pointing to the same external swap-point finder as the original page. The finder needs an internet connection. Its location control depends on browser permission. The external link opens the same finder in its own tab. Verify the WhatsApp destination with the support team before launch. The form and embed fit within the mobile panel.

ContactForm.tsx owns field errors, focus, duplicate submission prevention and delivery feedback. The enquiry-submit and enquiry-status labels correspond to the button and status animations in contact.css, which respects reduced motion. The shared shell owns navigation and back-to-top behavior.

Set CONTACT_ENQUIRY_URL in the server environment to the approved HTTPS intake endpoint and restart Next.js. POST /api/contact validates email, phone and optional message using enquiry.ts, then forwards those three strings as JSON. A successful upstream HTTP status is treated as acceptance. Without configuration it returns 503 and preserves the fields. There is no database or email delivery service bundled. Before launch, verify the intake contract, configure abuse controls at the hosting or intake layer and test delivery with a designated test inbox. The standalone preview only validates locally.

Run python tests/contact.py against npm start -- -p 3201 using the browser setup described above. Delivery responses are intercepted. FINDER_SNAPSHOT may point to a local HTML capture of the published finder for search and city control checks. CONTACT_PREVIEW may point to the file URL of the standalone preview.

## Retrofit

The /retrofit route prerenders the page from app/retrofit/content.json. Benefits use the shared spring carousel, with a 2.5-second desktop interval, 1.5-second mobile interval and desktop progress dots. The hero and three step videos loop in view, pause offscreen and use posters for reduced motion. The process timeline follows scroll progress. The rider quotes use the shared continuous ticker.

The Join Us link scrolls to the enquiry form. Switching between two and three wheels keeps the entered details. Configure RETROFIT_ENQUIRY_URL with the HTTPS intake endpoint to activate delivery from /api/retrofit. The preview validates locally. Run tests/retrofit.py with Python Playwright against a production server on port 3201 to check interactions with intercepted enquiry responses.

## Join Us

The /join route supports Individuals, Fleet and Franchise enquiries. Edit fields, OEM lists, options and validation in app/join/fields.ts. Each partner type keeps its own draft when switching tabs. Switching vehicle type clears the OEM selection. The partner-form animation and tab transitions respect reduced motion.

Set JOIN_ENQUIRY_URL to the approved HTTPS intake endpoint to enable delivery. POST /api/join sends a JSON object containing the selected partner type and its fields. Successful upstream responses confirm acceptance. Unavailable delivery preserves the draft. Run tests/join.py with Python Playwright against a local production server on port 3201. The test intercepts successful submissions.

## Career

The /career route uses the shared heading spring and responsive workplace artwork. Open positions lead to the company LinkedIn page. The careers enquiry requires a name and email, with optional phone and message fields. Configure CAREER_ENQUIRY_URL with the approved HTTPS intake endpoint for delivery. Run tests/career.py against a production server on port 3201 to check navigation, responsive layout, motion preferences and mocked delivery.
