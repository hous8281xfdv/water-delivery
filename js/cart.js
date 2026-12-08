/* ============================================================
   Корзина на localStorage. Никакого бэкенда.
   ============================================================ */

(function (global) {
  'use strict';

  const KEY = 'dw_cart_v1';
  // TODO: вставьте ссылку на ваш MAX (профиль или канал), например https://max.ru/u/xxxxxxxx
  const MAX_URL = 'https://max.ru/';
  const FREE_DELIVERY_19L = 5;

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      const obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function write(obj) {
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {}
    emit();
  }

  function emit() {
    global.dispatchEvent(new CustomEvent('cart:updated'));
  }

  const Cart = {
    MAX_URL,

    items() {
      const raw = read();
      return Object.keys(raw)
        .map((id) => {
          const product = global.findProduct(id);
          const qty = Number(raw[id]) || 0;
          return product && qty > 0 ? { product, qty } : null;
        })
        .filter(Boolean);
    },

    count() {
      return this.items().reduce((sum, i) => sum + i.qty, 0);
    },

    count19l() {
      return this.items().reduce((sum, i) => sum + (i.product.is19l ? i.qty : 0), 0);
    },

    subtotal() {
      return this.items().reduce((sum, i) => sum + i.product.price * i.qty, 0);
    },

    delivery() {
      const items = this.items();
      if (!items.length) return { amount: 0, free: true, note: '' };
      if (this.count19l() >= FREE_DELIVERY_19L) {
        return { amount: 0, free: true, note: 'Бесплатно от 5 бутылок 19 л' };
      }
      return { amount: null, free: false, note: 'Стоимость доставки уточнит менеджер при подтверждении' };
    },

    total() {
      const d = this.delivery();
      return this.subtotal() + (d.amount || 0);
    },

    add(id, qty) {
      if (!global.findProduct(id)) return;
      qty = Math.max(1, Math.floor(Number(qty) || 1));
      const raw = read();
      raw[id] = (Number(raw[id]) || 0) + qty;
      write(raw);
    },

    setQty(id, qty) {
      qty = Math.max(0, Math.floor(Number(qty) || 0));
      const raw = read();
      if (qty === 0) delete raw[id];
      else raw[id] = qty;
      write(raw);
    },

    remove(id) {
      const raw = read();
      delete raw[id];
      write(raw);
    },

    clear() {
      write({});
    },

    formatMoney(n) {
      return new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';
    }
  };

  global.addEventListener('storage', (e) => {
    if (e.key === KEY) emit();
  });

  global.Cart = Cart;
})(window);
