const PRODUCTS = [
  {
    id: 'lotos-19',
    category: 'water',
    catLabel: 'Наш продукт',
    badge: '№1 Лотос',
    name: 'Вода «Лотос» 19 л',
    desc: 'Наша фирменная питьевая вода для дома и офиса',
    price: 100,
    unit: '₽',
    img: 'images/lotos-19.webp'
  },
  {
    id: 'lotos-5',
    category: 'water',
    catLabel: 'Вода',
    badge: '',
    name: 'Вода «Лотос» 5 л',
    desc: 'Удобный формат питьевой воды для дома и поездок',
    price: 55,
    unit: '₽',
    img: 'images/lotos-5.webp'
  },
  {
    id: 'prirodny-10',
    category: 'water',
    catLabel: 'Вода',
    badge: '',
    name: 'Природный источник 10 л',
    desc: 'Питьевая вода в бутыли 10 литров',
    price: 130,
    unit: '₽',
    img: 'images/prirod-10.webp'
  },
  {
    id: 'arhyz-19',
    category: 'water',
    catLabel: 'Вода',
    badge: '',
    name: 'Архыз 19 л',
    desc: 'Горная питьевая вода в бутыли 19 литров',
    price: 295,
    unit: '₽',
    img: 'images/arhyz.webp'
  },
  {
    id: 'elbrusinka-19',
    category: 'water',
    catLabel: 'Вода',
    badge: '',
    name: 'Эльбрусинка 19 л',
    desc: 'Питьевая вода в бутыли 19 литров',
    price: 270,
    unit: '₽',
    img: 'images/elbrusinka.webp'
  },
  {
    id: 'pompa-mech',
    category: 'pumps',
    catLabel: 'Помпы и пробки',
    badge: '',
    name: 'Помпа обыч. (механическая ПАРМА)',
    desc: 'Механическая помпа для бутыли 19 л',
    price: 350,
    unit: '₽',
    img: 'images/pompa-mech-parma.webp'
  },
  {
    id: 'probka-el',
    category: 'pumps',
    catLabel: 'Помпы и пробки',
    badge: '',
    name: 'Пробка электро',
    desc: 'Электрическая пробка-помпа для подачи воды',
    price: 550,
    unit: '₽',
    img: 'images/pompa-el-550.webp'
  },
  {
    id: 'pompa-el',
    category: 'pumps',
    catLabel: 'Помпы и пробки',
    badge: '',
    name: 'Помпа электро',
    desc: 'Электрическая помпа для бутылей',
    price: 600,
    unit: '₽',
    img: 'images/pompa-el-600.webp'
  }
];

const STORAGE_KEY = 'lotos_cart_v2';
let cart = loadCart();
let activeCategory = 'all';

const productGrid = document.getElementById('productGrid');
const catalogCount = document.getElementById('catalogCount');
const tabsContainer = document.getElementById('categoryTabs');
const cartBadge = document.getElementById('cartBadge');
const toastEl = document.getElementById('toast');

// Бургер и навигация
const burgerBtn = document.getElementById('burgerBtn');
const navEl = document.getElementById('nav');

burgerBtn?.addEventListener('click', () => {
  const isOpen = navEl.classList.toggle('is-open');
  burgerBtn.classList.toggle('is-open', isOpen);
  burgerBtn.setAttribute('aria-expanded', String(isOpen));
});

navEl?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navEl.classList.remove('is-open');
    burgerBtn.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  });
});

// Toast
let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2400);
}

// Корзина
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  updateBadge();
}

function updateBadge(bump = false) {
  const totalQty = Object.values(cart).reduce((sum, n) => sum + n, 0);
  cartBadge.textContent = totalQty;
  if (bump) {
    cartBadge.classList.remove('bump');
    void cartBadge.offsetWidth;
    cartBadge.classList.add('bump');
  }
}

function addToCart(productId, qty = 1) {
  const safeQty = Math.max(1, parseInt(qty, 10) || 1);
  cart[productId] = (cart[productId] || 0) + safeQty;
  saveCart();
  updateBadge(true);
  const prod = PRODUCTS.find((p) => p.id === productId);
  showToast(`Добавлено: ${prod ? prod.name : 'позиция'} (${safeQty} шт.)`);
}

