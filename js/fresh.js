/* On open, compare the published site version. Reload once only when it changed. */
(function () {
  var KEY = "casamia-site-version";

  function cleanUrl() {
    var url = new URL(location.href);
    url.searchParams.delete("rev");
    return url;
  }

  if (new URL(location.href).searchParams.has("rev")) {
    var shown = cleanUrl();
    history.replaceState(null, "", shown.pathname + shown.search + shown.hash);
  }

  function remember(version) {
    try {
      localStorage.setItem(KEY, version);
    } catch (e) {}
  }

  function remembered() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  fetch("/data/version.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (res) {
      return res.ok ? res.json() : null;
    })
    .then(function (data) {
      if (!data || data.version == null || data.version === "") return;
      var version = String(data.version);
      var prev = remembered();
      if (prev === version) return;
      remember(version);
      if (!prev) return;
      var next = cleanUrl();
      next.searchParams.set("rev", version);
      location.replace(next.pathname + next.search + next.hash);
    })
    .catch(function () {});
})();
