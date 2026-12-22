---
name: verify-site
description: Check a change to the Selegrid website - types, lint, tests, build, server-rendered HTML, SEO tags, and the page in a browser in light and dark at phone and desktop width. Use after changing a page, component, route or server function, or when asked to verify the site.
---

# Verify the site

1. `pnpm format`, then `pnpm lint`, `pnpm lint:solid`, `pnpm test` and `pnpm build`.
2. Start the production server on port 7812 (`pnpm start:prod`; stop `pnpm dev` first) and check with `curl.exe -s -i`:
   - The changed page: `200`, its text and exactly one `<title>`, description and `<h1>` in the HTML itself.
   - `/nope`: `404`. `/Some-Page/`: `301` to the lowercase path.
   - `/sitemap.xml` lists every public page; `/robots.txt` points at it; `/api/health` answers `ok`.
3. Look at the page in the browser (`pnpm dev`): 375 px and desktop width, light and dark. No sideways scrolling, no hydration or `[CODE]` messages in the console.
4. Compare every new claim with `.agents/docs/product.md`.
5. Stop the server you started. Report what ran and what didn't.
