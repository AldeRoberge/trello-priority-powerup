/* Product branding — customize appName / tagline / icon paths here. */
(function (global) {
  'use strict';

  var DEFAULT_APP_NAME = 'Trello Cerveau';

  var Brand = {
    /** Display name shown in modals, badges, OAuth, and page titles. */
    appName: DEFAULT_APP_NAME,
    appAuthor: 'AldeRoberge',
    /** Short line under the name on the landing page. */
    tagline: 'Power-Up Trello',
    /** Relative paths from site root (Power-Up admin + landing). */
    iconSvg: './assets/icon.svg',
    iconPng: './assets/icon.png',
  };

  function withBuild(url) {
    var doc = typeof document !== 'undefined' ? document : null;
    var meta = doc && doc.querySelector && doc.querySelector('meta[name="cerveau-build"]');
    var v = meta && meta.getAttribute && meta.getAttribute('content');
    if (!v || !url || /^[a-z][a-z0-9+.-]*:/i.test(url) || /[?&]v=/.test(url)) return url;
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + encodeURIComponent(v);
  }

  Brand.iconSvg = withBuild(Brand.iconSvg);
  Brand.iconPng = withBuild(Brand.iconPng);

  Brand.getAppName = function () {
    var name = typeof Brand.appName === 'string' ? Brand.appName.trim() : '';
    return name || DEFAULT_APP_NAME;
  };

  /** Page title: "App · Page" (middle dot, app name first); just the app name when there is no page. */
  Brand.pageTitle = function (pageName) {
    var page = typeof pageName === 'string' ? pageName.trim() : '';
    return page ? Brand.getAppName() + ' · ' + page : Brand.getAppName();
  };

  Brand.applyDocumentTitle = function (documentRef, pageName) {
    var doc = documentRef || (typeof document !== 'undefined' ? document : null);
    if (!doc) return Brand.pageTitle(pageName);
    doc.title = Brand.pageTitle(pageName);
    return doc.title;
  };

  Brand.applyLanding = function (documentRef) {
    var doc = documentRef || (typeof document !== 'undefined' ? document : null);
    if (!doc) return;
    var name = Brand.getAppName();
    var titleEl = doc.getElementById('brandTitle');
    if (titleEl) titleEl.textContent = name;
    var taglineEl = doc.getElementById('brandTagline');
    if (taglineEl) taglineEl.textContent = Brand.tagline || '';
    var logoEl = doc.getElementById('brandLogo');
    if (logoEl && Brand.iconPng) {
      logoEl.src = Brand.iconPng;
      logoEl.alt = name;
    }
    Brand.applyDocumentTitle(doc);
  };

  global.PriorityBrand = Brand;
})(typeof window !== 'undefined' ? window : this);
