/* The page's words, named. index.html reads this to know which element holds
   which string; edit.html reads it to build a form. One list, so a slot can
   never exist in the editor and nowhere on the page.

   `sel` is a CSS selector. Without one the slot is found by its own
   data-copy attribute, which is what the markup carries where an element
   holds both words and structure. A slot may match more than one element and
   fills all of them. `attr` puts the words in a data- attribute, for a second
   string the script swaps in; `prop` puts them in a DOM property, which is
   how a placeholder is written. `big` asks the editor for a tall field.
   `page` names the file a slot belongs to, index.html when left out; the
   editor shows one page's slots at a time. Every page reads the same
   copy.json, so a key must not mean two things on two pages.
   Values are HTML, so <b> and <code> survive an edit. */
window.COPY_SLOTS = [
  { g: "Hero",        k: "hero.eyebrow",     t: "Eyebrow" },
  { g: "Hero",        k: "hero.h1a",         t: "Headline, first line",  sel: ".h1-said" },
  { g: "Hero",        k: "hero.h1b",         t: "Headline, second line", sel: ".h1-turn" },
  { g: "Hero",        k: "hero.body",        t: "Opening paragraph",     sel: ".hero-body", big: 1 },
  { g: "Hero",        k: "hero.cta",         t: "Primary button",        sel: ".hero .btn-primary" },

  { g: "The library", k: "lib.title",        t: "Rail title" },
  { g: "The library", k: "lib.foot",         t: "Foot",                  sel: "#libfoot", big: 1 },

  { g: "The shelf",   k: "shelf.title",      t: "Rail title" },
  { g: "The shelf",   k: "shelf.footRunning",t: "Foot, Running view",    sel: "#cabfoot", big: 1 },
  { g: "The shelf",   k: "shelf.footFiles",  t: "Foot, Source view",     sel: "#cabfoot", attr: "files", big: 1 },

  { g: "Durability",  k: "dur.label",        t: "Section label" },
  { g: "Durability",  k: "dur.h",            t: "Heading",               sel: "#durability h2" },
  { g: "Durability",  k: "dur.p1",           t: "Paragraph 1",           sel: "#durability .sec-copy:nth-of-type(1)", big: 1 },
  { g: "Durability",  k: "dur.p2",           t: "Paragraph 2",           sel: "#durability .sec-copy:nth-of-type(2)", big: 1 },

  { g: "Containment", k: "con.label",        t: "Section label" },
  { g: "Containment", k: "con.h",            t: "Heading",               sel: "#containment h2" },
  { g: "Containment", k: "con.p1",           t: "Paragraph 1",           sel: "#containment .sec-copy:nth-of-type(1)", big: 1 },
  { g: "Containment", k: "con.p2",           t: "Paragraph 2",           sel: "#containment .sec-copy:nth-of-type(2)", big: 1 },
  { g: "Containment", k: "con.name",         t: "Artifact name",         sel: "#containment .stage-bar .nm" },
  { g: "Containment", k: "con.refused",      t: "Status, refused",       sel: "#board-state" },
  { g: "Containment", k: "con.originsLabel", t: "Origins list label" },
  { g: "Containment", k: "con.cspNote",      t: "CSP caption" },
  { g: "Containment", k: "con.ppNote",       t: "Permissions caption" },
  { g: "Containment", k: "con.more",         t: "Details toggle" },

  { g: "Continuity",  k: "cnt.label",        t: "Section label" },
  { g: "Continuity",  k: "cnt.h",            t: "Heading",               sel: "#continuity h2" },
  { g: "Continuity",  k: "cnt.p1",           t: "Paragraph 1",           sel: "#continuity .sec-copy:nth-of-type(1)", big: 1 },
  { g: "Continuity",  k: "cnt.p2",           t: "Paragraph 2",           sel: "#continuity .sec-copy:nth-of-type(2)", big: 1 },
  { g: "Continuity",  k: "cnt.name",         t: "Artifact name",         sel: "#continuity .app-bar .nm" },
  { g: "Continuity",  k: "cnt.phone",        t: "Left device" },
  { g: "Continuity",  k: "cnt.mac",          t: "Right device" },
  { g: "Continuity",  k: "cnt.placeholder",  t: "Note field, empty",     sel: "#continuity .note-form input", prop: "placeholder" },
  { g: "Continuity",  k: "cnt.write",        t: "Write button",          sel: "#continuity .note-form button" },
  { g: "Continuity",  k: "cnt.veil",         t: "Closed-device text",    sel: "#mac-veil", big: 1 },
  { g: "Continuity",  k: "cnt.veilStale",    t: "Behind-device text",    sel: "#continuity .stale-veil .txt", attr: "stale", big: 1 },
  { g: "Continuity",  k: "cnt.openMac",      t: "Open button, first time", sel: "#mac-open" },
  { g: "Continuity",  k: "cnt.again",        t: "Open button, behind",   sel: "#continuity .device-foot .btn-sm", attr: "again" },
  { g: "Continuity",  k: "cnt.rowLabel",     t: "Server row heading" },
  { g: "Continuity",  k: "cnt.rowNote",      t: "Server row caption" },
  { g: "Continuity",  k: "cnt.preLabel",     t: "Preamble heading" },
  { g: "Continuity",  k: "cnt.preNote",      t: "Preamble caption" },
  { g: "Continuity",  k: "cnt.more",         t: "Details toggle" },

  { g: "Glances",     k: "glc.label",        t: "Section label" },
  { g: "Glances",     k: "glc.h",            t: "Heading",               sel: "#glances h2" },
  { g: "Glances",     k: "glc.p1",           t: "Paragraph 1",           sel: "#glances .sec-copy:nth-of-type(1)", big: 1 },
  { g: "Glances",     k: "glc.p2",           t: "Paragraph 2",           sel: "#glances .sec-copy:nth-of-type(2)", big: 1 },
  { g: "Glances",     k: "glc.toolNote",     t: "Tool caption" },
  { g: "Glances",     k: "glc.card",         t: "Card heading" },
  { g: "Glances",     k: "glc.cardNote",     t: "Card caption" },
  { g: "Glances",     k: "glc.again",        t: "Render button" },
  { g: "Glances",     k: "glc.more",         t: "Details toggle" },
  { g: "Glances",     k: "glc.preLabel",     t: "Preamble heading" },
  { g: "Glances",     k: "glc.preNote",      t: "Preamble caption" },
  { g: "Glances",     k: "glc.cspNote",      t: "CSP caption" },
  { g: "Glances",     k: "glc.ppNote",       t: "Permissions caption" },

  { g: "Footer",      k: "foot.name",        t: "Name" },

  { page: "wall.html", g: "Masthead",    k: "wall.h1",     t: "Name" },
  { page: "wall.html", g: "Masthead",    k: "wall.sub",    t: "Line under the name" },
  { page: "wall.html", g: "Masthead",    k: "wall.hint",   t: "Hint about the cards" },
  { page: "wall.html", g: "Masthead",    k: "wall.cta",    t: "Primary button" },
  { page: "wall.html", g: "Masthead",    k: "wall.src",    t: "Secondary link" },

  { page: "wall.html", g: "The list",    k: "wall.joinPlace", t: "Email field, empty",  sel: ".join input", prop: "placeholder" },
  { page: "wall.html", g: "The list",    k: "wall.joinBtn",   t: "Join button" },
  { page: "wall.html", g: "The list",    k: "wall.joinDone",  t: "After joining",       sel: ".join", attr: "done" },
  { page: "wall.html", g: "The list",    k: "wall.joinFail",  t: "When joining fails",  sel: ".join", attr: "fail" },
  { page: "wall.html", g: "The list",    k: "wall.listP",     t: "Line above the bottom form", big: 1 },

  { page: "wall.html", g: "The render",  k: "wall.close",  t: "Close button" },
  { page: "wall.html", g: "The render",  k: "wall.dl",     t: "Download link" },
  { page: "wall.html", g: "The render",  k: "wall.note",   t: "Note under the tool", big: 1 },

  { page: "wall.html", g: "Details",     k: "wall.fileH",  t: "One file, heading" },
  { page: "wall.html", g: "Details",     k: "wall.fileP",  t: "One file, paragraph",  big: 1 },
  { page: "wall.html", g: "Details",     k: "wall.askH",   t: "The agent, heading" },
  { page: "wall.html", g: "Details",     k: "wall.askP",   t: "The agent, paragraph", big: 1 },
  { page: "wall.html", g: "Details",     k: "wall.sandH",  t: "Sandbox, heading" },
  { page: "wall.html", g: "Details",     k: "wall.sandP",  t: "Sandbox, paragraph",   big: 1 },
  { page: "wall.html", g: "Details",     k: "wall.syncH",  t: "Sync, heading" },
  { page: "wall.html", g: "Details",     k: "wall.syncP",  t: "Sync, paragraph",      big: 1 },
  { page: "wall.html", g: "Details",     k: "wall.cardH",  t: "Widgets, heading" },
  { page: "wall.html", g: "Details",     k: "wall.cardP",  t: "Widgets, paragraph",   big: 1 },
  { page: "wall.html", g: "Details",     k: "wall.takeH",  t: "Download, heading" },
  { page: "wall.html", g: "Details",     k: "wall.takeP",  t: "Download, paragraph",  big: 1 },

  { page: "wall.html", g: "Closing",     k: "wall.endH",   t: "Heading" },
  { page: "wall.html", g: "Closing",     k: "wall.endP",   t: "Paragraph",            big: 1 },
  { page: "wall.html", g: "Closing",     k: "wall.endCta", t: "Button" },
  { page: "wall.html", g: "Closing",     k: "wall.foot",   t: "Footer name" }
];

