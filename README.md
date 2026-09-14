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

Everything on the wall renders from the files in `artifacts/`, never from a
share, because the card has to read the row the tool writes. A visitor's writes
stay in their own browser under `exhibit.wall.v1`. A tool that writes back
what it already holds, as Ramp does on every draw, changes nothing and the
card is left alone.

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
both post to `SIGNUP` in the small script after the copy loader. It is empty,
and an empty `SIGNUP` makes a submitted form say it isn't connected to a list.
Set `url` to the list's endpoint and `field` to the name it expects the
address under (`email` for most, `EMAIL` for Mailchimp, `email_address` for
ConvertKit). The page sends one urlencoded field from its own origin, so the
endpoint has to allow a cross-origin POST and answer with
`Access-Control-Allow-Origin`, or a join that worked shows as a failure. Any
2xx counts as joined.

The wall's words are copy slots marked `page: "wall.html"` in `copy.js`, and
they live in the same `copy.json`. Open `edit.html?page=wall.html` to edit
them against the page.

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
