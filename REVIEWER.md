# Review guide: wire-protocols

## What this is
Public (Apache-2.0 code, CC BY 4.0 prose) static reference site with 28 protocol pages, a compare table and an index, published to GitHub Pages. A zero-dependency Node generator (`node >= 20`, ES modules, no lockfile, no `node_modules`) renders hand-written content modules and hand-authored SVG diagrams into `dist/`. There is no API, no backend, no auth and no user data.
The product is correctness and legibility of the content. The worst failures are a wrong technical figure, a deployment note that misstates what NETIX ships or leaks internal detail, a diagram whose steps or colours silently stop rendering, and a new protocol that builds but is missing from part of the site.

## Map
- `src/kit.mjs` `SITE` (tagline, `SITE_BASE`), `FAMILIES`, `PROTOCOLS` registry, `HOOK`, `CMP`, `esc`, `attr`, `layout` page shell
- `src/content/board.mjs`, `field.mjs`, `bas.mjs`, `auto.mjs`, `net-a.mjs`, `net-b.mjs` one spec per protocol: `expand`, `oneLine`, `facts`, `diagram` (`steps`, `svg`), `how`, `gotchas`, optional `netix`
- `src/pages/protocol.mjs`, `src/pages/home.mjs` (`LADDER`, search hay from `HOOK`), `src/pages/compare.mjs` (`CMP` table)
- `src/build.mjs` integrity checks then writes `dist/`, sitemap, robots; `src/check.mjs` post-build gate; `src/serve.mjs` local preview on 4173
- `static/styles.css` tokens, light and dark themes, diagram classes; `static/site.js` theme toggle and diagram stepper
- `.github/workflows/pages.yml` runs `npm run check` on PRs, deploys `dist/` from `main`
- Never review: `dist/` (gitignored build output), `static/fonts/`

## Invariants
- INV-1 A new protocol touches every list: its spec in a `src/content/*.mjs` family array, `PROTOCOLS`, `HOOK` and `CMP` in `src/kit.mjs`, a rung in `LADDER` in `src/pages/home.mjs`, and the spelled-out count in `SITE.tagline`, `src/pages/compare.mjs`, `README.md` and `package.json`. A new family module is imported into `SPECS` in both `src/build.mjs` and `src/check.mjs`. Why: `build.mjs` only checks specs against `PROTOCOLS`; a missing `HOOK` renders the text "undefined" on the index, a missing `LADDER` entry still passes because the sidebar links every page, and a stale count ships. Check: `rg -n "<Slug>" src/kit.mjs src/pages/home.mjs`; `rg -ni "twenty-|[0-9]+ (hardware|protocol)" README.md package.json src/kit.mjs src/pages/compare.mjs`.
- INV-2 Spec shape stays uniform: exactly 5 `facts` and 4 `gotchas` (enforced), 3 `how` blocks and 3 `netix.points` (CONTRIBUTING, not enforced; every current spec complies). Why: pages are designed to be compared side by side. Check: count array items in the changed spec.
- INV-3 Diagram steps are 1 to 9. The highest `data-layer`/`data-hl` number in the SVG equals `diagram.steps.length`. Why: both checks match a single digit (`(\d)`), so a 10th step is silently ignored, and `static/site.js` reveals layers by those numbers. Check: `rg -o 'data-(layer|hl)="[0-9]+"' <changed file>`.
- INV-4 A `netix` note appears only where NETIX carries the protocol natively or through a converter (PR #3 removed it from I3C, GPIB, CAN, LIN, FlexRay), and every named component and default in it matches the real public repos (netix-protocol-core crates, the republishers, simulators, gateway-drivers). Notes stay generic: no customer, site, tenant, internal hostname, address or private-repo detail. Why: this is a public site and the note is presented as product fact. Check: a changed `netix:` block names only repos that are public or already named on the site; claimed config keys and defaults exist in the named crate.
- INV-5 Content strings are trusted HTML fragments. `esc` only escapes stray `&` so authors can write entities (`&mdash;`, `&#183;`); it does not escape `<`. Use entities for `<`, `>` and typographic characters in prose, never raw markup, and use only entities in the `NAMED` list of `src/kit.mjs`, or add a new one there and in `src/check.mjs` together. Why: a raw `<` breaks the page; an entity missing from `esc`'s list is escaped and shows as literal text. Check: `rg -n "<[a-z]" <changed content file>` outside `svg:` strings.
- INV-6 SVG label colours: `.dlab`, `.dlab-s`, `.dlab-b` defaults stay scoped with `:not([fill])`. Why: a CSS `fill` beats an SVG `fill=` attribute, and the unscoped rule once discarded most authored label colours, including white-on-brand text. Check: edits near the `:not([fill])` comment in `static/styles.css`.
- INV-7 Dark theme is declared twice: the `@media (prefers-color-scheme: dark)` block for `:root:not([data-theme='light'])` and the `[data-theme='dark']` block. A token added or changed in one (including the `--dg-*` diagram ramp) is changed in the other. Why: toggle users got light line art on dark surfaces when only the media block had the ramp (commit 0e04bbb). Check: diff both blocks in `static/styles.css` together.
- INV-8 Pages work without JavaScript: every step caption is also rendered as a list, the stepper only enhances, and links stay relative via `up` so the site works under the Pages subpath. Absolute URLs come only from `SITE.base` (canonical, sitemap) or external links. Why: the site is served from a project subpath, and `check.mjs` resolves internal links against `dist/`. Check: new `href="/` in templates.

## Quality checks
- Q-1 Every technical figure is checkable (rate with its reach, standard with its section); disputed claims are labelled or left out, as CONTRIBUTING asks. A diagram never contradicts its own labels.
- Q-2 Diagram coordinates stay inside the 1000-unit `viewBox`; `check.mjs` estimates label widths from character counts, so a long label that only just passes should be checked in a browser.
- Q-3 No runtime or dev dependency is added to `package.json`; the zero-dependency build is a stated design goal in `README.md`.
- Q-4 New colours use the CSS tokens (`var(--cat-*)`, `var(--dg-*)`, `var(--brand-*)`), not hex literals, so both themes follow.
- Q-5 `CMP` rows keep five values in the column order of `COLS` in `src/pages/compare.mjs`.
- Q-6 README "Adding or editing a protocol" stays in step with the real list in INV-1 (it currently omits `HOOK` and `LADDER`).

## Cross-repo contracts
- The `netix` notes describe netix-protocol-core, bacnet-republisher, netix-republisher, the simulators and gateway-drivers. When those repos rename a driver, config key or default, the page text here goes stale; treat a claimed key or default as a contract to re-check.
- `PROTOCOLS[].url` values are public permalinks listed in the sitemap; renaming one breaks inbound links.

## Verify
Node 20 or newer, nothing to install.
- `npm run check` builds and runs every gate (CI runs the same)
- `npm run build` writes `dist/` only
- `npm run dev` builds and serves on port 4173 for a visual check of both themes and the stepper

## Do not flag
- Inline `style=` attributes and the inline theme bootstrap `<script>` in `layout`: static site, no CSP.
- `body.innerHTML = ''` in `static/site.js`: clearing only.
- Hand-written SVG inside content modules, long lines and entity-heavy strings: authored content.
- `esc` not escaping `<`: deliberate, see INV-5.
- Protocols without a `netix` key: deliberate since PR #3.
- `today` in the sitemap changing on every build.
