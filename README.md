# Augustya — interactive portfolio

A responsive personal website with five interactive case studies, a WebGL hero, an HTML résumé, a downloadable PDF résumé, a writing section, and contact links.

## Run locally

Install Node.js 20 or later, open a terminal in this folder, then run:

```sh
npm run dev
```

Open `http://localhost:4173`. Source changes rebuild automatically; refresh the browser to see them. No `npm install` is required for development, building, or the core tests. Use an HTTP server rather than opening HTML files directly.

```sh
npm run build      # Generate deployment files in dist/
npm test           # Model behavior, calculations, attribution, and link checks
npm run preview    # Serve the production build locally
```

The ZIP includes both editable source and a ready-built `dist/` directory. The deployed site has no framework runtime, build-time external fetches, tracking scripts, API keys, or backend service requirements. Its original WebGL illustration is loaded only on the homepage. A CSS illustration remains visible when WebGL is unavailable.

## Update your information

Edit `src/content.mjs` and run `npm run build`.

- `profile.email` and `profile.linkedin`: already populated with your supplied links.
- `profile.github`: currently empty; set your URL to display the GitHub link automatically.
- `profile.siteUrl`: set your final HTTPS domain to generate canonical metadata, an absolute social image URL, and `sitemap.xml`.
- `profile.experience`: manually maintained. No start dates were supplied, so the site does not invent dates or automatically advance your experience.
- `projects`: all five case studies, including ownership, outcomes, evaluation limitations, and scope.
- `skills`: the interactive skill groups.
- `posts`: published article cards. It is empty until you provide real article URLs.

Example article entry:

```js
export const posts = [
  {
    title: 'Your published article title',
    description: 'A short, accurate preview of the article.',
    url: 'https://your-publication.example/your-article',
    date: '2026-12-08',
    readingMinutes: 7,
    image: '/assets/your-article-cover.webp', // Optional
  },
];
```

Article cards render from this data. There is no browser-side scraping or automatic feed subscription. Add a local image under `public/assets/` when available; omit `image` for a text card. Replace the illustrative example URL with the actual published article.

## Résumé

The site includes `/resume/` with print styles and `public/assets/augustya-resume.pdf`. Both were drafted from the supplied profile. Employer/client names, institution names, and calendar dates were not invented.

The HTML résumé updates with a normal build. Regenerate the PDF after changing résumé-related profile content:

```sh
python3 -m pip install reportlab
npm run resume
npm run build
```

On Windows, set `PYTHON=python` in your shell if the executable is named `python`. You can also replace `public/assets/augustya-resume.pdf` with your own finalized PDF and rebuild. PDF generation is an optional offline authoring step; it is not required to build or run the bundled site.

## Deploy on Cloudflare

### Option A: Cloudflare Pages — manual upload

1. Run `npm run build` or use the included `dist/`.
2. In Cloudflare's Workers & Pages dashboard, create a Pages project using Direct Upload.
3. Upload the **contents of `dist/`**, with `index.html` at the upload root. Do not upload this entire source ZIP as a website.
4. Add your custom domain in Cloudflare, update `profile.siteUrl`, rebuild, and upload the refreshed output.

For a Git-connected Pages project, use `npm run build` as the build command, `dist` as the output directory, and Node.js 20 or later. There are no package dependencies. Every case study has its own physical HTML page, so direct links and refreshes work without SPA rewrites. The top-level `404.html` gives unknown URLs a not-found page.

### Option B: Cloudflare Workers static assets

The project includes `wrangler.jsonc`:

```sh
npm run build
npx wrangler login
npx wrangler deploy
```

`npx` downloads Cloudflare's CLI if necessary. Change the Worker name in `wrangler.jsonc` if needed. This serves the built static assets. No Worker application code or database is required. Cloudflare account permissions, a domain, and provider pricing are separate from this source package.

Official references:

- https://developers.cloudflare.com/pages/get-started/direct-upload/
- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/pages/configuration/build-configuration/

This package has not been deployed to a Cloudflare account. No account credentials or deployment secrets are included.

## Interaction design

- **Homepage:** pointer-responsive metallic WebGL sculpture, connect/disperse control, project filtering, skill exploration, responsive navigation, copy-email action, and persistent motion toggle.
- **Clinical evidence:** explore three synthetic records, preserving event time, document time, provenance, and duplicate relationships.
- **Scientific retrieval:** compare two deterministic rankings and inspect synthetic source excerpts.
- **Patient support:** adjust capacity and inspect a synthetic risk-ranked queue. Risk is not represented as intervention benefit.
- **Medical information:** step through a state machine, require explicit review approval, inject a timeout, and reconcile a write without duplication.
- **Evaluation platform:** compare synthetic release candidates and inspect individual quality gates.
- **Economics:** adjust time saved to explore each supplied capacity calculation. Scenario values are labelled separately from reported outcomes.

The demos run entirely in the browser. They do not call an LLM, contain patient records, send messages, or update an external system. Professional project narratives and reported metrics are kept separate from illustrative demo data. Budget figures describe program/workstream scope. Capacity value, direct expenditure reductions, and annualized estimates retain their original distinctions.

## Responsive and accessibility support

Layouts include phone, tablet, laptop, and wide-screen breakpoints. The implementation includes semantic HTML, a skip link, labelled controls, keyboard navigation, visible focus indicators, mobile-menu Escape behavior, reduced-motion support, static fallbacks, and print styles.

WebGL rendering caps resolution and frame rate, pauses when off-screen or backgrounded, and supports a manual motion toggle. Decorative artwork does not block content. No animation is required to access a case study or résumé.

Read `QA.md` for completed checks and remaining device verification. Optional browser tests:

```sh
npm install --no-save playwright
npx playwright install chromium firefox webkit
npm run test:browser
```

Those tests cover widths of 320, 375, 390, 768, 1024, and 1440 pixels plus the interactive flows. Do not include `node_modules/` when uploading the site. Browser tests require local browser packages and are separate from the dependency-free core tests.

## Files

| File | Purpose |
| --- | --- |
| `src/content.mjs` | Profile, projects, skills, and future articles |
| `src/templates.mjs` | Semantic page templates |
| `public/assets/styles.css` | Responsive layout and visual design |
| `public/assets/app.js` | Controls and progressive enhancement |
| `public/assets/orb.js` | Original WebGL illustration |
| `public/assets/models.js` | Deterministic demo and calculator logic |
| `public/assets/` | Supplied photo, favicon, and résumé PDF |
| `scripts/` | Build, local server, and PDF regeneration |
| `tests/` | Core tests and optional browser checks |
| `dist/` | Ready-to-deploy website |
| `wrangler.jsonc` | Cloudflare Workers static-assets configuration |

The UI and illustration were implemented specifically for this portfolio, inspired by the selected design direction. No paid template, third-party logo, stock photo, or copied portfolio source is required. The portrait and professional content were supplied by Augustya.
