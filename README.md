# Wire Protocols

An open reference to 33 protocols that carry data from a sensor on a
plant floor to a number on a screen — each one with the diagram that actually
explains it, written for engineers who have to make them talk to each other.

**→ [netix-ai-oss.github.io/wire-protocols](https://netix-ai-oss.github.io/wire-protocols)**

Published by [NETIX-AI-OSS](https://github.com/NETIX-AI-OSS).

## What is covered

| Layer | Protocols |
| --- | --- |
| On-board buses | UART · SPI · I²C · I3C · 1-Wire |
| Serial & fieldbus | RS-232 · RS-485 · Modbus · Profibus · GPIB · USB |
| Building & industrial | M-Bus · LON · KNX · BACnet MS/TP · BACnet/IP · BACnet/SC · OPC UA · oBIX · Haystack · OpenADR 2.0b |
| In-vehicle | CAN · LIN · FlexRay |
| Internet | IP · TCP · UDP · DNS · SNMP · HTTP · HTTPS · MQTT · WebSocket |

Each protocol gets a page with a spec strip, a step-through diagram, how it
works and common mistakes.

## NETIX Core compatibility

The [compatibility guide](https://netix-ai-oss.github.io/wire-protocols/netix-core/)
lists the role Core can play for each documented integration. Filter by native
driver, hardware interface, external conversion or network service. Follow a
protocol link to its deployment notes. A host interface may need an app or
adapter. Check the release, licence and hardware for each installation.

A station can operate locally. The guide follows one meter reading through
optional MQTT gateway commissioning and explains the separate HTTPS Fleet link.
The MQTT diagram and guide share an example topic and meter reading. The
guide identifies features added on the edge channel after Core 0.2.1.

### Protocol references

- [BACnet Secure Connect, ASHRAE 135 Addendum bj](https://www.ashrae.org/File%20Library/Technical%20Resources/Standards%20and%20Guidelines/Standards%20Addenda/135_2016_bj_20191118.pdf)
- [OASIS oBIX 1.1](https://docs.oasis-open.org/obix/obix/v1.1/obix-v1.1.html) and [Project Haystack HTTP operations](https://project-haystack.org/doc/docHaystack/Ops)
- [OpenADR demand response programme guide](https://www.openadr.org/assets/openadr_drprogramguide_v1.0.pdf#page=72)
- SNMP [operations](https://www.rfc-editor.org/rfc/rfc3416#section-4.2), [UDP transport](https://www.rfc-editor.org/rfc/rfc3417#section-3) and [interface table](https://www.rfc-editor.org/rfc/rfc2863#section-6)
- [MQTT 3.1.1](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html), [OPC UA endpoint discovery](https://reference.opcfoundation.org/specs/OPC-10000-4/5.5.4.1) and [Modbus function 43/14](https://www.modbus.org/docs/Modbus_Application_Protocol_V1_1b3.pdf#page=43)

## Running it

No dependencies. Node 20 or newer.

```bash
npm run build     # writes dist/
npm run dev       # builds, then serves dist/ on http://localhost:4173
npm run check     # builds, then verifies geometry, links, markup and step layers
```

`dist/` is a plain static directory. Any host will serve it; GitHub Pages is
wired up in `.github/workflows/pages.yml` and deploys on every push to `main`.

## How it is built

A static generator (`src/build.mjs`) with no runtime dependencies, so there is
no lockfile to churn and no supply chain to audit.

```
src/
  build.mjs        orchestrates: validates content, writes dist/
  check.mjs        post-build verification, also the CI gate
  kit.mjs          protocol registry, page shell, escaping
  serve.mjs        local preview server
  content/*.mjs    protocol specs collected in content/index.mjs
  pages/*.mjs      home, comparison, compatibility and protocol templates
static/            copied verbatim into dist/ — CSS, JS, fonts, the mark
```

### Adding or editing a protocol

1. Edit the spec in the relevant `src/content/*.mjs`. A spec is a plain object:
   `expand`, `oneLine`, five `facts`, a `diagram` (title, sub, `steps`, `svg`),
   three `how` blocks, four `gotchas` and optionally a `netix` note.
2. For a verified integration, set `netix.path` to `driver`, `hardware`,
   `converter` or `network`. Add a short `role`, a `lead` describing the
   connection and three practical `points`. The guide uses the same note as
   the protocol page. Omit `netix` for reference-only entries.
3. Register new modules in `src/content/index.mjs`. Add each protocol to
   `PROTOCOLS`, `HOOK` and `CMP` in `src/kit.mjs` and `LADDER` in
   `src/pages/home.mjs`. Update this list and the count in `package.json`.
4. Run `npm run check`. It fails the build on a clipped diagram, a label running
   past the viewBox, a step layer with no caption, a broken internal link, or a
   page missing a title, description or `<h1>`.

### How the diagrams work

Each diagram is hand-authored SVG on a 1000-unit viewBox. Step layers are marked
`data-layer="N"` (cumulative reveal — lit once the reader reaches step N) or
`data-hl="N"` (spotlight — dimmed once superseded). Opacity is driven entirely by
CSS from a `data-step` attribute, so **with JavaScript disabled every layer is
painted and every step is listed as prose**. The stepper is an enhancement, never
a requirement.

Diagram colours split deliberately: structural colours (surfaces, panels, rules,
on-tint text) follow the theme; series colours come from a small ramp that lifts
in dark mode so line art stays legible. Categorical chart colours elsewhere in
the NETIX design language are held constant across themes; line art is not
chart data, and legibility wins.

## Design system

The colour, type and spacing values express the NETIX design language — brand
`#196796`, Archivo, the Okabe–Ito colour-blind-safe categorical ramp, the same
radii, spacing and elevation ladder used by the NETIX product frontends.

They are **re-authored here as plain CSS custom properties**. This repository
takes no dependency on, and contains no code from, the `netix-frontend` package
(which is AGPL-3.0-only). That keeps this site permissively licensed and
buildable by anyone with Node and nothing else.

## Licensing

- **Code** — Apache-2.0. See [`LICENSE`](LICENSE).
- **Prose and diagrams** — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  Reuse them with attribution to NETIX-AI-OSS.
- **Archivo** — SIL Open Font License 1.1, see [`static/fonts/OFL.txt`](static/fonts/OFL.txt).
- **The NETIX.AI wordmark** is a trademark and is *not* covered by the code
  licence. See [`NOTICE`](NOTICE).

## Contributing

Corrections are the most valuable contribution here — a wrong number in a
reference is worse than a missing one. See [CONTRIBUTING.md](CONTRIBUTING.md).