/* Where a slot's words live in the document. One string can be in two places
   at once, so this hands back every match; reading takes the first. */
window.copyNodes = function (doc, slot) {
  var sel = slot.sel || '[data-copy="' + slot.k + '"]';
  return [].slice.call(doc.querySelectorAll(sel));
};
window.copyNode = function (doc, slot) {
  return window.copyNodes(doc, slot)[0] || null;
};

/* Read every slot's current words out of a document. */
window.copyRead = function (doc) {
  var out = {};
  window.COPY_SLOTS.forEach(function (s) {
    var el = window.copyNode(doc, s);
    if (!el) return;
    var v = s.attr ? (el.dataset[s.attr] || "")
          : s.prop ? (el[s.prop] || "")
          : el.innerHTML;
    // Prose wrapped across source lines comes back with the indentation of the
    // file it was written in. Nobody wants to edit that, and none of these
    // slots is whitespace-significant.
    out[s.k] = v.replace(/\s+/g, " ").trim();
  });
  return out;
};

/* Write words into a document. Missing keys are left alone, so a copy file
   that predates a new slot degrades to the markup's own text. */
window.copyApply = function (doc, values) {
  window.COPY_SLOTS.forEach(function (s) {
    if (!(s.k in values)) return;
    window.copyNodes(doc, s).forEach(function (el) {
      if (s.attr) el.dataset[s.attr] = values[s.k];
      else if (s.prop) el[s.prop] = values[s.k];
      else el.innerHTML = values[s.k];
    });
  });
};
