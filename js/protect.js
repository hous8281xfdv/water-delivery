/* ============================================================
   Защита от копирования контента и фото.
   Отключает: правый клик, перетаскивание картинок, копирование
   текста и выделение. Поля ввода (форма заказа) не трогаем.
   ============================================================ */

(function () {
  'use strict';

  // Блокируем правый клик (контекстное меню) по всей странице
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  // Блокируем перетаскивание любых изображений
  document.addEventListener('dragstart', function (e) {
    if (e.target.tagName === 'IMG') e.preventDefault();
  });

  // Блокируем копирование текста (кроме полей ввода формы)
  document.addEventListener('copy', function (e) {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    e.preventDefault();
  });

  // Доп. защита для старых браузеров, не понимающих user-select: none
  document.addEventListener('selectstart', function (e) {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    e.preventDefault();
  });
})();
