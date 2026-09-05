/* The page's words, named. index.html reads this to know which element holds
   which string; edit.html reads it to build a form. One list, so a slot can
   never exist in the editor and nowhere on the page.

   `sel` is a CSS selector. Without one the slot is found by its own
   data-copy attribute, which is what the markup carries where an element
   holds both words and structure. `big` asks the editor for a tall field.
   Values are HTML, so <b> and <code> survive an edit. */
window.COPY_SLOTS = [
  { g: "Hero",        k: "hero.eyebrow",     t: "Eyebrow" },
  { g: "Hero",        k: "hero.h1a",         t: "Headline, first line",  sel: ".h1-said" },
  { g: "Hero",        k: "hero.h1b",         t: "Headline, second line", sel: ".h1-turn" },
  { g: "Hero",        k: "hero.body",        t: "Opening paragraph",     sel: ".hero-body", big: 1 },
  { g: "Hero",        k: "hero.jump1",       t: "Jump link 1" },
  { g: "Hero",        k: "hero.jump2",       t: "Jump link 2" },
  { g: "Hero",        k: "hero.jump3",       t: "Jump link 3" },
  { g: "Hero",        k: "hero.cta",         t: "Primary button",        sel: ".hero .btn-primary" },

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
  { g: "Containment", k: "con.name",         t: "Artifact name",         sel: ".stage-bar .nm" },
  { g: "Containment", k: "con.refused",      t: "Status, refused",       sel: "#board-state" },
  { g: "Containment", k: "con.originsLabel", t: "Origins list label" },
  { g: "Containment", k: "con.capsLabel",    t: "Capabilities label" },
  { g: "Containment", k: "con.cspNote",      t: "CSP caption" },
  { g: "Containment", k: "con.ppNote",       t: "Permissions caption" },

  { g: "Continuity",  k: "cnt.label",        t: "Section label" },
  { g: "Continuity",  k: "cnt.h",            t: "Heading",               sel: "#continuity h2" },
  { g: "Continuity",  k: "cnt.p1",           t: "Paragraph 1",           sel: "#continuity .sec-copy:nth-of-type(1)", big: 1 },
  { g: "Continuity",  k: "cnt.p2",           t: "Paragraph 2",           sel: "#continuity .sec-copy:nth-of-type(2)", big: 1 },
  { g: "Continuity",  k: "cnt.phone",        t: "Left device" },
  { g: "Continuity",  k: "cnt.writing",      t: "Left device status" },
  { g: "Continuity",  k: "cnt.mac",          t: "Right device" },
  { g: "Continuity",  k: "cnt.veil",         t: "Closed-device text",    sel: "#veil-text", big: 1 },
  { g: "Continuity",  k: "cnt.phoneFoot",    t: "Write counter, idle",   sel: "#phone-foot" },
  { g: "Continuity",  k: "cnt.openMac",      t: "Open button",           sel: "#open-mac" },

  { g: "Run it",      k: "run.label",        t: "Section label" },
  { g: "Run it",      k: "run.h",            t: "Heading",               sel: "#start h2" },
  { g: "Run it",      k: "run.p",            t: "Paragraph",             sel: "#start .sec-copy", big: 1 },
  { g: "Run it",      k: "run.cta1",         t: "Primary button",        sel: "#start .btn-primary" },
  { g: "Run it",      k: "run.cta2",         t: "Secondary button",      sel: "#start .btn-ghost" },
  { g: "Run it",      k: "run.warn",         t: "Warning",               sel: ".warn", big: 1 },

  { g: "Facts",       k: "fact1.k",          t: "1 label" },
  { g: "Facts",       k: "fact1.v",          t: "1 value" },
  { g: "Facts",       k: "fact1.note",       t: "1 note" },
  { g: "Facts",       k: "fact2.k",          t: "2 label" },
  { g: "Facts",       k: "fact2.v",          t: "2 value" },
  { g: "Facts",       k: "fact2.note",       t: "2 note" },
  { g: "Facts",       k: "fact3.k",          t: "3 label" },
  { g: "Facts",       k: "fact3.v",          t: "3 value" },
  { g: "Facts",       k: "fact3.note",       t: "3 note" },
  { g: "Facts",       k: "fact4.k",          t: "4 label" },
  { g: "Facts",       k: "fact4.v",          t: "4 value" },
  { g: "Facts",       k: "fact4.note",       t: "4 note" },

  { g: "Footer",      k: "foot.name",        t: "Name" },
  { g: "Footer",      k: "foot.note",        t: "Right-hand note" }
];

/* Where a slot's words live in the document. */
window.copyNode = function (doc, slot) {
  return slot.sel ? doc.querySelector(slot.sel)
                  : doc.querySelector('[data-copy="' + slot.k + '"]');
};

/* Read every slot's current words out of a document. */
window.copyRead = function (doc) {
  var out = {};
  window.COPY_SLOTS.forEach(function (s) {
    var el = window.copyNode(doc, s);
    if (!el) return;
    var v = s.attr ? (el.dataset[s.attr] || "") : el.innerHTML;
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
    var el = window.copyNode(doc, s);
    if (!el) return;
    if (s.attr) el.dataset[s.attr] = values[s.k];
    else el.innerHTML = values[s.k];
  });
};
