/* The demo's two live pieces, and nothing else.
 *
 * The demo itself is a separate build. Until it lands, this page shows its
 * mount point and lets a visitor leave a brief for it: the first thing the
 * demo should build. That pick is kept in this browser and announced on the
 * stage, so the demo build can read it back without the page knowing how the
 * demo works. See README.md for the mount contract.
 *
 * The join forms post an address to the list Worker, which emails a
 * confirmation link. Only that link joins the list, which is why the reply
 * says to check the inbox.
 */
(function () {
  "use strict";

  var BRIEF_KEY = "exhibit:demo-brief";

  /* ── the brief ─────────────────────────────────────────────────────────── */
  var stage = document.querySelector("[data-demo-mount]");
  var picker = document.querySelector("[data-demo-briefs]");
  var say = document.querySelector("[data-demo-say]");

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  function load(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function paint(brief, announce) {
    if (!brief) {
      if (say) say.textContent = "Nothing is sent anywhere. Your pick stays in this browser.";
      return;
    }
    if (say) {
      say.textContent =
        "Kept in this browser. The demo opens with \u201c" + brief + "\u201d.";
    }
    if (announce && stage) {
      stage.dispatchEvent(new CustomEvent("exhibit:demo-brief", {
        bubbles: true,
        detail: { brief: brief }
      }));
    }
  }

  if (picker) {
    var buttons = Array.prototype.slice.call(picker.querySelectorAll(".brief"));
    var chosen = load(BRIEF_KEY);

    function mark(brief) {
      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.brief === brief));
      });
    }

    if (chosen) {
      mark(chosen);
      paint(chosen, false);
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var brief = button.dataset.brief;
        mark(brief);
        store(BRIEF_KEY, brief);
        paint(brief, true);
      });
    });
  }

  // The hero's own button lands on the stage, so put the invitation in front
  // of a keyboard user instead of dropping them at the frame's edge.
  var focusDemo = document.querySelector("[data-focus-demo]");
  var stageFocus = document.querySelector("[data-demo-focus]");
  if (focusDemo && stageFocus) {
    focusDemo.addEventListener("click", function () {
      window.setTimeout(function () { stageFocus.focus({ preventScroll: true }); }, 400);
    });
  }

  /* ── the painted threshold drifts as it passes (experiment) ─────────────── */
  var art = document.querySelector("[data-parallax]");
  if (art && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var section = art.closest(".threshold");
    var frame = 0;

    function drift() {
      frame = 0;
      var box = section.getBoundingClientRect();
      var span = window.innerHeight + box.height;
      var progress = (window.innerHeight - box.top) / span;
      progress = Math.min(1, Math.max(0, progress));
      art.style.setProperty("--drift", (progress * -46).toFixed(1) + "px");
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(drift);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    drift();
  }

  /* ── the list ──────────────────────────────────────────────────────────── */
  var SIGNUP = { url: "https://resend-cf-worker.mjomdal.workers.dev" };

  [].forEach.call(document.querySelectorAll(".join"), function (form) {
    var box = form.parentNode;
    var reply = box.querySelector(".join-say");
    var input = form.querySelector("input");
    var button = form.querySelector("button");

    function tell(text, state) {
      reply.textContent = text;
      box.classList.toggle("is-done", state === "done");
      box.classList.toggle("is-fail", state === "fail");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!SIGNUP.url) {
        tell("This form isn't connected to a list yet.", "fail");
        return;
      }
      button.disabled = true;
      tell("Sending\u2026");
      fetch(SIGNUP.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: input.value.trim() })
      })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          tell(form.dataset.done, "done");
        })
        .catch(function () {
          button.disabled = false;
          tell(form.dataset.fail, "fail");
        });
    });
  });
})();
