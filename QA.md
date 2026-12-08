# Verification record

Completed 8 December 2026.

## Checks completed

- Production build: seven content pages plus a custom 404 page.
- 15 automated tests passed with Node's built-in test runner.
- All four annualized capacity/economic calculations reproduce the supplied values.
- Approval gate blocks writes before specialist approval.
- Normal completion records one simulated write.
- Timeout recovery reconciles the existing simulated write without duplication.
- Stable/regressed release candidates pass/fail the intended individual checks.
- Retrieval demonstration promotes the source matching the question.
- Outreach queue respects capacity and clamps out-of-range values.
- Duplicate clinical evidence retains the original event time.
- Every local link/asset target resolves to a packaged file.
- Every page has a unique title, one main heading, a labelled main region, and viewport metadata.
- Eight HTML pages checked for duplicate IDs, missing label/control targets, and broken fragment anchors.
- JavaScript syntax checked for templates, application logic, renderer, local server, and browser-test script.
- CSS delimiter structure checked. Responsive breakpoint rules exist for narrow phones, tablets, laptops, and wide screens.
- Downloadable résumé is a two-page PDF. Both pages were rendered and visually reviewed; required text was extracted and checked.
- Email and LinkedIn links match the supplied values. An empty GitHub URL is hidden.
- No article cards or publication URLs are invented.

## Verification limits

The supported browser preview/control tool was unavailable in this environment. No browser server or alternative browser-control path was used. Therefore the following are **implemented but not browser-verified**:

| Area | Remaining verification |
| --- | --- |
| Responsive layout | Actual rendering and absence of horizontal overflow at 320, 375, 390, 768, 1024, and 1440 pixels |
| Browser compatibility | Chromium, Firefox, and WebKit |
| Interactions | DOM behavior, keyboard navigation, copy action, and local-storage preferences |
| WebGL | Shader compilation, performance, context-loss fallback, and visual appearance on real devices |
| Accessibility | Screen-reader review and automated contrast/accessibility audit |
| Hosting | Cloudflare upload, deployed route behavior, and custom domain configuration |

`tests/browser.mjs` is included for browser verification after installing Playwright, as described in the README. Its presence does not mean it was executed. Passing model and source checks does not establish rendering quality on all devices.

## Content boundaries

Project narratives and reported outcomes are based on the owner's supplied brief. Client names are withheld. Interactive examples are synthetic and labelled. Annualized staff-capacity estimates, vendor expenditure reductions, and program/workstream budgets retain their separate meanings. The résumé uses relative career periods because calendar dates were not supplied.

The contact section uses direct email and LinkedIn links. There is no backend form, tracking script, LLM endpoint, or external-system write. GitHub and published article previews can be added in `src/content.mjs` later.
