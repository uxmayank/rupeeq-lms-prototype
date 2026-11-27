// App shell + hash router.
// Each route loads screens/<name>.html, runs its init(root) from js/screens/<name>.js, and
// (for layout: 'app') renders inside the top bar + side nav shell.
//
// To add a screen:
//   1. screens/<name>.html          markup
//   2. css/screens/<name>.css       styles — link it in index.html
//   3. js/screens/<name>.js         export default function init(root) {}
//   4. register it in `routes` below
import './components/icons.js';
import './components/popover.js';
import './components/modal.js';
import { showToast } from './components/toast.js';
import initLogin from './screens/login.js';
import initDashboard from './screens/dashboard.js';

export const routes = {
  login:     { title: 'Login',     template: 'screens/login.html',     init: initLogin,     layout: 'blank' },
  dashboard: { title: 'Dashboard', template: 'screens/dashboard.html', init: initDashboard, layout: 'app', nav: 'dashboard' },
  'team-performance': { title: 'Team Performance', template: 'screens/coming-soon.html', layout: 'app', nav: 'team-performance' },
};
const DEFAULT_ROUTE = 'login';

const app = document.getElementById('app');
const cache = new Map();
let shellMounted = false;

async function load(path) {
  if (!cache.has(path)) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
    cache.set(path, await res.text());
  }
  return cache.get(path);
}

async function mountShell() {
  const [topBar, sideNav] = await Promise.all([load('partials/top-bar.html'), load('partials/side-nav.html')]);
  app.innerHTML = `
    <div class="app-shell">
      ${topBar}
      <div class="app-shell__body">
        ${sideNav}
        <main class="app-shell__main" id="screen"></main>
      </div>
    </div>`;
  shellMounted = true;
}

function parseHash() {
  // #lead-details?id=43038567 → { name: 'lead-details', params: { id: '43038567' } }
  const [name, query = ''] = location.hash.slice(1).split('?');
  return { name, params: Object.fromEntries(new URLSearchParams(query)) };
}

async function render() {
  const { name, params } = parseHash();
  const routeName = routes[name] ? name : DEFAULT_ROUTE;
  const route = routes[routeName];
  try {
    const html = await load(route.template);
    let root;
    if (route.layout === 'app') {
      if (!shellMounted) await mountShell();
      root = document.getElementById('screen');
      document.querySelectorAll('.side-nav__item[data-nav]').forEach((a) => {
        const active = a.dataset.nav === route.nav;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    } else {
      shellMounted = false;
      root = app;
    }
    root.innerHTML = html;
    root.dataset.route = routeName;
    document.title = `${route.title} · RupeeQ LMS`;
    window.scrollTo(0, 0);
    route.init?.(root, params);
  } catch (err) {
    app.innerHTML = `<p class="b14" style="padding:24px">${err.message}. Open the prototype through a web server (GitHub Pages or VS Code Live Server), not by double-clicking the file.</p>`;
    shellMounted = false;
  }
}

export function navigate(name, params) {
  const q = params ? `?${new URLSearchParams(params)}` : '';
  location.hash = `${name}${q}`;
}

// Shell actions with no screen of their own yet
document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (action === 'notifications') showToast('You have no new notifications.');
  if (action === 'whats-new') showToast('What’s New isn’t designed yet.');
});

window.addEventListener('hashchange', render);
render();
