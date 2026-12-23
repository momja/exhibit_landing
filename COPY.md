# Historical copy audit

This audit records the earlier painted salon layout. The interactive gallery
uses new copy in `index.html`. See `README.md` for the product references.
The quotes keep Exhibit, the name Jigsmith had when they were written.

Every word of marketing copy on the page, sorted by where it came from. The
source is the brushstroke landing page (`origin/brushstroke-landing`), the copy's
ancestor. Vignettes keep their sample data ("Weekend reading", "$48.00"), and
nav labels and form controls are left out of the counts.

**451 of 783 words (58%) are the original page's text**, rearranged.
The remaining **332 words (42%) are new**, listed below to be
rewritten. One edit was made to the borrowed text: "speicifically" in the
original intro is now "specifically". Everything else is verbatim.

## Borrowed from brushstroke-landing

| Where | Text |
|---|---|
| **Hero h1** | Curate your gallery. Own your software. |
| **Hero lede** | Exhibit gives you a safer, calmer option, where you build your own apps tailored specifically around your needs. The grocery list for how your family shops, the reading list specifically for your book club, the running tracker built for your goals. These are personal Artifacts. |
| **Hero button** | Read the source |
| **Intro heading** | Get started with personal Artifacts |
| **Intro ¶1** | The internet is a big place. Sometimes it’s too big! Many apps are built for millions, sometimes billions of users. They can’t be specifically designed for your needs or how you think or work. This results in countless features, details, and settings that you are never going to use, while the software drifts further from your needs. The noise adds up. |
| **Intro ¶2** | Personal Artifacts are small and flexible. Artifacts can be built with AI, remixed from another project, or written by hand. They can morph as your needs change. Artifacts use foundational web technologies that don’t depend on Exhibit to be useful. If you want to take your Artifacts elsewhere, you can! Exhibit’s mission is to be the most convenient place to build, use, and share your Artifacts. |
| **Build ¶1** | Exhibit can build Artifacts for you, and you can modify them later. Build from scratch or remix another website. Everything uses standard web technologies. |
| **Privacy heading** | Control who sees your data |
| **Privacy ¶1** | Every Artifact has its own security rules that are simple enough for anyone to understand. By default, Artifacts cannot communicate with other websites. You can open it up to websites you are comfortable with. Unlike most websites you’ll visit, with Exhibit you have a say in where your data goes. |
| **Sharing ¶1 (tail)** | Want to share a view of your Artifact with the world? You can create a read-only public link. Anyone can use your Artifact, but their data will stay local, keeping your Artifact clean. |
| **Devices heading** | Log it on your phone. Read it on your laptop |
| **Devices ¶1** | Artifacts keep state stored on Exhibit’s servers, so you get the same view everywhere. |
| **Glance heading** | The Glance shows what’s inside |
| **Glance ¶1** | A Glance shares the same data as the Artifact, and displays an overview of the Artifact’s state. The book you’re halfway through, your packing list status, you can decide what’s most important to display, or let AI decide for you. |
| **Ownership heading** | Take it with you |
| **Ownership ¶1** | Download an Artifact. Double-click it and it runs in any browser, with no Exhibit anywhere. Exhibit provides a home for your Artifacts. If you need to move, we won’t stop you. |
| **Closing heading** | Be first in line |
| **Closing ¶** | A public version of Exhibit is on the way. Leave your email and we’ll tell you when it opens. |
| **Closing fine print** | We’ll only email you about Exhibit. Privacy policy |
| **Host heading** | Or run your own |
| **Host ¶** | Exhibit is open source, and you can host it yourself. |
| **Host link** | Self-host it |
| **Footer nav** | Self-host · Privacy |

## New text — rewrite these

| Where | Words | Why it is new | Current text |
|---|---|---|---|
| **Hero button** | 3 | The demo did not exist when the original was written. | “See the demo” |
| **Build heading** | 7 | The original, “Describe it, or paste it in”, led with pasting, which is now an escape hatch rather than the way in. | “Point at it. Say what should change.” |
| **Build ¶2** | 36 | Modify mode and agent conversations shipped after the original; it describes only building and remixing. | “Tap Modify on any Artifact, circle the part you mean, and say what should change. Keep using it while the agent works; the conversation stays with the Artifact, so you can pick it up weeks later.” |
| **History (whole plate)** | 49 | Versions did not exist in the original copy. | “Every change is a version. Each save — yours or the agent’s — becomes a version. A version keeps the app’s source and the data it held at the time, so restoring one brings back both. Run an earlier version in the preview, with its own stored state, before you decide.” |
| **Privacy ¶2** | 13 | The original says Artifacts can’t talk to sites; the device capabilities arrived with the permission model. | “It also can’t reach your camera, microphone, location, clipboard, or downloads without asking.” |
| **Sharing heading** | 6 | The original shared data inside the devices paragraph, with no heading. | “Share the app, not the data” |
| **Sharing ¶1 (head)** | 22 | Sharing by username and the separate-data choice are new. | “Share the Artifact with another person by username; they can get the same state, or the app alone with their own data.” |
| **Sharing ¶2** | 10 | The attribution bar is new. | “A small made-with-Exhibit bar credits you if you want it.” |
| **MCP (whole plate)** | 92 | MCP shipped after the original copy; nothing to borrow. | “Connect the agent you already use. Exhibit runs an MCP server, so the agent you already work in can search, create, and edit artifacts in your library. The tool you were going to reach for anyway becomes another way to build. Sign-in is built in. Settings → Connected agents lists every connection and revokes one at any time; an agent’s edits arrive as versions you can restore. Streamable HTTP · OAuth sign-in · nothing to install. Every one of them signs in the same way. A client without browser sign-in can use a token instead.” |
| **Devices ¶2** | 26 | The phone redesign is newer than the original copy. | “The phone layout is built for it: bigger headers and touch targets, a Search tab of its own, and controls that stay put while you scroll.” |
| **Glance ¶2** | 25 | Starred, search, tags, and the activity feed are newer than the original copy. | “The gallery around it lets you star what you use, search everything, filter by tag, and follow shares and recent agent runs in one place.” |
| **Ownership ¶2** | 16 | Asset and state export are newer than the original copy. | “Stored assets come out as a ZIP and stored state as JSON whenever you want them.” |
| **Host ¶ (tail)** | 15 | BYOK is newer than the original copy. | “Bring your own model key, or point it at the provider you already pay for.” |
| **Host fine print** | 6 | New. | “Docker Compose, or straight from source.” |
| **Footer brand** | 6 | New; the original footer said only “Exhibit”. | “Exhibit — a home for personal software.” |

## Removed

- Plate labels ("Build with an agent · History · Privacy · Sharing · MCP ·
  Every device · Gallery · Ownership", 12 words): each repeated its plate's
  heading, so the heading now opens the plate.
- Figcaptions (8, 102 words): the features became tiles whose vignettes rise
  from the tile's bottom edge, which leaves no place under them for a caption.
  The vignettes carry their own notes ("Everything else stays closed.").

## Original text still unused

- "Describe it, or paste it in" — the build heading; pasting is no longer the feature to lead with.

- "Every card on this wall is a real artifact. Open one." — the wall caption; the wall is now the live demo.
- "Made with ♥ by Dizzard" — the original footer's credit, dropped when the footer was redesigned.
