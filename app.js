/* Framework-free interactions; all user data is processed locally. */
'use strict';
const SERVICES = ['Website design', 'Brand refresh', 'Digital presence', 'Other'];

function makeInquiryDraft({name, email, service, message}) {
  const values = [name, email, service, message].map(value => String(value ?? '').trim());
  if (values.some(value => !value)) throw new Error('Fill in every field.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[1])) throw new Error('Enter a valid email address.');
  if (!SERVICES.includes(values[2])) throw new Error('Choose a listed service.');
  if (values[0].length > 80 || values[1].length > 150 || values[3].length > 1200) throw new Error('One or more fields exceed the length limit.');
  return `Project inquiry\n\nName: ${values[0]}\nEmail: ${values[1]}\nService: ${values[2]}\n\nProject details:\n${values[3]}`;
}
function matchesCategory(category, selected) {
  return selected === 'all' || category === selected;
}
function normalizeTheme(value) {
  return ['system', 'light', 'dark'].includes(value) ? value : 'system';
}
function initSite() {
  const all = (selector) => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  theme.value = normalizeTheme(root.dataset.theme);
  theme.addEventListener('change', () => {
    root.dataset.theme = normalizeTheme(theme.value);
    try { localStorage.setItem('fieldwork.theme', root.dataset.theme); } catch {}
  });

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const mobile = matchMedia('(max-width: 820px)');
  function setMenu(open = false) {
    const collapsed = mobile.matches && !open;
    nav.hidden = collapsed;
    menu.hidden = !mobile.matches;
    menu.setAttribute('aria-expanded', String(!collapsed && mobile.matches));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  setMenu();
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  mobile.addEventListener('change', () => setMenu());
  all('#main-nav a').forEach(link => link.addEventListener('click', () => setMenu()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(); menu.focus();
    }
  });

  const filters = all('.filter');
  const cards = all('.project-card');
  const filterStatus = document.querySelector('#filter-status');
  filters.forEach(button => button.addEventListener('click', () => {
    const selection = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    cards.forEach(card => { card.hidden = !matchesCategory(card.dataset.category, selection); });
    const count = cards.filter(card => !card.hidden).length;
    filterStatus.textContent = `${count} concept${count === 1 ? '' : 's'} shown.`;
  }));

  const form = document.querySelector('#inquiry-form');
  const service = document.querySelector('#service');
  const status = document.querySelector('#form-status');
  const panel = document.querySelector('#draft-panel');
  const draft = document.querySelector('#draft');
  all('[data-service]').forEach(link => link.addEventListener('click', () => {
    service.value = link.dataset.service; panel.hidden = true; status.textContent = '';
  }));
  form.addEventListener('input', () => { panel.hidden = true; status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      draft.value = makeInquiryDraft(Object.fromEntries(new FormData(form)));
      panel.hidden = false;
      status.textContent = 'Draft ready. Nothing has been sent.';
      draft.focus();
    } catch (error) {
      panel.hidden = true;
      status.textContent = error.message;
    }
  });

  document.querySelector('#copy-draft').addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Draft copied to your clipboard.';
    } catch {
      draft.focus(); draft.select();
      status.textContent = 'Select and copy the draft manually (Ctrl+C or Cmd+C).';
    }
  });
  // Enable only after the local-only submit handler is attached.
  document.querySelector('#inquiry-fields').disabled = false;
}
if (typeof document !== 'undefined') initSite();
if (typeof module !== 'undefined' && module.exports) module.exports = { makeInquiryDraft, matchesCategory, normalizeTheme };
