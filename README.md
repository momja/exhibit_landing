# Exhibit, the site

The landing page for [Exhibit](https://github.com/momja/Exhibit), plus the
artifacts it puts on the shelf.

```
index.html          the page
artifacts/*.html    the artifacts, as the single files they are
```

## Run it

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Rewrite the copy

```sh
python3 serve.py 8000
```

Then open <http://localhost:8000/edit.html>. Every string in the page is a
field on the left, the page itself is on the right, and it updates as you
type. Save writes `copy.json`.

`index.html` reads `copy.json` at load and falls back to the text in its own
markup when the file is missing, so the page never depends on it. The two stay
in step through `copy.js`, which names each slot once and is read by both.

Values are HTML, so `<b>` and `<code>` survive an edit. Adding a slot means
adding a line to `copy.js`; a key that no element matches is ignored, and an
element with no key keeps whatever the markup says. A slot fills every element
it matches, which is how one artifact name sits on two devices at once. `attr`
puts the words in a `data-` attribute, for a second string the script swaps in,
and `prop` puts them in a DOM property, which is how a placeholder is written.

The preview loads `index.html?nolive=1`, which leaves the artifact frames
empty. Four artifacts running inside a preview, three of them remote, is enough
to wedge the tab, and none of them is words. The notes tool in Continuity is
drawn by the page rather than mounted, so it still runs in the preview, where
its words can be edited against the thing itself.

Saving needs `serve.py` rather than `python3 -m http.server`, because
something has to accept the write. It is a static file server with one
writable path. Served any other way, Save falls back to downloading
`copy.json` for you to drop in yourself.

## Point it at a real library

Each file in `artifacts/` is meant to be uploaded to an Exhibit instance once
and shared. Put the instance's render origin and each share path into the
config block near the top of the script in `index.html`:

```js
var INSTANCE = "https://artifacts.example.com";
var SHARE = {
  field: "/s/xxxxxxxx",
  ...
};
```

With a share set, the compartment loads that URL and the sandbox, the
per-artifact CSP and the storage shim all belong to the server. With no share
set it falls back to the local copy in `artifacts/`, rendered here behind a
stand-in shim, so the page runs before it is wired up.

Keep the uploaded artifact and the file in `artifacts/` in step. The page's
Source view and its Download button both read the local file.

Each compartment's markup lives in `index.html`, in the `.shelf` div: its name,
its id, and the line under it. The script only mounts the artifact, fills the
Source pane and wires the Download button, and finds each compartment by its
`data-art` attribute. Adding an artifact means adding a `.slot` there as well as
a line to `SHARE`. The size on the label is written by hand, so it drifts if the
file changes underneath it; that is the trade for a page that reads the same
before its JavaScript runs as after.

## The two demonstrations that are not artifacts

**The policy bench (Containment).** It toggles origins and regenerates the
policy that governs the artifact next to it. That only works because the page
renders that artifact itself, so `mount()` takes a `forceLocal` flag and Board
always renders from `artifacts/board.html`, never from its share, even when one
is configured. A share carries the policy the instance decided, and a public
visitor cannot change it, so the toggles would appear to do nothing. Whether
the bench should instead become a read-only view of the real policy is still
open.

**The device panels (Continuity).** These are drawn by the page: markup and a
few arrays, no iframe, no artifact, nothing fetched. That is deliberate. Public
mode inlines no state for an anonymous visitor, and a share opened top-level
uses the render origin's own storage rather than the server's, so a real pair
of frames would sit there doing nothing on a deployed instance. What the panels
show instead is the shape of the trip: one string under one key, a revision
that moves only when something writes, and a render that carries whatever the
row held when it started. The preamble in the dark pane is the same one
`shim()` in `index.html` writes for a local artifact. The copy says outright
that the page is drawing it, and it should keep saying so.

Both panels are the same tool, built by the same `device()` call and carrying
the same affordances, because on a real instance they would be one document
rendered twice. Either one can write. Whichever one did not write goes behind
a veil, keeps showing the revision it rendered with, and stays there until its
own button renders it again. A panel that is behind is `inert`, so the keyboard
cannot reach a form the veil has covered.
