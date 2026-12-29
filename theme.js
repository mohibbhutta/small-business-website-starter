/* Resolve preference before styles load, without requiring localStorage. */
(() => {
  const choices = new Set(['light', 'dark', 'system']);
  let preference = 'system';
  try {
    const saved = localStorage.getItem('fieldwork.theme');
    if (choices.has(saved)) preference = saved;
  } catch { /* Private browsing or restricted storage. */ }
  document.documentElement.dataset.theme = preference;
})();
