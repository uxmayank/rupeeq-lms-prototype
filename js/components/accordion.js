// Accordion — wires every [data-accordion] inside root. data-accordion="single" keeps one section open.
// Triggers are .accordion__trigger with aria-controls pointing at their .accordion__panel.
// Fires `accordion:toggle` (bubbles) on the .accordion with { item, open }.

export function setAccordionItem(trigger, open) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.setAttribute('aria-expanded', String(open));
  if (panel) panel.hidden = !open;
}

export function initAccordions(root) {
  root.querySelectorAll('[data-accordion]').forEach((acc) => {
    acc.addEventListener('click', (e) => {
      const trigger = e.target.closest('.accordion__trigger');
      if (!trigger || !acc.contains(trigger)) return;
      const open = trigger.getAttribute('aria-expanded') !== 'true';
      if (open && acc.dataset.accordion === 'single') {
        acc.querySelectorAll('.accordion__trigger[aria-expanded="true"]').forEach((t) => setAccordionItem(t, false));
      }
      setAccordionItem(trigger, open);
      acc.dispatchEvent(new CustomEvent('accordion:toggle', { bubbles: true, detail: { item: trigger.closest('.accordion__item'), open } }));
    });
  });
}
