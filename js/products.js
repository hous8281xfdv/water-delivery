/* ============================================================
   Данные товаров. Единственное место, где меняются цены и состав.
   ============================================================ */

const PRODUCT_PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 300">
    <rect x="60" y="8" width="40" height="20" rx="4" fill="#4fc3f7"/>
    <rect x="66" y="28" width="28" height="24" fill="#b3e5fc"/>
    <path d="M70 52c0 20-30 32-30 68v150c0 18 14 32 32 32h16c18 0 32-14 32-32V120c0-36-30-48-30-68z"
          fill="#e1f5fe" stroke="#4fc3f7" stroke-width="3"/>
    <path d="M40 170h80v100c0 12-8 20-20 20H60c-12 0-20-8-20-20z" fill="#81d4fa"/>
    <rect x="52" y="150" width="8" height="120" rx="4" fill="#fff" opacity=".6"/>
  </svg>`
);

const PRODUCTS = [
  { id: 'gorklyuch-15',       category: 'water',       name: 'Горячий Ключ 2008',    desc: '1,5 л · газ / без газа', price: 35,  is19l: false },
  { id: 'lotos-5',            category: 'water',       name: 'Лотос',                desc: '5 л',                    price: 55,  is19l: false },
  { id: 'lotos-19',           category: 'water',       name: 'Лотос',                desc: '19 л',                   price: 100, is19l: true, featured: true, badge: 'Хит' },
  { id: 'dombay-19',          category: 'water',       name: 'Домбай минеральная',   desc: '19 л',                   price: 245, is19l: true },
  { id: 'chernogolovka-19',   category: 'water',       name: 'Черноголовка',         desc: '19 л',                   price: 250, is19l: true },
  { id: 'arhyz-19',           category: 'water',       name: 'Архыз',                desc: '19 л',                   price: 295, is19l: true },
  { id: 'pilgrim-19',         category: 'water',       name: 'Пилигрим',             desc: '19 л',                   price: 330, is19l: true },
  { id: 'yarastu-19',         category: 'water',       name: 'Ярасту',               desc: '19 л',                   price: 215, is19l: true },
  { id: 'elbrusinka-19',      category: 'water',       name: 'Эльбрусинка',          desc: '19 л',                   price: 270, is19l: true },
  { id: 'prirod-19',          category: 'water',       name: 'Природный источник',   desc: '19 л',                   price: 130, is19l: true, featured: true, badge: 'Выгодно' },
  { id: 'kristalnaya-19',     category: 'water',       name: 'Кристальная',          desc: '19 л',                   price: 170, is19l: true },
  { id: 'erivan-19',          category: 'water',       name: 'Эривань',              desc: '19 л',                   price: 180, is19l: true },
  { id: 'gornaya-vershina-19',category: 'water',       name: 'Горная вершина',       desc: '19 л',                   price: 180, is19l: true },
  { id: 'prezidium-19',       category: 'water',       name: 'Президиум',            desc: '19 л',                   price: 180, is19l: true },
  { id: 'gorny-klyuch-19',    category: 'water',       name: 'Горный ключ',          desc: '19 л',                   price: 170, is19l: true },

  { id: 'tara-19',            category: 'accessories', name: 'Пустая тара',          desc: '19 л',                   price: 350, is19l: false },
  { id: 'probka',             category: 'accessories', name: 'Пробка-переходник',    desc: 'для бутыли 19 л',        price: 350, is19l: false },
  { id: 'pompa-el',           category: 'accessories', name: 'Помпа электрическая',  desc: 'для бутыли 19 л',        price: 600, is19l: false, featured: true },
  { id: 'pompa-mech',         category: 'accessories', name: 'Помпа механическая',   desc: 'для бутыли 19 л',        price: 600, is19l: false }
];

function findProduct(id) {
  return PRODUCTS.find(p => p.id === id) || null;
}

function getProductImage(product) {
  return product.image || PRODUCT_PLACEHOLDER;
}

window.PRODUCTS = PRODUCTS;
window.findProduct = findProduct;
window.getProductImage = getProductImage;
