// App shell: hash router that loads screens/<name>.html into #app and runs its script.
// To add a screen: create screens/<name>.html, css/screens/<name>.css (link it in index.html)
// and js/screens/<name>.js (export default function init(root) {}), then register it below.
import initLogin from './screens/login.js';

const routes = {
  login: { template: 'screens/login.html', init: initLogin, title: 'Login' },
};
const DEFAULT_ROUTE = 'login';

const app = document.getElementById('app');
const templateCache = new Map();

async function loadTemplate(path) {
  if (!templateCache.has(path)) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
    templateCache.set(path, await res.text());
  }
  return templateCache.get(path);
}

async function render() {
  const name = location.hash.slice(1);
  const route = routes[name] || routes[DEFAULT_ROUTE];
  try {
    app.innerHTML = await loadTemplate(route.template);
    document.title = `${route.title} · RupeeQ LMS`;
    window.scrollTo(0, 0);
    route.init?.(app);
  } catch (err) {
    app.innerHTML = `<p class="b14" style="padding:24px">${err.message}. Open the prototype through a web server (GitHub Pages or VS Code Live Server), not by double-clicking the file.</p>`;
  }
}

export function navigate(name) {
  location.hash = name;
}

window.addEventListener('hashchange', render);
render();
