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

## Point it at a real library

Each file in `artifacts/` is meant to be uploaded to an Exhibit instance once
and shared. Put the instance's render origin and each share path into the
config block near the top of the script in `index.html`:

```js
var INSTANCE = "https://artifacts.example.com";
var SHELF = [
  { key: "field", name: "Field", id: "av-w4kz", share: "/s/xxxxxxxx", slot: "slot-a" },
  ...
];
```

With a share set, the compartment loads that URL and the sandbox, the
per-artifact CSP and the storage shim all belong to the server. With no share
set it falls back to the local copy in `artifacts/`, rendered here behind a
stand-in shim, so the page runs before it is wired up.

Keep the uploaded artifact and the file in `artifacts/` in step. The page's
Source view and its Download button both read the local file.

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
