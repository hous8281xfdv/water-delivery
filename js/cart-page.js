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
        <p>Добавьте воду и оборудование из каталога — оформим заказ и согласуем детали с менеджером.</p>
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
    if (delEl)  delEl.textContent  = items.length ? 'Индивидуально с менеджером' : '—';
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

  wrap.addEventListener('click', (e) => {
    const incBtn = e.target.closest('[data-inc]');
    if (incBtn) {
      const id = incBtn.dataset.inc;
      const item = Cart.items().find(i => i.product.id === id);
      if (item) Cart.setQty(id, item.qty + 1);
      return;
    }

    const decBtn = e.target.closest('[data-dec]');
    if (decBtn) {
      const id = decBtn.dataset.dec;
      const item = Cart.items().find(i => i.product.id === id);
      if (item) Cart.setQty(id, Math.max(1, item.qty - 1));
      return;
    }

    const remBtn = e.target.closest('[data-remove]');
    if (remBtn) {
      Cart.remove(remBtn.dataset.remove);
    }
  });

  wrap.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty]');
    if (!input) return;
    const id = input.dataset.qty;
    const val = parseInt(input.value, 10);
    Cart.setQty(id, isNaN(val) || val < 1 ? 1 : val);
  });

  if (aside) {
    aside.addEventListener('click', (e) => {
      if (e.target.closest('[data-cart-clear]')) {
        Cart.clear();
      }
    });
  }

  window.addEventListener('cart:updated', render);
  render();
})();
