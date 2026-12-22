# Selegrid website: project rules for AI agents

The public website of **Selegrid**, a fast native spreadsheet for Windows 11 (`D:\projects\selegrid`, public at https://github.com/ultrafastwork/selegrid). Server-rendered pages, no sign-in, no database, no secrets.

- What the product is, and which claims are true: [`.agents/docs/product.md`](.agents/docs/product.md). **Read it before writing any page text.**
- Deployment and Git: [`.agents/docs/deployments/Deployment-&-Git-Workflow.md`](.agents/docs/deployments/Deployment-&-Git-Workflow.md). The owner deploys.
- `D:\projects\selegrid` is read-only from here. Never edit it.

## Stack

SolidJS 2 with SSR through `@solidjs/vite-plugin` start mode (not SolidStart, Vinxi or Nitro), `@solidjs/router` 2 + `filesystem-routing`, `@solidjs/meta` 2, Tailwind CSS v4, TypeScript (strict), Valibot, Vitest. Node.js 26 through fnm, pnpm, PowerShell 7.

Port **7812** everywhere: dev, preview and production (`strictPort`). Free the port rather than changing it.

## Commands

| Command | What |
| --- | --- |
| `pnpm dev` | http://localhost:7812 |
| `pnpm lint` / `pnpm lint:solid` / `pnpm test` | Types, Solid rules, unit tests: after every change |
| `pnpm format` | Prettier, before finishing |
| `pnpm build` then `pnpm start:prod` | The production server |
| `pnpm check` | Everything CI runs |

Always `pnpm`; `pnpm exec` / `pnpm dlx` instead of `npx`. Pin exact dependency versions. Prefer a platform API or a small local module to a new package.

## Where code runs

Pages render on the server into one finished document (`renderMode: "async"`), then hydrate. Choose the first row that fits:

| Need | Use |
| --- | --- |
| Text, links, lists that change only with a release of the site | A plain module in `src/content/`, imported by the page. **No server function**: it would only add a request |
| Data only the server can fetch or should cache (GitHub's latest release) | A plain async function in `src/server/` (starts with `import "server-only"`), exposed by a `query()` + `"use server"` function in `src/functions/` |
| A file or feed with its own URL (sitemap, robots, health) | A route file exporting `GET` |
| Headers, redirects | `src/middleware.ts` |
| Something the visitor operates (slider, menu) | A small client component. Prefer HTML and CSS (`<details>`, `:has()`, links) first |

- Every `"use server"` function is a **public endpoint**: validate its arguments and return only what the page shows. Put it in `src/functions/`; `src/server-functions-setup.ts` loads that folder at startup.
- A page reads server data with `createMemo(() => getX())` and starts the same read in `route.preload`.
- `src/shared/` reaches the browser. Keep validation libraries and fetching out of it.
- Never read `window` or `document` while rendering; use `onSettled`. Dates and numbers need a fixed locale and time zone, or server and browser disagree.
- Pages must be complete and usable without JavaScript.

## SEO

- Each page renders one `PageMeta` (title, description, canonical, Open Graph) and, where it fits, one `JsonLd`. `src/Document.tsx` holds only the shell; don't repeat those tags there.
- A new public page also goes into `SITEMAP_PATHS` (`src/shared/seo.ts`).
- One URL per page: lowercase, no trailing slash (middleware answers 301). Unknown pages answer 404, errors 500, both `noindex`.
- One `<h1>`, headings in order, `alt` on pictures, `width` and `height` on images, real `<a href>` links.
- `VITE_SITE_URL` is baked in at build time. Without it there are no canonical URLs.

## Content

- **Never invent** numbers, quotes, users, customers or features. Every claim is in `product.md` with its source; add it there first.
- Say "source-available", never "open source": the license is PolyForm Strict, noncommercial.
- State limits plainly (early development, unsigned installer, what isn't kept on saving).
- Text and links used twice live in `src/content/site.ts`. The version, size and download link come from `getLatestRelease()`, never typed in.
- English, plain sentences, sentence case.

## Design

- The approved design is "A. The sheet": spreadsheet gridlines, real screenshots of the app, flat sections. Extend it; don't restyle it.
- Screenshots come in pairs, light and dark, in `src/assets/`, shown with `Screenshot.tsx`. How to retake them: `.agents/docs/screenshots.md`.
- **Never use the `dark:` modifier.** Light and dark are decided only by the tokens in `src/app.css`: `--name: light-dark(<light>, <dark>)`, mapped in `@theme inline` and used by name (`bg-page`, `text-muted`, `bg-brand`…). `color-scheme: light dark` makes the visitor's system choose. If something looks wrong in dark, change or add a token.
- No raw hex or Tailwind palette colors (`bg-white`, `text-gray-500`) in components. `src/theme.test.ts` checks this and the rule above.
- Tailwind utilities; no inline `style` unless a value is computed.
- Works at 360 px wide, text contrast 4.5:1, touch targets 44 px, visible focus, `prefers-reduced-motion` respected.
- The Content-Security-Policy allows this site only: self-host fonts and pictures, no third-party scripts, fonts or embeds.

## Code

- Tabs (Prettier). `PascalCase.tsx` components, `kebab-case.ts` modules. `~/` is `src/`. `App.tsx` and `Document.tsx` are case-sensitive on Linux.
- Pure logic goes in `src/shared/` or `src/server/` with a `*.test.ts` beside it.
- When docs and installed types disagree, the installed package wins.

## Git

- Commit or push only when the owner asks. `type: brief subject` (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`); a version bump is its own commit, `vbump: X.Y.Z`.
- Commits never mention AI agents or add them as co-authors.
- Commit `file-routes.d.ts` and `solid-env.d.ts` (generated; `tsc` needs them). Never commit `.env`.

## Agent files

- This file is the only source of rules; `CLAUDE.md` just imports it. The Solid primer below is generated: edit above it, not in it.
- `.agents/docs/` holds reference docs and `.agents/skills/<name>/SKILL.md` the project's skills. Claude Code finds skills only in `.claude/skills/`, so each project skill has a pointer file there with the same `name` and `description`. Keep the two in sync.
- `solid-2.0`, `solid-2.0-cheatsheet`, `reactivity-diagnostics`, `server-components` and `agent-loops` are links pnpm makes to skills inside packages (git-ignored).

## Structure

```
src/
  content/      Text, links and facts (plain modules)
  functions/    "use server" queries: public endpoints
  server/       Server-only code
  shared/       Plain functions and types, may reach the browser
  components/   UI; seo/ holds PageMeta and JsonLd
  routes/       Pages, sitemap.xml, robots.txt, api/health
  App.tsx, Document.tsx, middleware.ts, router.ts, app.css
scripts/deploy/ Run on the server by the deploy workflow
```

---

<!-- BEGIN solid-2.0-primer -->
<!-- Generated by scripts/sync-agent-files.mjs from agents/solid-2.0-primer.md. Edit the primer and re-run; edits inside this block are overwritten. -->

<!-- Source of truth: packages/solid/skills/solid-2.0/SKILL.md in solidjs/solid (branch next). Copied here, minus its frontmatter, so templates carry it without a network; keep the two in step. -->

# Solid 2.0 for agents

Solid is not React, and 2.0 is not 1.x. Pattern-matching from either is the
dominant bug source. Every name below is a `solid-js` export unless noted;
DOM APIs (`render`, `hydrate`, `Portal`, `dynamic`) are in `@solidjs/web`.

## Three rules

1. **Props are read, not destructured; pass values, not accessors.**
   - Wrong: `function C({ name }) {}` and `<C value={count} />`
   - Right: `function C(props) { return <p>{props.name}</p>; }` and `<C value={count()} />`
2. **`createEffect` takes two functions: compute (tracks), then apply (side effects).**
   - Wrong: `createEffect(() => { el.title = count(); });`
   - Right: `createEffect(() => count(), v => { el.title = v; });`
3. **Stores are written through the draft.**
   - Wrong: `setStore("user", "name", "B")` or `setStore(produce(s => ...))`
   - Right: `setStore(s => { s.user.name = "B"; });`

## 1.x → 2.0 corrections

Nothing in the left column exists in 2.0.

| Wrong (1.x)                                    | Right (2.0)                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| `import { createStore } from "solid-js/store"` | `import { createStore } from "solid-js"`                          |
| `import { render } from "solid-js/web"`        | `import { render } from "@solidjs/web"`                           |
| `"jsxImportSource": "solid-js"`                | `"jsxImportSource": "@solidjs/web"`                               |
| `createEffect(fn)` (one argument)              | `createEffect(compute, apply)`                                    |
| `onMount(fn)`                                  | `onSettled(() => { setup(); return cleanup; })`                   |
| `createEffect(on(dep, fn))`                    | `createEffect(() => dep(), v => fn(v))`                           |
| `const [d] = createResource(id, fetchX)`       | `const d = createMemo(() => fetchX(id()))` under `<Loading>`      |
| `d.loading` / `d.error`                        | `<Loading>` or `isPending(() => d())` / `<Errored>`               |
| `refetch()`                                    | `refresh(d)` (`affects(d); refresh(d)` to read as pending)        |
| `<Suspense>` / `<SuspenseList>`                | `<Loading>` / `<Reveal>`                                          |
| `<ErrorBoundary>`                              | `<Errored fallback={(err, reset) => ...}>` (heals automatically)  |
| `<Index each={xs}>`                            | `<For each={xs} keyed={false}>`                                   |
| `batch(fn)`                                    | not needed: updates batch per microtask; `flush()` applies now    |
| `startTransition` / `useTransition`            | built-in transitions: `action(...)`, `isPending`, optimistic APIs |
| `createComputed`                               | `createMemo`, split `createEffect`, or `createSignal(fn)`         |
| `mergeProps` / `splitProps` / `unwrap`         | `merge` / `omit` / `snapshot`                                     |
| `produce`, `createMutable`, `modifyMutable`    | draft setters are the default in `createStore`                    |
| `createSelector`                               | `createProjection` (or `createStore(fn)`)                         |
| `<Ctx.Provider value={v}>`                     | `<Ctx value={v}>`                                                 |
| `classList={{ a: x() }}`                       | `class={{ a: x() }}` or `class={["base", { a: x() }]}`            |
| `use:dir={x}` / `attr:` / `on:` / `tabIndex`   | `ref={dir(x)}` / plain attributes / `onClick` / `tabindex`        |
| `onError` / `catchError`                       | `<Errored>` or `createEffect(c, { effect, error })`               |
| `from(source)` / `observable`                  | return an AsyncIterable from a computation                        |

Also:

- Reads lag writes: `setX(1); x()` still returns the old value until the
  microtask or `flush()`. In tests, `flush()` before asserting.
- No writes inside a memo, effect compute, or component body (dev throws).
  Write from event handlers, `onSettled`, or actions.
- No reactive reads at the top of a component body; read in JSX, a memo, an
  effect's compute, or hand a hook an accessor (`useThing(() => props.id)`;
  JSX props still take values). Flow callbacks (`<For>`, `<Show>`,
  `<Match>`) are owners, not tracking scopes: read their accessor arguments
  in JSX, not at the top.
- Never use `untrack` to silence `STRICT_READ_UNTRACKED`: the value still
  goes stale, and the warning was the only sign. Move the read instead (see
  that code's section in the diagnostics skill). Hooks and adapters take
  accessors and read them inside their own memos and effects.
- `<For>`: default gives a raw item and an index accessor; `keyed={false}`
  gives an item accessor and a plain number. `<Repeat>`: `i` is a number.
- `onClick={cond() ? a : b}` binds once; decide inside a stable handler.

## Primitives to reach for

| Primitive                                                          | Use                                                                                     |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `createSignal(0)` / `createSignal(() => fetchUser(id()))`          | plain signal / writable derived value, sync or async; read by calling it                |
| `createMemo(() => fetchX(id()))`                                   | read-only derived value; a Promise result is pending until it lands                     |
| `createProjection(async () => api.list(), [], { key: "id" })`      | read-only derived store with keyed reconciliation                                       |
| `createOptimisticStore(() => api.list(), [])`                      | store whose optimistic writes revert when the transition settles                        |
| `action(function* (x) { write(); yield api.put(x); refresh(d); })` | mutation with transition coordination; optimistic writes go inside                      |
| `until(() => confirmed(), { timeout })`                            | Promise that resolves when a predicate turns truthy; `yield` it in an action            |
| `isPending(() => d())`                                             | true while a change to `d` is in flight (input changed or `affects()` declared)         |
| `latest(d)`                                                        | peek at the in-flight value during a transition                                         |
| `refresh(d)`                                                       | re-ask the source after a server write; quiet unless preceded by `affects(d)`           |
| `<Loading on={id()}>` `<Errored>` `<Reveal>` `<Repeat>` `<For>`    | async boundary (`on` re-arms it), error boundary, sibling order, range list, keyed list |

## Pointers

- Full reference: `node_modules/solid-js/CHEATSHEET.md`; the same text is
  the `solid-2.0-cheatsheet` skill in `node_modules/solid-js/skills/`.
- Diagnostics: dev builds print `[CODE] message` plus an `in <App> › …`
  owner line. The first report of each code ends with a footer naming
  `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md`, one section
  per code (`STRICT_READ_UNTRACKED`, `REACTIVE_WRITE_IN_OWNED_SCOPE`,
  `LOADING_ON_OUTSIDE_HOLD`, …). Fix the cause; never suppress a code.
- Evidence loops: `node_modules/@solidjs/diagnostics/skills/agent-loops/SKILL.md`
  (`captureArtifact`). With `@solidjs/vite-plugin`'s `diagnostics` option the
  dev server answers `POST /__solid/diagnostics` (`begin`, `active`, `whyDidRun`,
  `costs`, `end`).
- Lint: `eslint-plugin-solid`, config `v2`
  (`import solid from "eslint-plugin-solid/configs/v2"`) or `v2-strict`.
- Docs: https://v2.solidjs.com (Solid 2.0 docs; `/llms.txt` and
  `/llms-full.txt` for agents). Migration guide: `documentation/solid-2.0/MIGRATION.md`
  in the repository.

<!-- END solid-2.0-primer -->
