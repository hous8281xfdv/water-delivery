/* ============================================================
   Оформление заказа без бэкенда: формируем текст заказа и открываем MAX.
   ============================================================ */

(function () {
  'use strict';

  const root = document.querySelector('[data-checkout]');
  if (!root) return;

  const TIME_SLOTS = ['08:00 – 12:00', '12:00 – 16:00', '16:00 – 20:00', 'Как можно быстрее'];

  /* ---------- Пустая корзина ---------- */

  if (!Cart.items().length) {
    root.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty__icon">${ICONS.cart}</div>
        <h2>Корзина пуста</h2>
        <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
        <a class="btn btn--primary btn--lg" href="catalog.html">Перейти в каталог</a>
      </div>`;
    return;
  }

  /* ---------- Разметка ---------- */

  function summaryHTML() {
    const items = Cart.items();
    const d = Cart.delivery();

    const lines = items.map(i => `
      <div class="checkout-line">
        <span class="checkout-line__name">${i.product.name}<small>${i.product.desc || ''}</small></span>
        <span class="checkout-line__qty">× ${i.qty}</span>
        <span class="checkout-line__sum">${Cart.formatMoney(i.product.price * i.qty)}</span>
      </div>`).join('');

    return `
      <aside class="cart-aside">
        <div class="cart-summary">
          <h2 class="cart-summary__title">Ваш заказ</h2>
          <div class="checkout-lines">${lines}</div>
          <div class="cart-summary__row"><span>Товары</span><span>${Cart.formatMoney(Cart.subtotal())}</span></div>
          <div class="cart-summary__row"><span>Доставка</span><span>${d.amount === 0 ? 'Бесплатно' : 'Уточнит менеджер'}</span></div>
          <div class="cart-summary__row cart-summary__row--total"><span>Всего</span><span>${Cart.formatMoney(Cart.total())}</span></div>
          <p class="cart-summary__note">${d.note || ''}</p>
          <a class="cart-summary__edit" href="cart.html">Изменить состав</a>
        </div>
      </aside>`;
  }

  const today = new Date().toISOString().slice(0, 10);

  root.innerHTML = `
    <form class="checkout" novalidate>
      <div class="checkout-form">

        <fieldset class="fieldset">
          <legend class="fieldset__title">Способ получения</legend>
          <div class="chips">
            <label class="chip"><input type="radio" name="deliveryType" value="delivery" checked><span>Доставка</span></label>
            <label class="chip"><input type="radio" name="deliveryType" value="pickup"><span>Самовывоз</span></label>
          </div>
          <p class="fieldset__hint" data-pickup-hint hidden>Самовывоз: Темрюкский район, ст. Старотитаровская, пер. Юность, 13. Ежедневно 08:00–20:00.</p>
        </fieldset>

        <fieldset class="fieldset">
          <legend class="fieldset__title">Контактные данные</legend>
          <div class="field" data-field="name">
            <label class="field__label" for="f-name">Имя <span class="field__req">*</span></label>
            <input class="field__input" id="f-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться">
            <span class="field__error">Укажите имя</span>
          </div>
          <div class="field" data-field="phone">
            <label class="field__label" for="f-phone">Телефон <span class="field__req">*</span></label>
            <input class="field__input" id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__">
            <span class="field__error">Укажите корректный телефон</span>
          </div>
        </fieldset>

        <fieldset class="fieldset" data-delivery-fields>
          <legend class="fieldset__title">Адрес доставки</legend>
          <div class="field field--wide" data-field="address">
            <label class="field__label" for="f-address">Адрес <span class="field__req">*</span></label>
            <input class="field__input" id="f-address" name="address" type="text" autocomplete="street-address" placeholder="Населённый пункт, улица, дом, квартира">
            <span class="field__error">Укажите адрес доставки</span>
          </div>
          <div class="field-row">
            <div class="field">
              <label class="field__label" for="f-date">Дата</label>
              <input class="field__input" id="f-date" name="date" type="date" min="${today}" value="${today}">
            </div>
            <div class="field">
              <label class="field__label" for="f-time">Время</label>
              <select class="field__input" id="f-time" name="time">
                ${TIME_SLOTS.map(t => `<option>${t}</option>`).join('')}
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset class="fieldset">
          <legend class="fieldset__title">Оплата</legend>
          <div class="chips">
            <label class="chip"><input type="radio" name="payment" value="Наличными" checked><span>Наличными</span></label>
            <label class="chip"><input type="radio" name="payment" value="Переводом"><span>Переводом</span></label>
          </div>
        </fieldset>

        <fieldset class="fieldset">
          <legend class="fieldset__title">Комментарий</legend>
          <div class="field">
            <textarea class="field__input" name="comment" rows="3" placeholder="Например: код домофона, этаж, пожелания по времени"></textarea>
          </div>
        </fieldset>

        <div class="checkout-actions">
          <button class="btn btn--primary btn--lg btn--block" type="submit">Отправить заказ в MAX</button>
          <p class="checkout-actions__hint">Нажимая кнопку, вы подтверждаете заказ. Менеджер свяжется с вами для подтверждения.</p>
        </div>
      </div>

      ${summaryHTML()}
    </form>`;

  /* ---------- Логика ---------- */

  const form = root.querySelector('form');
  const deliveryFields = form.querySelector('[data-delivery-fields]');
  const pickupHint = form.querySelector('[data-pickup-hint]');
  const phoneInput = form.querySelector('[name="phone"]');
  const addressInput = form.querySelector('[name="address"]');
  const dateInput = form.querySelector('[name="date"]');
  const timeInput = form.querySelector('[name="time"]');

  /* Маска телефона */
  function formatPhone(raw) {
    const digits = raw.replace(/\D/g, '');
    let d = digits;
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);

    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 5) out += ') ' + d.slice(4, 7);
    if (d.length >= 8) out += '-' + d.slice(7, 9);
    if (d.length >= 10) out += '-' + d.slice(9, 11);
    return out;
  }

  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatPhone(phoneInput.value);
    clearError(phoneInput.closest('.field'));
  });

  phoneInput.addEventListener('focus', () => {
    if (!phoneInput.value) phoneInput.value = '+7 (';
  });

  phoneInput.addEventListener('blur', () => {
    if (phoneInput.value === '+7 (') phoneInput.value = '';
  });

  /* Переключение доставка / самовывоз */
  form.querySelectorAll('[name="deliveryType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const isPickup = form.querySelector('[name="deliveryType"]:checked').value === 'pickup';
      deliveryFields.hidden = isPickup;
      pickupHint.hidden = !isPickup;
    });
  });

  /* Ошибки */
  function setError(field, hasError) {
    if (!field) return;
    field.classList.toggle('has-error', hasError);
  }
  function clearError(field) {
    if (!field) return;
    field.classList.remove('has-error');
  }

  addressInput.addEventListener('input', () => clearError(addressInput.closest('.field')));
  form.querySelector('[name="name"]').addEventListener('input', (e) => clearError(e.target.closest('.field')));

  /* Валидация */
  function validate() {
    const name = form.querySelector('[name="name"]').value.trim();
    const phoneDigits = phoneInput.value.replace(/\D/g, '');
    const isDelivery = form.querySelector('[name="deliveryType"]:checked').value === 'delivery';
    const address = addressInput.value.trim();

    const nameField = form.querySelector('[data-field="name"]');
    const phoneField = form.querySelector('[data-field="phone"]');
    const addrField = form.querySelector('[data-field="address"]');

    const nameOk = name.length >= 2;
    const phoneOk = phoneDigits.length === 11;
    const addrOk = !isDelivery || address.length >= 5;

    setError(nameField, !nameOk);
    setError(phoneField, !phoneOk);
    setError(addrField, !addrOk);

    return nameOk && phoneOk && addrOk;
  }

  /* Текст заказа */
  function buildMessage() {
    const name = form.querySelector('[name="name"]').value.trim();
    const phone = phoneInput.value.trim();
    const isDelivery = form.querySelector('[name="deliveryType"]:checked').value === 'delivery';
    const address = addressInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const payment = form.querySelector('[name="payment"]:checked').value;
    const comment = form.querySelector('[name="comment"]').value.trim();

    const items = Cart.items();
    const d = Cart.delivery();

    const lines = items.map(i =>
      `— ${i.product.name}${i.product.desc ? ' (' + i.product.desc + ')' : ''} × ${i.qty} = ${Cart.formatMoney(i.product.price * i.qty)}`
    ).join('\n');

    const parts = [
      'Новый заказ с сайта «Доставка воды»',
      '',
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Способ: ${isDelivery ? 'Доставка' : 'Самовывоз'}`,
    ];

    if (isDelivery) {
      parts.push(`Адрес: ${address}`);
      if (date) parts.push(`Дата: ${formatDate(date)}`);
      if (time) parts.push(`Время: ${time}`);
    }

    parts.push(`Оплата: ${payment}`);
    if (comment) parts.push(`Комментарий: ${comment}`);
    parts.push('', 'Состав заказа:', lines, '');
    parts.push(`Товары: ${Cart.formatMoney(Cart.subtotal())}`);
    parts.push(`Доставка: ${d.amount === 0 ? 'Бесплатно' : 'Уточнит менеджер'}`);
    parts.push(`Итого: ${Cart.formatMoney(Cart.total())}`);

    return parts.join('\n');
  }

  function formatDate(iso) {
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
  }

  /* Отправка */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      const firstError = form.querySelector('.field.has-error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const text = buildMessage();

    // MAX не умеет подставлять текст из ссылки, поэтому копируем заказ в буфер обмена
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
    } catch (err) {}

    window.open(Cart.MAX_URL, '_blank', 'noopener');

    Cart.clear();
    showSuccess(Cart.MAX_URL, text);
  });

  function escapeHTML(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function showSuccess(url, text) {
    root.innerHTML = `
      <div class="checkout-success">
        <div class="checkout-success__icon">${ICONS.check}</div>
        <h2>Заказ сформирован</h2>
        <p>Текст заказа скопирован. Откройте MAX и отправьте сообщение менеджеру (вставьте текст). Если не скопировалось — нажмите «Скопировать заказ» или позвоните нам.</p>
        <textarea class="field__input" id="order-text" rows="10" readonly style="max-width:520px;width:100%;margin:0 auto 16px;display:block;">${escapeHTML(text)}</textarea>
        <div class="checkout-success__actions">
          <button class="btn btn--primary btn--lg" type="button" id="copy-order">Скопировать заказ</button>
          <a class="btn btn--ghost btn--lg" href="${url}" target="_blank" rel="noopener">Открыть MAX</a>
          <a class="btn btn--ghost btn--lg" href="tel:+79180655560">${ICONS.phone}Позвонить</a>
        </div>
        <a class="checkout-success__back" href="catalog.html">Вернуться в каталог</a>
      </div>`;

    const btn = document.getElementById('copy-order');
    const area = document.getElementById('order-text');
    btn.addEventListener('click', () => {
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) {}
      if (!ok && navigator.clipboard) navigator.clipboard.writeText(text);
      btn.textContent = 'Скопировано';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
})();
