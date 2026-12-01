// "View All" for list pages (Figma: My Team Leads - Loans View All, 201:65028).
// Adds a "View All →" link to the table card header. With ?view=all the page goes full width:
// side nav, page header and KPI cards are hidden (css/components/view-all.css) and the link becomes "Go Back".
//   initViewAll(root, 'appointments', params)

export function initViewAll(root, route, params = {}) {
  const page = root.firstElementChild;
  const header = root.querySelector('section.card > .card__header');
  if (!page || !header) return false;
  const all = params.view === 'all';
  const link = document.createElement('a');
  link.className = 'btn btn--tertiary a12 view-all-link';
  link.href = all ? `#${route}` : `#${route}?view=all`;
  link.innerHTML = `<span>${all ? 'Go Back' : 'View All'}</span><span class="icon icon--16" data-icon="arrow-right"></span>`;
  header.append(link);
  page.classList.toggle('is-view-all', all);
  return all;
}
