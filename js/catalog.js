/* ============================================================
   Страница каталога: фильтр по категориям + рендер сетки.
   ============================================================ */

(function () {
  'use strict';

  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const emptyEl = document.querySelector('[data-catalog-empty]');
  let filter = 'all';

  function render() {
    const items = window.PRODUCTS.filter(p => filter === 'all' || p.category === filter);
    grid.innerHTML = items.map(p => window.productCardHTML(p)).join('');
    if (emptyEl) emptyEl.hidden = items.length > 0;
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      filter = tab.dataset.filter;
      render();
    });
  });

  render();
})();
