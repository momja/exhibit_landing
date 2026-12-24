# Jigsmith landing site

Serve the directory directly with `python3 -m http.server 8000`. There is no
package install, bundler or build step. The Dockerfile serves the same site via
nginx on port 8080. GitHub Pages uses `.nojekyll` and relative paths.

## The landing page

- `index.html` contains the copy, navigation, sample apps and SVG sprite.
- `styles.css` styles the page, the animated fan, the phone layouts and the
  dusk theme. Motion follows the visitor’s reduced-motion preference.
- `demo.js` runs the samples, gallery controls, dialogs, feature walkthrough
  and email form. It posts an address to the existing list Worker only on
  submission. The user confirms by email. Keep the nginx confirmation and
  unsubscribe routes in place.
- `focus.html` is the complete downloadable timer. The feature preview and
  gallery dialog embed this same file. Keep it free of network dependencies.
- `art/risograph.js` draws a deterministic three-ink gradient behind the
  gallery, assistants and signup form. Its worker screens red, yellow and
  blue at different angles, then combines the dots in a transparent canvas.
  The print is static between resizes. The trail journal uses `art/ridge.svg`,
  `art/cedar.svg` and `art/sunset.svg`. The reading list uses `art/novels.svg`.
  To regenerate `og-image.png`, render `art/og-card.html` at
  1200 × 630 and wait for the fonts and `.risograph.printed` before export.
- `terms.html` and `privacy.html` use the published December 7 documents
  from `60b0a0d`, with updated website analytics and hosting disclosures in
  the privacy policy. Both pages use `legal.css` and `fonts/fonts.css`.
