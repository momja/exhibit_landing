// GoatCounter's pixel API lets us omit URL parameters and keep third-party
// scripts off the page with the mailing-list form.
(() => {
  // tryexhibit.dizzard.net is the address from before the rename to Jigsmith.
  const hosts = ["jigsmith.io", "dizzard.net", "tryexhibit.dizzard.net", "momja.github.io", "exhibit-launch-site.fly.dev"];
  if (!hosts.includes(location.hostname) || window.top !== window) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  const counter = new URL(document.currentScript.dataset.goatcounter);
  // Group both deployments under one path on the shared Dizzard dashboard.
  // The path predates the rename. Keeping it continues the same visit count.
  counter.searchParams.set("p", "/exhibit_landing/");
  counter.searchParams.set("t", document.title);
  if (document.referrer) {
    const source = new URL(document.referrer);
    if (source.protocol === "https:" || source.protocol === "http:") {
      counter.searchParams.set("r", source.origin);
    }
  }

  function countVisit() {
    fetch(counter, {
      mode: "no-cors", credentials: "omit", referrerPolicy: "origin",
      cache: "no-store", keepalive: true
    }).catch(() => {}); // The site works normally when analytics is blocked.
  }
  if (document.prerendering) {
    document.addEventListener("prerenderingchange", countVisit, { once: true });
  } else {
    countVisit();
  }
})();
