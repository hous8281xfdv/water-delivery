/* ============================================================
   Оформление заказа без бэкенда: формируем текст и открываем MAX.
   ============================================================ */

(function () {
  'use strict';

  const root = document.querySelector('[data-checkout]');
  if (!root) return;

  const SLOTS = [
    { label: '08:00 – 12:00', end: 12 },
    { label: '12:00 – 16:00', end: 16 },
    { label: '16:00 – 20:00', end: 20 },
    { label: 'По согласованию с менеджером', end: 99 }
  ];
  const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const toISO = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const todayISO = toISO(addDays(0));
  // после 20:00 на сегодня уже не заказать
  const minISO = now.getHours() >= 20 ? toISO(addDays(1)) : todayISO;
  const dayChips = [0, 1, 2]
    .map((n) => ({ iso: toISO(addDays(n)), date: addDays(n), n }))
    .filter((c) => c.iso >= minISO)
    .map((c, i) => ({
      iso: c.iso,
      label: (c.n === 0 ? 'Сегодня' : c.n === 1 ? 'Завтра' : 'Послезавтра') + ', ' + c.date.getDate() + ' ' + MONTHS[c.date.getMonth()]
    }));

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
          <div class="cart-summary__row"><span>Доставка и скидки</span><span>Индивидуально с менеджером</span></div>
          <div class="cart-summary__row cart-summary__row--total"><span>Сумма товаров</span><span>${Cart.formatMoney(Cart.total())}</span></div>
          <p class="cart-summary__note">${d.note || ''}</p>
          <a class="cart-summary__edit" href="cart.html">Изменить состав</a>
        </div>
      </aside>`;
  }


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

        <fieldset class="fieldset">
          <legend class="fieldset__title" data-when-title>Дата и время доставки</legend>
          <div class="date-chips">
            ${dayChips.map((c, i) => `<label class="chip"><input type="radio" name="dayChip" value="${c.iso}"${i === 0 ? ' checked' : ''}><span>${c.label}</span></label>`).join('')}
          </div>
          <div class="field-row">
            <div class="field">
              <label class="field__label" for="f-date">Другая дата</label>
              <input class="field__input" id="f-date" name="date" type="date" min="${minISO}" value="${minISO}">
            </div>
            <div class="field">
              <label class="field__label" for="f-time">Удобное время</label>
              <select class="field__input" id="f-time" name="time"></select>
            </div>
          </div>
        </fieldset>

        <fieldset class="fieldset" data-delivery-fields>
          <legend class="fieldset__title">Адрес и пожелания по доставке</legend>
          <div class="field field--wide" data-field="address">
            <label class="field__label" for="f-address">Адрес <span class="field__req">*</span></label>
            <input class="field__input" id="f-address" name="address" type="text" autocomplete="street-address" placeholder="Населённый пункт, улица, дом, квартира">
            <span class="field__error">Укажите адрес доставки</span>
          </div>
          <p class="fieldset__hint">Стоимость доставки, скидки и сроки — всё обговаривается индивидуально с менеджером.</p>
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
            <textarea class="field__input" name="comment" rows="3" placeholder="Например: код домофона, этаж, пожелания по времени, скидкам и доставке"></textarea>
          </div>
        </fieldset>

        <div class="checkout-actions">
          <label class="consent" data-consent>
            <input type="checkbox" name="consent">
            <span>Я согласен на обработку персональных данных и ознакомился с <a href="privacy.html" target="_blank" rel="noopener">политикой конфиденциальности</a></span>
          </label>
          <button class="btn btn--primary btn--lg btn--block" type="submit">Отправить заказ в MAX</button>
          <p class="checkout-actions__hint">Заявка уйдёт менеджеру в MAX. Стоимость доставки, скидки и сроки он обговорит с вами отдельно.</p>
        </div>
      </div>

      ${summaryHTML()}
    </form>`;

  const form = root.querySelector('form');
  const deliveryFields = form.querySelector('[data-delivery-fields]');
  const pickupHint = form.querySelector('[data-pickup-hint]');
  const phoneInput = form.querySelector('[name="phone"]');
  const addressInput = form.querySelector('[name="address"]');
  const dateInput = form.querySelector('[name="date"]');
  const timeInput = form.querySelector('[name="time"]');
  const whenTitle = form.querySelector('[data-when-title]');
  const consentBox = form.querySelector('[name="consent"]');
  const consentLabel = form.querySelector('[data-consent]');

  function renderSlots() {
    const isToday = dateInput.value === todayISO;
    const hour = new Date().getHours();
    const prev = timeInput.value;
    timeInput.innerHTML = SLOTS.map((t) =>
      `<option value="${t.label}"${isToday && t.end <= hour ? ' disabled' : ''}>${t.label}</option>`
    ).join('');
    const ok = Array.from(timeInput.options).find((o) => o.value === prev && !o.disabled);
    timeInput.value = ok ? ok.value : (Array.from(timeInput.options).find((o) => !o.disabled) || {}).value;
  }

  function syncChips() {
    form.querySelectorAll('[name="dayChip"]').forEach((r) => { r.checked = r.value === dateInput.value; });
  }

  form.querySelectorAll('[name="dayChip"]').forEach((r) => {
    r.addEventListener('change', () => {
      dateInput.value = r.value;
      renderSlots();
    });
  });
  dateInput.addEventListener('change', () => {
    if (!dateInput.value || dateInput.value < minISO) dateInput.value = minISO;
    syncChips();
    renderSlots();
  });
  consentBox.addEventListener('change', () => consentLabel.classList.remove('has-error'));
  renderSlots();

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

  form.querySelectorAll('[name="deliveryType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const isPickup = form.querySelector('[name="deliveryType"]:checked').value === 'pickup';
      deliveryFields.hidden = isPickup;
      pickupHint.hidden = !isPickup;
      whenTitle.textContent = isPickup ? 'Когда заберёте' : 'Дата и время доставки';
    });
  });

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

    const consentOk = consentBox.checked;
    consentLabel.classList.toggle('has-error', !consentOk);

    return nameOk && phoneOk && addrOk && consentOk;
  }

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

    const lines = items.map(i =>
      `— ${i.product.name}${i.product.desc ? ' (' + i.product.desc + ')' : ''} × ${i.qty} = ${Cart.formatMoney(i.product.price * i.qty)}`
    ).join('\n');

    const parts = [
      'Новый заказ с сайта',
      '',
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Способ: ${isDelivery ? 'Доставка' : 'Самовывоз'}`,
    ];

    if (isDelivery) parts.push(`Адрес: ${address}`);
    if (date) parts.push(`${isDelivery ? 'Дата доставки' : 'Когда заберёт'}: ${formatDate(date)}`);
    if (time) parts.push(`Время: ${time}`);

    parts.push(`Оплата: ${payment}`);
    parts.push('Доставка, скидки и сроки: индивидуально с менеджером');
    if (comment) parts.push(`Комментарий: ${comment}`);
    parts.push('', 'Состав заказа:', lines, '');
    parts.push(`Сумма товаров: ${Cart.formatMoney(Cart.subtotal())}`);

    return parts.join('\n');
  }

  function formatDate(iso) {
    const [y, m, d] = iso.split('-');
    const wd = WEEKDAYS[new Date(+y, +m - 1, +d).getDay()];
    return `${d}.${m}.${y} (${wd})`;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      const firstError = form.querySelector('.field.has-error, .consent.has-error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const text = buildMessage();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }

    const url = Cart.MAX_URL;
    window.open(url, '_blank', 'noopener');

    Cart.clear();
    showSuccess(url, text);
  });

  function showSuccess(url, text) {
    const safeText = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    root.innerHTML = `
      <div class="checkout-success">
        <div class="checkout-success__icon">${ICONS.check}</div>
        <h2>Заказ сформирован</h2>
        <p>Текст заявки скопирован в буфер обмена (на случай, если нужно вставить его вручную). Откройте MAX и отправьте сообщение менеджеру — стоимость доставки, скидки и сроки обговариваются индивидуально.</p>
        <pre class="checkout-preview">${safeText}</pre>
        <div class="checkout-success__actions">
          <a class="btn btn--primary btn--lg" href="${url}" target="_blank" rel="noopener">Открыть MAX</a>
          <a class="btn btn--ghost btn--lg" href="tel:+79180655560">${ICONS.phone}Позвонить</a>
        </div>
        <a class="checkout-success__back" href="catalog.html">Вернуться в каталог</a>
      </div>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
})();
