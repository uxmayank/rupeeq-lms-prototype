// Icons — fills every <span class="icon" data-icon="name"> with assets/icons/<name>.svg, inlined so
// it can be recoloured with CSS `color`. Runs automatically for anything added to the page.
const cache = new Map();

function load(name) {
  if (!cache.has(name)) {
    cache.set(name, fetch(`assets/icons/${name}.svg`)
      .then((r) => (r.ok ? r.text() : ''))
      .catch(() => ''));
  }
  return cache.get(name);
}

export async function hydrateIcons(root = document) {
  const els = root.querySelectorAll ? root.querySelectorAll('[data-icon]:not([data-icon-done])') : [];
  const list = root.matches?.('[data-icon]:not([data-icon-done])') ? [root, ...els] : [...els];
  await Promise.all(list.map(async (el) => {
    el.setAttribute('data-icon-done', '');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = await load(el.dataset.icon);
  }));
}

/** Change the icon on an element that was already filled. */
export function setIcon(el, name) {
  el.dataset.icon = name;
  el.removeAttribute('data-icon-done');
  hydrateIcons(el);
}

new MutationObserver((mutations) => {
  for (const m of mutations) {
    m.addedNodes.forEach((n) => { if (n.nodeType === 1) hydrateIcons(n); });
  }
}).observe(document.documentElement, { childList: true, subtree: true });

hydrateIcons();