function pluralizePositions(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'позиция';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'позиции';
  return 'позиций';
}

function renderProducts() {
  const filtered = activeCategory === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === activeCategory);

  catalogCount.textContent = `Показано: ${filtered.length} ${pluralizePositions(filtered.length)}`;

  if (!filtered.length) {
    productGrid.innerHTML = `<div class="catalog-empty">В этой категории пока нет позиций.</div>`;
    return;
  }

  productGrid.innerHTML = filtered.map((p) => `
    <article class="product-card" data-id="${p.id}">
      ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      <div class="product-card__media">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="product-card__body">
        <div class="product-card__cat">${p.catLabel}</div>
        <h3 class="product-card__name">${p.name}</h3>
        <p class="product-card__desc">${p.desc}</p>
      </div>
      <div class="product-card__foot">
        <div class="product-card__price">${p.price.toLocaleString('ru-RU')} <small>${p.unit}</small></div>
        <div class="product-card__controls">
          <div class="qty qty--card">
            <button type="button" class="qty-dec" aria-label="Уменьшить">−</button>
            <input type="number" class="qty-input" value="1" min="1" max="99" aria-label="Количество" />
            <button type="button" class="qty-inc" aria-label="Увеличить">+</button>
          </div>
          <button type="button" class="btn btn--primary btn--sm add-btn">В корзину</button>
        </div>
      </div>
    </article>
  `).join('');
}

productGrid?.addEventListener('click', (e) => {
  const card = e.target.closest('.product-card');
  if (!card) return;
  const id = card.dataset.id;
  const input = card.querySelector('.qty-input');
  let val = Math.max(1, parseInt(input.value, 10) || 1);

  if (e.target.closest('.qty-dec')) {
    val = Math.max(1, val - 1);
    input.value = val;
  } else if (e.target.closest('.qty-inc')) {
    val = Math.min(99, val + 1);
    input.value = val;
  } else if (e.target.closest('.add-btn')) {
    addToCart(id, val);
    input.value = 1;
  }
});

tabsContainer?.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  tabsContainer.querySelectorAll('.tab').forEach((t) => t.classList.remove('is-active'));
  tab.classList.add('is-active');
  activeCategory = tab.dataset.category;
  renderProducts();
});

// Модалка корзины и оформления
const cartDrawer = document.getElementById('cartDrawer');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartTotalsBlock = document.getElementById('cartTotalsBlock');
const checkoutFormWrap = document.getElementById('checkoutFormWrap');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutSuccess = document.getElementById('checkoutSuccess');
const goCheckoutBtn = document.getElementById('goCheckoutBtn');
const backToCartBtn = document.getElementById('backToCartBtn');
const clearCartBtn = document.getElementById('clearCartBtn');
const newOrderBtn = document.getElementById('newOrderBtn');
const drawerTitle = document.getElementById('drawerTitle');

function openDrawer() {
  checkoutSuccess.hidden = true;
  checkoutFormWrap.hidden = true;
  cartItemsContainer.hidden = false;
  cartTotalsBlock.hidden = false;
  drawerTitle.textContent = 'Корзина';
  renderCart();
  cartDrawer.hidden = false;
}

function closeDrawer() {
  cartDrawer.hidden = true;
}

openCartBtn?.addEventListener('click', openDrawer);
closeCartBtn?.addEventListener('click', closeDrawer);
cartDrawer?.addEventListener('click', (e) => {
  if (e.target === cartDrawer) closeDrawer();
});

