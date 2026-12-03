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
import { initNotifications } from './components/notifications.js';
import { initProfile } from './components/profile.js';
import initLogin from './screens/login.js';
import initDashboard from './screens/dashboard.js';
import initTeamLeads from './screens/team-leads.js';
import initLeadDetails from './screens/lead-details.js';
import initAppointments from './screens/appointments.js';
import initFollowUps from './screens/follow-ups.js';
import initTeamStb from './screens/team-stb.js';
import initTeamDnd from './screens/team-dnd.js';
import initFaqs from './screens/faqs.js';
import initScripts from './screens/scripts.js';
import initTeamPerformance from './screens/team-performance.js';

export const routes = {
  login:          { title: 'Login',            template: 'screens/login.html',        init: initLogin,        layout: 'blank' },
  dashboard:      { title: 'Dashboard',        template: 'screens/dashboard.html',    init: initDashboard,    layout: 'app', nav: 'dashboard' },
  'team-leads':   { title: 'My Team Leads',    template: 'screens/team-leads.html',   init: initTeamLeads,    layout: 'app', nav: 'team-leads' },
  'lead-details': { title: 'Lead Details',     template: 'screens/lead-details.html', init: initLeadDetails,  layout: 'app', nav: 'team-leads' },
  appointments:   { title: 'Appointments',     template: 'screens/appointments.html', init: initAppointments, layout: 'app', nav: 'appointments' },
  'follow-ups':   { title: 'Follow ups',       template: 'screens/follow-ups.html',   init: initFollowUps,    layout: 'app', nav: 'follow-ups' },
  'team-stb':     { title: 'Bank Added',       template: 'screens/team-stb.html',     init: initTeamStb,      layout: 'app', nav: 'team-stb' },
  'team-dnd':     { title: 'Team DND',         template: 'screens/team-dnd.html',     init: initTeamDnd,      layout: 'app', nav: 'team-dnd' },
  faqs:           { title: 'FAQs',             template: 'screens/faqs.html',         init: initFaqs,         layout: 'app', nav: 'faqs' },
  scripts:        { title: 'Script',           template: 'screens/scripts.html',      init: initScripts,      layout: 'app', nav: 'scripts' },
  'team-performance': { title: 'Team Performance', template: 'screens/team-performance.html', init: initTeamPerformance, layout: 'app', nav: 'team-performance' },
};

// Features: modals opened from any screen by an element with data-feature="<name>".
// Each module in js/features/ exports open(context). Loaded on first use.
const features = {
  'call-analysis':    () => import('./features/call-analysis.js'),
  'obligation-sheet': () => import('./features/obligation-sheet.js'),
  'create-lead':      () => import('./features/create-lead.js'),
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
  delete app.dataset.route;
  initNotifications(app);
  initProfile(app);
  shellMounted = true;
}

// ---------- Sign-in state (prototype only) ----------
// sessionStorage = until the tab closes; localStorage when "Keep me signed in" is ticked.
const AUTH_KEY = 'rupeeq-lms-signed-in';
const store = (fn) => { try { return fn(); } catch { return null; } };

export function isSignedIn() {
  return store(() => sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY)) === '1';
}
export function signIn(remember = false) {
  store(() => (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, '1'));
}
export function signOut() {
  store(() => { sessionStorage.removeItem(AUTH_KEY); localStorage.removeItem(AUTH_KEY); });
}

function parseHash() {
  // #lead-details?id=43038567 → { name: 'lead-details', params: { id: '43038567' } }
  const [name, query = ''] = location.hash.slice(1).split('?');
  return { name, params: Object.fromEntries(new URLSearchParams(query)) };
}

// The page you came from, so a screen's back button can return there.
let currentHash = '';
export let previousHash = '';

async function render() {
  if (location.hash !== currentHash) { previousHash = currentHash; currentHash = location.hash; }
  const { name, params } = parseHash();
  let routeName = routes[name] ? name : DEFAULT_ROUTE;
  // Inner pages need a sign-in; the login page signs you out.
  if (routes[routeName].layout === 'app' && !isSignedIn()) routeName = 'login';
  if (routeName === 'login') signOut();
  if (routeName !== name && location.hash.slice(1) !== routeName) history.replaceState(null, '', `#${routeName}`);
  const route = routes[routeName];
  let root;
  try {
    const html = await load(route.template);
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
  } catch (err) {
    // The page's HTML couldn't be fetched (offline, or opened as a local file).
    const local = location.protocol === 'file:';
    app.innerHTML = `
      <div class="empty-state">
        <h1 class="h20">This page couldn’t load</h1>
        <p class="b14">${local
          ? 'Open the prototype through a web server (GitHub Pages or VS Code Live Server), not by double-clicking the file.'
          : 'Check your connection, then reload the page.'}</p>
        <button class="btn btn--secondary" type="button" onclick="location.reload()">Reload</button>
      </div>`;
    shellMounted = false;
    console.error(err);
    return;
  }
  // A bug in one screen's script shouldn't blank the page: log it and keep what rendered.
  try {
    route.init?.(root, params);
  } catch (err) {
    console.error(`Screen "${routeName}" failed to start:`, err);
    showToast('Part of this page didn’t load. Reload the page to try again.');
  }
}

export function navigate(name, params) {
  const q = params ? `?${new URLSearchParams(params)}` : '';
  location.hash = `${name}${q}`;
}

// Shell actions with no screen of their own yet
document.addEventListener('click', async (e) => {
  const feature = e.target.closest('[data-feature]');
  if (feature && features[feature.dataset.feature]) {
    e.preventDefault();
    const { params } = parseHash();
    const mod = await features[feature.dataset.feature]();
    const name = document.querySelector('[data-lead-name]')?.dataset.leadName
      || document.querySelector('.page-header__title, h1')?.textContent.trim();
    mod.open({ leadId: params.id, name });
    return;
  }
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (action === 'whats-new') showToast('What’s New isn’t designed yet.');
});

window.addEventListener('hashchange', render);
render();