- `analytics.js` uses [GoatCounter’s pixel API](https://www.goatcounter.com/help/pixel)
  on the public landing page only. Both deployments count as
  `/exhibit_landing/` on `dizzard.goatcounter.com`. Only the referring origin
  is included. Preview hosts, frames, Global Privacy Control and Do Not Track
  skip the request. Keep the host list current if the site moves.

The five samples keep changes in the page until reload. The permission and
sharing examples never request device access or send data. The MCP section
describes optional library-wide access. Check Jigsmith's `docs/agent.md` and
`docs/relay-connectors.md` when changing these claims. Connectors are experimental
and need explicit operator configuration. The historical copy audit in
`COPY.md` covers the earlier painted salon layout.

The feature tour advances every eight seconds on desktop. Choosing a chapter
keeps it open and repeats its demonstration after a short rest. Phones repeat
the open chapter in place. Interacting with a sample stops its demonstration
so it won't undo a choice or interrupt a timer. The tour pauses off screen
and stays still when the visitor requests reduced motion.

## The demo

**Try the demo** opens the signed-out gallery in a dialog. The link works as
a normal link without JavaScript. The footer opens the standalone route.
The gallery shell comes from Jigsmith. The three apps and their matching
widgets live in `demo/artifacts/<id>/`. They use the generated sandbox and
in-memory storage. Reopening an app restores its original data. The run recap
uses the current sample entries and never calls an AI service.

After editing the samples, the scripts or the styles, run
`scripts/prepare-artifacts.py`. This refreshes the asset versions in the
landing page and in the gallery. It embeds the gallery fonts in the shared
`demo/artifacts/type.css` so the sandboxed apps can load them on a static
host without special font headers.

To refresh the shell, use a Jigsmith revision containing the static demo builder
and manifest, such as `e030b8d2`. From that checkout run

```sh
make build
bin/server build --manifest examples/static-demo/manifest.json --output <staging>/demo
```

Copy only `demo/index.html`, `demo/assets/` and `demo/artifacts/*/index.html`
from staging. Keep the custom `artifact.html`, `widget.html`, scripts, styles
and illustrations here. Check the generated content policies, storage setup
and fixture names for changes before updating the app pages. Then run

```sh
scripts/relativize-demo.py
scripts/prepare-artifacts.py
```

The first script makes the generated links relative to each page so they
work at the domain root and on a project page. The second refreshes versions.
When replacing `demo/index.html`, retain this site's title, description,
canonical link, favicon, linked Jigsmith logo and sample app heading. Keep the
favicon in each `demo/artifacts/*/index.html` too.

Serve directory indexes for `demo/` and `demo/artifacts/<id>/`. Keep the
trailing slash and allow same-origin framing. The nginx configuration redirects
the bare demo path.

## Search and discovery

The primary site is `https://jigsmith.io/`. Serve the same HTML
on the Fly and GitHub Pages mirrors so their canonical links point here.
Keep assets and navigation relative for the project path. If the primary
domain changes, update the canonical links, social metadata, WebSite JSON-LD,
`robots.txt`, `sitemap.xml` and analytics host list together.

The site was at `https://tryexhibit.dizzard.net/` before Exhibit became
Jigsmith. Setting `OLD_DOMAIN_REDIRECT` in `fly.toml` redirects that address
here with the same path. Turn it on only after the new domain works. The old
address must stay connected to this app, because it still serves the confirm
and unsubscribe links in emails already sent.

The GitHub Pages mirror is also public, at
`https://momja.github.io/exhibit_landing/`, which leads to
`dizzard.net/exhibit_landing/`. Renaming the repository to `jigsmith_landing`
breaks those paths, because GitHub doesn't redirect project sites. Right after
the rename, add these files on the `master` branch of `momja.github.io`. Its
build publishes them; files added directly to `gh-pages` are lost on the next
deploy. The redirect file is:

```html
<!doctype html>
<meta charset="utf-8">
<title>Jigsmith has moved</title>
<script>
  location.replace(location.pathname.replace("/exhibit_landing/", "/jigsmith_landing/") + location.search + location.hash);
</script>
<a href="/jigsmith_landing/">Jigsmith has moved</a>
```

Put an identical copy of it at each of these paths under
`src/exhibit_landing/`:

- `index.html`, `privacy.html`, `terms.html`
- `demo/index.html`
- `demo/artifacts/calculator/index.html`, `artifact.html`, `widget.html`
- `demo/artifacts/reading-list/index.html`, `artifact.html`, `widget.html`
- `demo/artifacts/run-log/index.html`, `artifact.html`, `widget.html`

Copy these files from this repository instead of redirecting them. Older pages
download `focus.html`, so it must still work offline.

- `focus.html` to `src/exhibit_landing/focus.html`
- `art/jigsmith-favicon.svg` to `src/exhibit_landing/art/exhibit.svg`

The build skips SVG files in `src/`, so also add this line to the end of its
`runBuild.sh`:

```sh
mkdir -p static/exhibit_landing/art && cp src/exhibit_landing/art/exhibit.svg static/exhibit_landing/art/
```

The sitemap lists the homepage, demo gallery and legal pages. The demo URL
omits its cache version. On Fly, nginx sends `X-Robots-Tag: noindex` for the
downloadable timer and demo artifacts. Keep those URLs crawlable so crawlers
can read the header. The static GitHub Pages mirror doesn't serve nginx headers.

## Palette and type

Taken from Jigsmith itself, so the page reads as the product rather than as a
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
by Jigsmith's `web/fonts/build.mjs`), licenses included:

| File | What it is |
|---|---|
| `schibsted-grotesk.woff2` | one variable woff2, wght 400–800 |
| `fraunces-600.woff2` | the brand's single static Fraunces instance: opsz 72, wght 600, SOFT 100, WONK 0 |
| `fraunces-600-italic.woff2` | the same instance, italic |

Fraunces here has no variation axes, exactly as in the app. Display text is
always 600 and hierarchy comes from size, tracking, and color; the page never
asks the face for another weight, and `font-synthesis: none` keeps the browser
from faking one. A different Fraunces weight or setting means widening
Jigsmith's `web/fonts/build.mjs` first, then copying the new files here — do not
reach for the variable package, or the headlines stop being the brand's
drawing.

The logo files in `art/` are copied from the Jigsmith brand guide. The header
and footer of `index.html` draw the lockup inline with its ink parts in
`currentColor`, because the moon and sun control can disagree with the system
theme. The legal pages and the demo switch between `jigsmith-logo.svg` and
`jigsmith-logo-dark.svg` under `prefers-color-scheme`. Keep the lockup at least
120 px wide and don't retype the name. `jigsmith-favicon.svg` is the favicon.

Artifacts use the artifact icon instead: the mark on an ink frame, colored by
the artifact's first three tags. The samples have no tags, so they use the
logo pigments. `focus.html` and the pages in `demo/artifacts/` embed it as
their favicon, and the packing list shows it beside its title.

The moon and sun control overrides the system theme for this page. The
client marks for Claude, Perplexity, ChatGPT, Gemini and Notion AI come from
Simple Icons (CC0). Each trademark belongs to its owner. The icons link to
custom connection guides. Access depends on the assistant’s plan and settings.
The packing list at `#connectors` illustrates how a connector shares temperature
and rain chance. Switching the forecast updates the suggestions immediately.
The paths replay the data flow without changing the forecast or checkmarks.
The demo never contacts a weather service or asks for location access.

## Smoke checks

1. Visit phone and desktop layouts. Switch between day and dusk and try
   the carousel with the keyboard, pointer and touch.
2. Open each sample, change its state and close it. Confirm sound stops
   on close. Try the gallery dialog and the direct link to `demo/`. Add a
   book, split a bill three ways, and add a run. Check the week summary and
   confirm the demo resets when you return to the gallery and reopen an app.
3. Watch the tour wrap from the timer to the journal. Select a chapter,
   wait for its replay, pause and resume it. Try changing permissions
   or starting the timer and check that the example leaves it alone.
4. Try each mobile menu link and check that Escape returns focus to the
   menu button. Check the compact layout again after resizing to desktop.
5. Switch forecasts rapidly. Check that the latest forecast is reflected
   immediately and checked items survive switching back and forth.
6. Exercise email validation, retry and confirmation with a stubbed fetch
   to avoid adding test addresses to the mailing list.
