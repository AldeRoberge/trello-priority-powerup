/* Helpers for the standalone public pages (changelog, status): reads the stamped build-info.json. */
(function (global) {
  function loadBuild() {
    return fetch('./build-info.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function formatBuilt(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return 'date inconnue';
    var mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
    var ago = mins < 60 ? 'il y a ' + mins + ' min' : mins < 2880 ? 'il y a ' + Math.round(mins / 60) + ' h' : 'il y a ' + Math.round(mins / 1440) + ' jours';
    return d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC (' + ago + ')';
  }
  global.SitePage = { loadBuild: loadBuild, formatBuilt: formatBuilt };
})(window);
