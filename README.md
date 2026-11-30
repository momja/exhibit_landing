# Exhibit landing site

One static page for Exhibit: the paper-and-ink wall the app's own gallery is
drawn on, with a live demo hung in the middle of it.

```
index.html   the page
styles.css   the site's type, palette, frame, plates, and vignettes
demo.js      the demo brief picker and the mailing-list forms
fonts/       Exhibit's built Fraunces and Schibsted Grotesk, copied verbatim
privacy.html, og-image.png, nginx.conf, Dockerfile, fly.toml
```

Nothing is built. Edit the files and serve the directory.

```sh
python3 -m http.server 8000
```

## The demo mount

The hero reserves the demo's place and documents what will fill it. The demo
is a separate build, and it owns everything inside the mount:

| | |
|---|---|
| Element | `#demo-stage[data-demo-mount]` in `index.html` |
| Current contents | the placeholder: a mounting plate, an invitation, and the brief picker |
| Replaced by | the demo build, all children of `[data-demo-mount]` |
| Minimum height | set by `.demo__window`; the demo may grow it |
| Styles | the frame, chrome bar, and plate are the site's (`.demo__*`); the demo brings its own stylesheet and must not rely on `.ui`, which only draws the feature vignettes |

The demo needs no knowledge of this page to run. Two conventions let the page
and the demo meet without coupling:

1. **The brief.** The picker stores the visitor's choice at
   `localStorage["exhibit:demo-brief"]` and dispatches a bubbling
   `exhibit:demo-brief` event on `[data-demo-mount]` with
   `detail: { brief: string }`. The demo can read the key on load, or listen
   for the event, and open with that brief.
2. **Status.** The chrome chip reads `Demo · not mounted`. When the demo
   mounts, change it to `Demo · live` (it is static markup, not script).

Keep the frame proportions: the page reserves `min-height: clamp(430px, 52vh,
584px)` for the window and stacks the placeholder down to 320px wide. A demo
that needs more room can raise that number in `styles.css`.

## Palette and type

Taken from Exhibit itself, so the page reads as the product rather than as a
site about it:

| Token | Value | Source |
|---|---|---|
| paper | `#f1e9d6` | app ground (`--color-ground`) |
| panel | `#fbf7ec` | app panel (`--color-panel`) |
| ink | `#1f2a1c` | app ink (`--color-ink`) |
| dusk | `#14182e` | app dark ground |
| pigments | `#2f6fc4`, `#d9432b`, `#f2b63c` | `internal/color/brand.go` |

Fraunces for display, Schibsted Grotesk for text. The files in `fonts/` are the
app's own built files, copied verbatim from `internal/api/assets/fonts` (built
by Exhibit's `web/fonts/build.mjs`), licenses included:

| File | What it is |
|---|---|
| `schibsted-grotesk.woff2` | one variable woff2, wght 400–800 |
| `fraunces-600.woff2` | the brand's single static Fraunces instance: opsz 72, wght 600, SOFT 100, WONK 0 |
| `fraunces-600-italic.woff2` | the same instance, italic |

Fraunces here has no variation axes, exactly as in the app. Display text is
always 600 and hierarchy comes from size, tracking, and color; the page never
asks the face for another weight, and `font-synthesis: none` keeps the browser
from faking one. A different Fraunces weight or setting means widening
Exhibit's `web/fonts/build.mjs` first, then copying the new files here — do not
reach for the variable package, or the headlines stop being the brand's
drawing.

The marks in the header, masthead, and stage are the app's `logo.svg` and
`logo-hanging.svg`, with strokes on `currentColor` so they follow the page into
dusk. Dark mode is the app's dusk palette under `prefers-color-scheme`.

The paper's tooth is the app's grain, not a lookalike: `--grain-url` in
`styles.css` is copied verbatim from Exhibit's `web/gallery/tokens.css`, and
`body::before` paints it the way `.grain` in `web/gallery/components.css` paints
the default gallery widget — a positioned layer with `mix-blend-mode: overlay`
at the app's own opacities, `.55` on paper and `.4` on dusk. Content is lifted
above it (`main`, `.site-foot`), so text is never textured; forced colors drops
the layer. The demo window and the feature vignettes stay smooth on purpose:
grain belongs to the wall, not to the app shown on it. If the app changes its
tile or opacity, copy both again the way the fonts are copied.

Feature vignettes (`.ui`) carry the app's own light *and* dusk tokens, so they
stay recognizable in either scheme.

## The phone in the hero

On desktop the demo frame carries a phone at its bottom-right corner: Exhibit's
own mobile gallery, drawn at device scale (mark, Starred, three cards, the four
space tabs) so the hero shows both sizes at once.

It is the page's illustration, not the demo's. `[data-demo-mount]` is still the
only place the demo build goes; the phone is `aria-hidden`, `pointer-events:
none`, and hides at 1000px and below, where the page is already the mobile view. If the
demo ever needs the phone's screen, give it its own mount rather than teaching
the demo about `.demo-phone`. The device is CSS: bezel, island, status bar, and
an 8px-radius screen; no image, no icon font, four inline SVG tab glyphs.

## Writing

Copy is borrowed from the brushstroke landing where it still says the right
thing ("Curate your gallery. Own your software.", "Describe it, or paste it
in", "Control who sees your data", "Take it with you"). The feature plates
follow the release notes for v0.1.0 through v0.3.0; when a release changes
what a plate claims, update the plate in the same change.

Two running rules, inherited from the app's interface copy:

- Name things by what a person does, not by how it is built. "Stored state",
  "versions", "Glances", and "connected agents" are the product's own words.
- A control says what happens when it is used. "Receive updates" produces
  "Check your inbox for a confirmation link."

The four claims under the hero — Open source, Self-hostable, Bring your own
model key, Download any artifact — are promises, not adjectives. Keep each one
backed by a section below, and do not add one the product cannot keep: the
hosted app needs a server and an account, so "Works offline" and "No account"
belong to an exported artifact or a self-hosted instance, not to this row.

## Third-party client marks

The MCP row's marks — Anthropic, Cursor, OpenAI, Visual Studio Code, Zed — are
Simple Icons paths (CC0 1.0), inlined in the page's sprite and drawn in ink like
the rest of the page. Each mark is its owner's trademark, and the row names MCP
clients the service is built against rather than partners. Add a client when the
service docs or a tested connection backs it: the row already says any MCP
client connects to the same address, so a longer logo wall buys little and costs
accuracy.
