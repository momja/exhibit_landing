# Exhibit, the site

The landing page for [Exhibit](https://github.com/momja/Exhibit), plus the
artifacts it puts on the shelf.

```
index.html          the page
wall.html           another take on the page: the library around the name
artifacts/*.html    the artifacts, as the single files they are
```

## Run it

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Edit the words

The words live in the markup of `index.html` and `wall.html`. Edit them there.
`?nolive=1` on either page shows the words and layout with no artifact running.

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

## The library and Glances

The wall under the hero is a library the way Exhibit draws one, and every
card's face is that artifact's widget. A widget is a second single-file
document in `artifacts/widgets/`, named for the card it sits on. The page
renders it the way Exhibit's widget mode does: the artifact's row stamped into
a storage shim whose writes stop inside the frame, the artifact's CSP, no
pointer events, and a health report that sends the card back to its monogram
when the widget throws, draws nothing, or stays silent for six seconds after
coming into view.

Field, Ramp and Pulse read this page's own rows, the ones `state` holds. With
their shares configured a visitor's row stays empty, so those tiles show each
tool's defaults. That matches what an anonymous visitor to a real instance
gets. Board has no widget on purpose, so its card shows the monogram.

The last four cards have no tool on this page. Their widgets are copied from
Exhibit's `dev/samples`, and they read `artifacts/widgets/state.json`, whose
`{{date:N}}` and `{{monday:N}}` tokens the page rolls forward to today the way
the seeder does. Copy them again from the Exhibit repo when the samples change.

The Glances bench renders Ramp locally, as Board is rendered, so its writes land
in the row its card reads. The card does not follow along. It says it is behind
until its button renders it again, because nothing is pushed into a tile.

Widget frames are local and small and draw once, so `?nolive=1` still renders
them.

## The wall

`wall.html` puts the library first. Cards surround the name, each one a real
artifact wearing its widget, set back until you point at one. Click a card and
the tool renders over the wall. Close it and the card renders again from
whatever the tool wrote, which is what going back to the gallery does in
Exhibit. The words about the project sit under the wall.

Cards come from `WALL` near the top of the script in `wall.html`, one line per
artifact: its id, the name on the card, a monogram and hue for when it has no
widget, whether it has one, and the origins it is approved for. The files
follow the id. `artifacts/<id>.html` is the tool, `artifacts/widgets/<id>.html`
is its widget, and a row under `<id>` in `artifacts/widgets/state.json` is the
demo state both start from. The origins become one policy for the tool and its
widget alike.

Cards marked `fake` are placeholders until the real artifacts arrive. Nothing is
fetched for one. The page draws its face from the `face` in its entry, in one
of the shapes in `FACES` (a number, bars, a meter, a row of cells, a note, a
sprite), or shows the monogram when it has none, and opening it shows a note
where the tool would be. Replace an entry with a real one and drop the flag.

Order is fill order. At six columns the first twenty-two cards take the row above
the name, the cells beside the name and beside the lines under it (the lines
span two rows, so there are two rows of cells beside them), and the full
row below. The rows
after that fray: `PLAN` holds a mask per row for 6, 4 and 2 columns, with 0
for a hole, and a card past the last mask is not shown at that width. Add
masks there when the wall gets longer.

By default everything on the wall renders from the files in `artifacts/`,
because a card has to read the row its tool writes. A visitor's writes stay in
their own browser under `exhibit.wall.v1`. A tool that writes back what it
already holds, as Ramp does on every draw, changes nothing and the card is
left alone. `shares.json` is how you point individual cards at a real instance
instead; see below for what that trades away.

Widgets lay out at 272 by 132, the size Exhibit's are written for, and scale
to the column, so a narrow column shows the same tile smaller.

The tools behind the Exhibit samples (Run Log, Reading List, Marathon Training
Plan, Mortgage Calculator, Unit Converter) are copied from Exhibit's
`dev/samples/<name>/artifact.html`, like their widgets.

Each point under the wall has a small looping picture beside it, a `.view`
drawn in HTML and CSS with no images and no library. Every length inside one
is in `cqw`, so a picture scales as a single piece. An element's plain styles
are its last frame, and its keyframes run from its first frame to there, so a
picture off screen or under reduced motion simply shows how it ends. The
script adds `.play` while a picture is on screen and restarts it every
`--loop`. The pictures follow what Exhibit does: the laptop picks up the run
when it renders, and the card keeps its old numbers until it renders again.

There are two join forms, one under the name and one under "Run your own", and
both post to `SIGNUP` in the small script near the end of the page. It is empty,
and an empty `SIGNUP` makes a submitted form say it isn't connected to a list.
Set `url` to the list's endpoint and `field` to the name it expects the
address under (`email` for most, `EMAIL` for Mailchimp, `email_address` for
ConvertKit). The page sends one urlencoded field from its own origin, so the
endpoint has to allow a cross-origin POST and answer with
`Access-Control-Allow-Origin`, or a join that worked shows as a failure. Any
2xx counts as joined.

## Swap the wall's widgets for a real instance

```sh
python3 serve.py 8000
```

Open <http://localhost:8000/wall.html> and a **Shares** button sits in the
corner. It opens a panel with two boxes per card. Put the artifact's share in
the first one and that whole card comes from the instance: the tool when the
card is opened, and the card's own face from the same URL with `/widget` on
the end. The second box is for a tile that lives somewhere else, and it is
usually empty. Clear the first and the card goes back to the file in
`artifacts/`. Save writes `shares.json`.

The panel only appears when the wall is served from localhost, or when
`?shares` is in the URL, so a deployed wall never carries it and its styles
cost a visitor nothing.

`shares.json` is a plain file if you would rather type it:

```json
{
  "origin": "https://exhibit.dizzard.net",
  "shares": {
    "field": { "tool": "/s/8d0a03e0-…", "widget": "" }
  }
}
```

Leaving `widget` empty is the normal case: the tile is `tool` plus `/widget`.
Set it only for a card whose tile lives at some other URL. Either may be a
bare path against `origin` or a full URL, and with neither set the card
renders from the local file, so the page runs with no `shares.json` at all.

### The name on the card

A share knows what it is called and this file does not, so the card takes the
name from the share rather than from `WALL`. Paste a share and the panel asks
the server about it, then writes two more fields:

```json
"mortgage-calculator": {
  "tool": "https://artifacts.dizzard.net/s/f23dd860-…",
  "widget": "",
  "name": "Double Feature",
  "origins": ["https://en.wikipedia.org", "https://fonts.googleapis.com"]
}
```

`name` is the share document's own `<title>`, and `origins` is the allowlist
the instance built its policy from, which is what the card's posture line
counts. Both are read once and kept. Clear the share and both go with it, and
the card falls back to the name and origins in `WALL`. Open the panel against
a hand-written `shares.json` and every share that has no name yet is read
right then, which is the quickest way to correct a wall whose labels have
drifted from what the shares actually hold.

The page cannot do this reading itself. A share answers with no
`Access-Control-Allow-Origin`, so `fetch` is refused, and its frame is
sandboxed and cross-origin, so the document is closed to the page. `serve.py`
is under no such rule, so it fetches on the page's behalf at `/peek?url=…`.
It will only read from the instance `origin` names, matched on the last two
labels of the host so that the API host and the render host both count and
nothing else does. Anything else comes back 403. That restriction is the
whole difference between this and a general proxy, so keep it.

One thing is worth knowing before you fill the boxes in. A share brings its
own sandbox, its own CSP and its own storage, all decided by the instance. So
a share-backed card is **read-only from this page**. Its writes go to the
instance's API, not to the row the wall holds, which is why nothing tries to
redraw a card from one. The card and the tool still agree, because both are
now the instance's own renders of the same artifact, but the local
going-back-to-the-gallery demonstration is what you trade for that. Cards you
leave on `artifacts/` keep it.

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