function renderCart() {
  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);

  if (!entries.length) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty__icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </div>
        <h2>Корзина пока пуста</h2>
        <p>Добавьте воду «Лотос» или другие позиции, чтобы оформить заказ.</p>
        <button type="button" class="btn btn--primary" id="emptyGoCatalog">К популярным позициям</button>
      </div>
    `;
    cartTotalsBlock.hidden = true;
    document.getElementById('emptyGoCatalog')?.addEventListener('click', () => {
      closeDrawer();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  cartTotalsBlock.hidden = false;
  let subtotal = 0;

  cartItemsContainer.innerHTML = entries.map(([id, qty]) => {
    const p = PRODUCTS.find((item) => item.id === id);
    if (!p) return '';
    const sum = p.price * qty;
    subtotal += sum;

    return `
      <div class="cart-item" data-id="${p.id}">
        <div class="cart-item__media">
          <img src="${p.img}" alt="${p.name}" />
        </div>
        <div>
          <div class="cart-item__name">${p.name}</div>
          <div class="cart-item__desc">${p.desc}</div>
          <div class="cart-item__price">${p.price.toLocaleString('ru-RU')} ₽ за шт.</div>
        </div>
        <div class="cart-item__side">
          <div class="cart-item__total">${sum.toLocaleString('ru-RU')} ₽</div>
          <div class="qty">
            <button type="button" class="cart-dec" aria-label="Уменьшить">−</button>
            <input type="number" class="cart-qty-input" value="${qty}" min="1" max="99" aria-label="Количество" />
            <button type="button" class="cart-inc" aria-label="Увеличить">+</button>
          </div>
          <button type="button" class="cart-item__remove" aria-label="Удалить позицию">×</button>
        </div>
      </div>
    `;
  }).join('');

  const delivery = subtotal >= 600 ? 0 : 150;
  const total = subtotal + delivery;

  document.getElementById('subtotalPrice').textContent = `${subtotal.toLocaleString('ru-RU')} ₽`;
  document.getElementById('deliveryPrice').textContent = delivery === 0 ? 'Бесплатно' : `${delivery} ₽`;
  document.getElementById('totalPrice').textContent = `${total.toLocaleString('ru-RU')} ₽`;
}

cartItemsContainer?.addEventListener('click', (e) => {
  const item = e.target.closest('.cart-item');
  if (!item) return;
  const id = item.dataset.id;
  const current = cart[id] || 1;

  if (e.target.closest('.cart-dec')) {
    if (current > 1) cart[id] = current - 1;
    else delete cart[id];
  } else if (e.target.closest('.cart-inc')) {
    cart[id] = Math.min(99, current + 1);
  } else if (e.target.closest('.cart-item__remove')) {
    delete cart[id];
  } else {
    return;
  }

  saveCart();
  renderCart();
});

cartItemsContainer?.addEventListener('change', (e) => {
  if (!e.target.classList.contains('cart-qty-input')) return;
  const item = e.target.closest('.cart-item');
  if (!item) return;
  const id = item.dataset.id;
  const val = Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 1));
  cart[id] = val;
  saveCart();
  renderCart();
});

clearCartBtn?.addEventListener('click', () => {
  cart = {};
  saveCart();
  renderCart();
  showToast('Корзина очищена');
});

goCheckoutBtn?.addEventListener('click', () => {
  cartItemsContainer.hidden = true;
  cartTotalsBlock.hidden = true;
  checkoutFormWrap.hidden = false;
  drawerTitle.textContent = 'Оформление заказа';
});

backToCartBtn?.addEventListener('click', () => {
  checkoutFormWrap.hidden = true;
  cartItemsContainer.hidden = false;
  cartTotalsBlock.hidden = false;
  drawerTitle.textContent = 'Корзина';
});

checkoutForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  let valid = true;

  ['clientName', 'clientPhone', 'clientAddress'].forEach((fieldId) => {
    const input = document.getElementById(fieldId);
    const field = input.closest('.field');
    if (!input.value.trim()) {
      field.classList.add('has-error');
      valid = false;
    } else {
      field.classList.remove('has-error');
    }
  });

  if (!valid) return;

  const slot = checkoutForm.querySelector('input[name="slot"]:checked')?.value || 'в течение дня';
  const name = document.getElementById('clientName').value.trim();
  const address = document.getElementById('clientAddress').value.trim();

  document.getElementById('successSummaryText').textContent =
    `${name}, заявка на адрес «${address}» (интервал ${slot}) принята. Скоро свяжемся с вами.`;

  cart = {};
  saveCart();
  checkoutFormWrap.hidden = true;
  checkoutSuccess.hidden = false;
  drawerTitle.textContent = 'Готово';
  showToast('Заказ оформлен');
});

newOrderBtn?.addEventListener('click', () => {
  closeDrawer();
  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
});

updateBadge();
renderProducts();
