/* Reloads the open page when the published copy has changed, so a normal visit
   picks up new dishes and edits without a hard refresh. */
(function () {
  var KEY = "casamia-page-rev";

  function cleanUrl() {
    var url = new URL(location.href);
    url.searchParams.delete("rev");
    return url;
  }

  function storageKey() {
    var url = cleanUrl();
    return KEY + " " + url.pathname + url.search;
  }

  if (new URL(location.href).searchParams.has("rev")) {
    var shown = cleanUrl();
    history.replaceState(null, "", shown.pathname + shown.search + shown.hash);
  }

  function typing() {
    var el = document.activeElement;
    return !!(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  var checking = false;

  function check() {
    if (checking || typing()) return;
    checking = true;
    var url = cleanUrl();
    fetch(url.pathname + url.search, { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) return;
        var rev = res.headers.get("etag") || res.headers.get("last-modified");
        if (!rev) return;
        var key = storageKey();
        var prev = sessionStorage.getItem(key);
        sessionStorage.setItem(key, rev);
        if (!prev || prev === rev) return;
        var next = cleanUrl();
        next.searchParams.set("rev", String(Date.now()));
        location.replace(next.pathname + next.search + next.hash);
      })
      .catch(function () {})
      .then(function () {
        checking = false;
      });
  }

  check();
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") check();
  });
  setInterval(function () {
    if (document.visibilityState === "visible") check();
  }, 60000);
})();
