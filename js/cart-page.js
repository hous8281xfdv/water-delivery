/* ============================================================
   Страница корзины: рендер позиций, изменение количества, итоги.
   ============================================================ */

(function () {
  'use strict';

  const wrap = document.querySelector('[data-cart-items]');
  if (!wrap) return;

  const aside = document.querySelector('[data-cart-aside]');

  function itemHTML(item) {
    const p = item.product;
    return `
      <div class="cart-item" data-id="${p.id}">
        <div class="cart-item__media">
          <img src="${getProductImage(p)}" alt="${p.name}">
        </div>
        <div class="cart-item__info">
          <div class="cart-item__name">${p.name}</div>
          <div class="cart-item__desc">${p.desc || ''}</div>
          <div class="cart-item__price">${Cart.formatMoney(p.price)} за шт.</div>
        </div>
        <div class="cart-item__side">
          <button class="cart-item__remove" type="button" data-remove="${p.id}" aria-label="Удалить из корзины">${ICONS.trash}</button>
          <div class="qty">
            <button type="button" data-dec="${p.id}" aria-label="Уменьшить количество">${ICONS.minus}</button>
            <input type="text" inputmode="numeric" value="${item.qty}" data-qty="${p.id}" aria-label="Количество">
            <button type="button" data-inc="${p.id}" aria-label="Увеличить количество">${ICONS.plus}</button>
          </div>
          <div class="cart-item__total">${Cart.formatMoney(p.price * item.qty)}</div>
        </div>
      </div>`;
  }

  function emptyHTML() {
    return `
      <div class="cart-empty">
        <div class="cart-empty__icon">${ICONS.cart}</div>
        <h2>Корзина пуста</h2>
        <p>Добавьте воду и оборудование из каталога — оформим доставку в день заказа.</p>
        <a class="btn btn--primary btn--lg" href="catalog.html">Перейти в каталог</a>
      </div>`;
  }

  function paintSummary() {
    if (!aside) return;
    const items = Cart.items();
    const d = Cart.delivery();

    const subEl   = aside.querySelector('[data-cart-subtotal]');
    const delEl   = aside.querySelector('[data-cart-delivery]');
    const totEl   = aside.querySelector('[data-cart-total]');
    const noteEl  = aside.querySelector('[data-cart-note]');
    const ctaEl   = aside.querySelector('[data-cart-checkout]');

    if (subEl)  subEl.textContent  = Cart.formatMoney(Cart.subtotal());
    if (delEl)  delEl.textContent  = items.length
      ? (d.amount === 0 ? 'Бесплатно' : 'Уточнит менеджер')
      : '—';
    if (totEl)  totEl.textContent  = Cart.formatMoney(Cart.total());
    if (noteEl) noteEl.textContent = d.note || '';
    if (ctaEl)  ctaEl.hidden = items.length === 0;
  }

  function render() {
    const items = Cart.items();

    if (!items.length) {
      wrap.innerHTML = emptyHTML();
      if (aside) aside.hidden = true;
      return;
    }

    if (aside) aside.hidden = false;
    wrap.innerHTML = items.map(itemHTML).join('');
    paintSummary();
  }

  /* ---------- События ---------- */

  wrap.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    const rem = e.target.closest('[data-remove]');
    const items = Cart.items();

    if (inc) {
      const item = items.find(i => i.product.id === inc.dataset.inc);
      if (item) Cart.setQty(item.product.id, item.qty + 1);
    } else if (dec) {
      const item = items.find(i => i.product.id === dec.dataset.dec);
      if (item) Cart.setQty(item.product.id, Math.max(1, item.qty - 1));
    } else if (rem) {
      Cart.remove(rem.dataset.remove);
    }
  });

  wrap.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty]');
    if (!input) return;
    const qty = parseInt(input.value, 10);
    Cart.setQty(input.dataset.qty, isNaN(qty) ? 0 : qty);
  });

  if (aside) {
    const clearBtn = aside.querySelector('[data-cart-clear]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (confirm('Очистить корзину?')) Cart.clear();
      });
    }
  }

  window.addEventListener('cart:updated', render);
  render();
})();
