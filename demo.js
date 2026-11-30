/* The page's live pieces, and nothing else.
 *
 * The demo in the hero is its own static build, published at /demo/ and framed
 * by an iframe; this file never reaches into it. Here: the join forms post an
 * address to the list Worker, which emails a confirmation link. Only that link
 * joins the list, which is why the reply says to check the inbox.
 */
(function () {
  "use strict";

  var signupUrl = "https://resend-cf-worker.mjomdal.workers.dev";

  [].forEach.call(document.querySelectorAll(".join"), function (form) {
    var box = form.parentNode;
    var reply = box.querySelector(".join-say");
    var input = form.querySelector("input");
    var button = form.querySelector("button");

    function tell(text) {
      reply.textContent = text;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      button.disabled = true;
      tell("Sending\u2026");
      fetch(signupUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: input.value.trim() })
      })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          tell(form.dataset.done);
        })
        .catch(function () {
          button.disabled = false;
          tell(form.dataset.fail);
        });
    });
  });
})();
