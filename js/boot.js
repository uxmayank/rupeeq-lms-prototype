// Boot — keeps the browser cache in step with the latest deploy, then starts the app.
//
// GitHub Pages lets browsers keep JS/CSS for 10 minutes. Right after a deploy that can mix new page
// HTML with old scripts and break screens. deploy.sh writes version.json (a build ID + every file in
// the site). If the build ID differs from the one this browser last ran, re-download every file into
// the cache once, reload, and start the app with matching files.
// Classic script (not a module) so it runs before any app module is fetched.
(function () {
  var KEY = 'rupeeq-lms-build';
  var GUARD = 'rupeeq-lms-refreshed';

  function start() {
    var s = document.createElement('script');
    s.type = 'module';
    s.src = 'js/app.js';
    document.body.appendChild(s);
  }
  function get(storage, k) { try { return window[storage].getItem(k); } catch (e) { return null; } }
  function set(storage, k, v) { try { window[storage].setItem(k, v); } catch (e) { /* storage blocked */ } }

  fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (build) {
      if (!build || !build.version) return start();
      if (get('localStorage', KEY) === build.version) return start();
      // Already refreshed once this session for this build — don't loop, just run.
      if (get('sessionStorage', GUARD) === build.version) { set('localStorage', KEY, build.version); return start(); }
      return Promise.all((build.files || []).map(function (f) {
        return fetch(f, { cache: 'reload' }).catch(function () {});
      })).then(function () {
        set('localStorage', KEY, build.version);
        set('sessionStorage', GUARD, build.version);
        location.reload();
      });
    })
    .catch(start); // offline / local file — just run
})();
