/* ============================================================
   Общая обвязка: header, footer, счётчик корзины, год, тосты.
   ============================================================ */

(function () {
  'use strict';

  const NAV = [
    { key: 'home',     href: 'index.html',    label: 'Главная' },
    { key: 'catalog',  href: 'catalog.html',  label: 'Каталог' },
    { key: 'delivery', href: 'delivery.html', label: 'Доставка' },
    { key: 'contacts', href: 'contacts.html', label: 'Контакты' }
  ];

  const TEL = '+79180655560';
  const MAX = (window.Cart && Cart.MAX_URL) || 'https://max.ru/';

  function headerHTML() {
    const active = document.body.dataset.page || '';
    const nav = NAV
      .map(n => `<a href="${n.href}"${n.key === active ? ' class="active"' : ''}>${n.label}</a>`)
      .join('');

    return `
      <header class="header">
        <div class="container header__in">
          <a class="brand" href="index.html">
            <span class="brand__icon">${ICONS.logo}</span>
            <span class="brand__text"><b>Доставка воды</b></span>
          </a>
          <nav class="nav" id="nav" aria-label="Основная навигация">${nav}</nav>
          <div class="header__actions">
            <a class="header__phone" href="tel:${TEL}">${ICONS.phone}<span>8-918-06-555-60</span></a>
            <a class="cart-btn" href="cart.html" aria-label="Корзина">
              ${ICONS.cart}
              <span class="cart-badge" data-cart-count hidden>0</span>
            </a>
            <button class="burger" id="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="nav">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>`;
  }

  function footerHTML() {
    // ... (остается без изменений) ...
    return `
      <footer class="footer">
        <div class="container footer__grid">
          <div class="footer__col">
            <div class="footer__brand">Доставка воды</div>
            <p>Питьевая вода с доставкой по Анапскому и Темрюкскому району. Работаем ежедневно с 08:00 до 20:00.</p>
          </div>
          <div class="footer__col">
            <div class="footer__title">Разделы</div>
            <a href="index.html">Главная</a>
            <a href="catalog.html">Каталог</a>
            <a href="delivery.html">Доставка и оплата</a>
            <a href="contacts.html">Контакты</a>
          </div>
          <div class="footer__col">
            <div class="footer__title">Контакты</div>
            <a href="tel:${TEL}">8-918-06-555-60</a>
            <span>ст. Старотитаровская,<br>пер. Юность, 13</span>
            <span>Ежедневно 08:00–20:00</span>
            <a href="${MAX}" target="_blank" rel="noopener">MAX</a>
          </div>
          <div class="footer__col">
            <div class="footer__title">Реквизиты</div>
            <span class="muted">ИП Стрижак Владимир Валентинович<br>ИНН 235206732330<br>ОГРНИП 31923750027047</span>
          </div>
        </div>
        <div class="container footer__bottom">
          <span>© <span data-year>2025</span> Доставка воды. Все права защищены.</span>
          <span>От 5 бутылок 19 л — доставка бесплатно</span>
        </div>
      </footer>
      <a class="call-fab" href="tel:${TEL}">${ICONS.phone}<span>Позвонить</span></a>`;
  }

  function mount() {
    const headerSlot = document.getElementById('site-header');
    const footerSlot = document.getElementById('site-footer');
    if (headerSlot) headerSlot.outerHTML = headerHTML();
    if (footerSlot) footerSlot.outerHTML = footerHTML();

    document.querySelectorAll('[data-icon]').forEach(el => {
      const key = el.dataset.icon;
      if (ICONS[key]) el.innerHTML = ICONS[key];
    });

    document.querySelectorAll('[data-year]').forEach(el => {
      el.textContent = new Date().getFullYear();
    });

    initBurger();
    initCartCount();
    initFeatured();
  }

  function initBurger() {
    // ... (без изменений) ...
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    if (!burger || !nav) return;
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function initCartCount() {
    // ... (без изменений) ...
    const badges = document.querySelectorAll('[data-cart-count]');
    if (!badges.length) return;

    function paint(withBump) {
      const count = Cart.count();
      badges.forEach(el => {
        el.textContent = count;
        el.hidden = count === 0;
        if (withBump && count > 0) {
          el.classList.remove('bump');
          void el.offsetWidth;
          el.classList.add('bump');
        }
      });
    }
    paint(false);
    window.addEventListener('cart:updated', () => paint(true));
  }

  function initFeatured() {
    const grid = document.querySelector('[data-featured]');
    if (!grid) return;
    
    // Популярные позиции: у товара задан порядковый номер featured (1, 2, 3...)
    const featuredProducts = window.PRODUCTS
      .filter(p => p.featured)
      .sort((a, b) => a.featured - b.featured)
      .slice(0, 6);

    grid.innerHTML = featuredProducts
      .map(p => productCardHTML(p))
      .join('');
  }

  /* ---------- ОБНОВЛЕННАЯ Карточка товара ---------- */
  function productCardHTML(p) {
    return `
      <article class="product-card" data-id="${p.id}">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        
        <div class="product-card__media">
          <img src="${getProductImage(p)}" alt="${p.name} ${p.desc}" loading="lazy">
        </div>
        
        <div class="product-card__body">
          <div class="product-card__cat">${p.category === 'water' ? 'Вода' : 'Оборудование'}</div>
          <h3 class="product-card__name">${p.name}</h3>
          <p class="product-card__desc">${p.desc || ''}</p>
        </div>
        
        <div class="product-card__foot">
          <div class="product-card__price">${p.price}<small>₽</small></div>
          
          <div class="product-card__controls">
            <div class="qty qty--card">
              <button type="button" data-qty-minus="${p.id}" aria-label="Уменьшить количество">-</button>
              <input type="text" value="1" data-qty-input="${p.id}" aria-label="Количество">
              <button type="button" data-qty-plus="${p.id}" aria-label="Увеличить количество">+</button>
            </div>
            <button class="btn btn--primary btn--sm btn--block" type="button" data-add="${p.id}">В корзину</button>
          </div>
        </div>
      </article>`;
  }

  /* ---------- Глобальная логика кликов ---------- */
  
  document.addEventListener('click', (e) => {
    // 1. Управление количеством (Минус)
    const btnMinus = e.target.closest('[data-qty-minus]');
    if (btnMinus) {
      const input = document.querySelector(`[data-qty-input="${btnMinus.dataset.qtyMinus}"]`);
      if (input) {
        let val = parseInt(input.value, 10) || 1;
        if (val > 1) input.value = val - 1;
      }
      return;
    }

    // 2. Управление количеством (Плюс)
    const btnPlus = e.target.closest('[data-qty-plus]');
    if (btnPlus) {
      const input = document.querySelector(`[data-qty-input="${btnPlus.dataset.qtyPlus}"]`);
      if (input) {
        let val = parseInt(input.value, 10) || 1;
        input.value = val + 1;
      }
      return;
    }

    // 3. Добавление в корзину (считываем введенное количество)
    const btnAdd = e.target.closest('[data-add]');
    if (btnAdd) {
      const id = btnAdd.dataset.add;
      const input = document.querySelector(`[data-qty-input="${id}"]`);
      let qty = 1;
      
      if (input) {
        qty = parseInt(input.value, 10);
        if (isNaN(qty) || qty < 1) qty = 1;
      }

      Cart.add(id, qty);
      showToast(`Добавлено в корзину: ${qty} шт.`);
      
      // Сбрасываем счетчик обратно на 1 после добавления
      if (input) input.value = 1;
    }
  });

  // Валидация ввода количества вручную
  document.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty-input]');
    if (input) {
      let val = parseInt(input.value, 10);
      if (isNaN(val) || val < 1) input.value = 1;
    }
  });

  function showToast(text) {
    // ... (без изменений) ...
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add('is-visible');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  window.productCardHTML = productCardHTML;
  window.showToast = showToast;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
