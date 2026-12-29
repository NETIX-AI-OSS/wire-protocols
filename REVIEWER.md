# Review guide: wire-protocols

## What this is
Public (Apache-2.0 code, CC BY 4.0 prose) static reference site with 33 protocol pages, a compare table, a NETIX Core compatibility guide and an index, published to GitHub Pages. A zero-dependency Node generator (`node >= 20`, ES modules, no lockfile, no `node_modules`) renders hand-written content modules and hand-authored SVG diagrams into `dist/`. There is no API, no backend, no auth and no user data.
The product is correctness and legibility of the content. The worst failures are a wrong technical figure, a deployment note that misstates what NETIX ships or leaks internal detail, a diagram whose steps or colours silently stop rendering, and a new protocol that builds but is missing from part of the site.

## Map
- `src/kit.mjs` `SITE` (tagline, `SITE_BASE`), `FAMILIES`, `PROTOCOLS` registry, `HOOK`, `CMP`, `esc`, `attr`, `layout` page shell
- `src/content/index.mjs` collects all modules in `src/content/`, one spec per protocol: `expand`, `oneLine`, `facts`, `diagram` (`steps`, `svg`), `how`, `gotchas`, optional `netix`
- `src/pages/protocol.mjs`, `src/pages/home.mjs` (`LADDER`, search hay from `HOOK`), `src/pages/compare.mjs` (`CMP` table), `src/pages/core.mjs` (deployment notes by path and role)
- `src/build.mjs` integrity checks then writes `dist/`, sitemap, robots; `src/check.mjs` post-build gate; `src/serve.mjs` local preview on 4173
- `static/styles.css` tokens, light and dark themes, diagram classes; `static/site.js` theme toggle and diagram stepper
- `.github/workflows/pages.yml` runs `npm run check` on PRs, deploys `dist/` from `main`
- Never review: `dist/` (gitignored build output), `static/fonts/`

## Invariants
- INV-1 A new protocol must reach `SPECS` in `src/content/index.mjs`, `PROTOCOLS`, `HOOK` and `CMP` in `src/kit.mjs`, and `LADDER` in `src/pages/home.mjs`. Check the list and count in `README.md` and `package.json`. Site counts come from the registry. Run `npm run check` to verify the directory, stack, compatibility guide and sitemap.
- INV-2 Specs have exactly 5 `facts`, 4 `gotchas` and 3 `how` blocks. Each optional `netix` note has a valid `path`, a `role`, a `lead` and 3 `points`. The build checks these fields so the pages stay comparable.
- INV-3 Diagram steps are 1 to 9. The highest `data-layer`/`data-hl` number in the SVG equals `diagram.steps.length`. Why: both checks match a single digit (`(\d)`), so a 10th step is silently ignored, and `static/site.js` reveals layers by those numbers. Check: `rg -o 'data-(layer|hl)="[0-9]+"' <changed file>`.
- INV-4 A `netix` note appears only for a verified NETIX Core integration (PR #3 removed it from I3C, GPIB, CAN, LIN, FlexRay), and the role distinguishes native drivers from hardware access, external conversion and networking. Notes stay generic: no customer, site, tenant, internal hostname, address or private-repo detail. Why: this is a public site and the note is presented as product fact. Check: a changed `netix:` block names only repos that are public or already named on the site; claimed config keys and defaults exist in the named crate.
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
- Q-6 README "Adding or editing a protocol" stays in step with the real list in INV-1.

## Cross-repo contracts
- Recheck driver and server roles against NETIX Core. Keep the MQTT gateway topic, payload and filters consistent with platform commissioning. Verify the optional HTTPS Fleet link separately. Public simulator and republisher features alone do not establish node support.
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
