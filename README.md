# Exhibit landing site

One static page for Exhibit: the paper-and-ink wall the app's own gallery is
drawn on, with a live demo hung in the middle of it.

```
index.html   the page
styles.css   the site's type, palette, frame, plates, and vignettes
demo.js      the mailing-list forms and the painting's scroll drift
demo/        the published static demo, generated from the Exhibit repo
fonts/       Exhibit's built Fraunces and Schibsted Grotesk, copied verbatim
privacy.html, og-image.png, nginx.conf, Dockerfile, fly.toml
```

Nothing is built. Edit the files and serve the directory.

```sh
python3 -m http.server 8000
```

## The demo

The hero frames a real, signed-out Exhibit gallery. The demo is built from the
Exhibit repository and published as static files under `demo/`; this page only
embeds it and never scripts it.

It is generated, not hand-written. From the Exhibit checkout:

```sh
make build
bin/server build --manifest examples/static-demo/manifest.json --output <staging>/demo
```

Then replace the contents of `demo/` with `<staging>/demo` and publish in the
same deployment. The manifest (`examples/static-demo/manifest.json`) sets
`basePath: "/demo/"`, the title, and the three fixtures; every link inside the
bundle is absolute, so publishing under another path means editing the manifest
and rebuilding.

What the host has to keep:

- `demo/` and `demo/artifacts/<id>/` are directories with their own
  `index.html`. Serve directory indexes and keep the trailing slash; nginx gets
  `location = /demo { return 301 /demo/; }` for the bare path.
- Same origin is the simple case: nothing needs `frame-ancestors` or
  `X-Frame-Options`, and the bundle is a plain static directory, so it stays
  separate from the signed-in Exhibit origin without a second hostname.
- Rollback is serving the previous bundle. Keep the last one.

The page embeds it as `iframe.demo__embed` (`src="/demo/"`, title
"Interactive Exhibit gallery"). `.demo` caps at 1040px and centers, and
`.demo__window` holds a 16:10 window, so the demo reads as a desktop browser at
any page width instead of growing a letterbox as the viewport widens. Under
640px the window keeps a fixed height instead: there the gallery is the phone
layout, and a 16:10 window would show it as a slit. The footer's Demo link is the
standalone entry to the same path. If the bundle is missing the frame shows the
host's 404; the page does not
script a fallback, because a demo that silently disappears is worse than one
that fails visibly. `demo.js` never reaches into the frame.

The demo is the bundle's business, not this page's: it carries its own header,
sidebar, viewer bar, and sandboxed artifact frames. The page adds only the mat
and the phone.

## GitHub Pages

GitHub Pages serves a project repository under `/<repo>/`, not at the domain
root. The hero's iframe and the footer link are relative (`demo/`), so they
land inside the site, but the bundle is generated with absolute `/demo/` links
from the manifest's `basePath` — under `/<repo>/` those miss every file, and
the frame shows Pages' 404.

`scripts/pages.sh` builds a Pages-ready `_site/` instead of rebuilding the
bundle: it copies the site, rebases the bundle's links to `/<repo>/demo/`, and
writes `.nojekyll` so Pages serves the files untouched.

```sh
scripts/pages.sh            # infers the repo name from the directory
gh-pages -d _site           # or point Pages at the published branch yourself
```

The Fly deployment keeps the domain root, where the bundle's `/demo/` is
already right; only the Pages copy is rebased. `_site/` is ignored by git.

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

The marks are the app's `logo.svg` — the flat frame, no wire, no nail — with
its strokes fixed at the brand ink (`#1f2a1c`) rather than `currentColor`. The
artwork's field is paper, so in dark mode its outline must stay ink; a stroke
that followed the page into dusk vanished into the field and left a pastel
block. The hanging variant is retired: Exhibit keeps it for its 404 page only.
Dark mode is the app's dusk palette under `prefers-color-scheme`.

`og-image.png` is the same mark and the page's own type: `art/og-card.html` is
its source, rendered at 1200x630 (`node` with Playwright, `deviceScaleFactor:
1`). Re-render it when the mark, the palette, or the headline changes; do not
hand-edit the PNG.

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

It is the page's illustration, not the demo's: `aria-hidden`,
`pointer-events: none`, outside the iframe, and hidden at 1000px and below,
where the page is already the mobile view. It hangs low so it covers the
gallery's empty band and the corner of the last card's label row, never the
frame's own controls, and it is drawn in CSS — bezel, island, status bar, four
inline SVG tab glyphs — so nothing about it depends on the bundle. The device is CSS: bezel, island, status bar, and
an 8px-radius screen; no image, no icon font, four inline SVG tab glyphs.

## Writing

Copy is the brushstroke landing's, rearranged. `COPY.md` is the audit: every
marketing string on the page, sorted into borrowed and new, with the new ones
listed to be rewritten. It is 52% of the original's words; keep it that way
when you edit, and move a string between the lists when you do.

The feature plates follow the release notes for v0.1.0 through v0.3.0; when a
release changes what a plate claims, update the plate and `COPY.md` in the same
change.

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

The MCP wall's marks — Anthropic, Cursor, OpenAI, Visual Studio Code, Zed,
Windsurf, Cline, Google Gemini, Warp, and the Model Context Protocol itself —
are Simple Icons paths (CC0 1.0), inlined in the page's sprite and drawn in ink,
so a wall of brand colours does not fight the paper. Each mark is its owner's
trademark; the wall names clients the server works with, not partners.

The claim has to stay narrow enough to be true. Exhibit serves MCP over
Streamable HTTP with OAuth and has no local connector, so the wall lists
clients that can reach a remote server directly. Add one only when its own
documentation says it can, or when a connection has been tested, and keep
"Any MCP client" last: it is the claim the wall makes, and the note under it
covers the token fallback for clients without browser sign-in. A longer wall
buys little and costs accuracy.
