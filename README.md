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
element with no key keeps whatever the markup says.

The preview loads `index.html?nolive=1`, which leaves the artifact frames
empty. Six artifacts running inside a preview, three of them remote, is enough
to wedge the tab, and none of them is words.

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

## Open questions

Two sections cannot be driven by a public instance as things stand.

**The policy bench (Containment).** It toggles origins and regenerates the
policy that governs the artifact next to it. That only works because the page
renders that artifact itself. A share served by a real instance carries the
policy that instance decided, and a public visitor cannot change it. Either the
bench stays a local demonstration and says so, or it becomes a read-only view
of the real policy.

**The device panels (Continuity).** Public mode deliberately inlines no state
for an anonymous visitor, and a share opened top-level uses the render origin's
own storage rather than the server's. So an anonymous visitor cannot be shown
state following them between devices. It needs a session on the instance, or it
stays a local demonstration.
