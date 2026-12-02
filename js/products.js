/* ============================================================
   Данные товаров. Единственное место, где меняются цены и состав.
   ============================================================ */

// Стильная заглушка для товаров без фото
const PRODUCT_PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
     <rect width="200" height="200" fill="#f4fafd"/>
     <path d="M100 40c-15 0-30 20-30 40 0 25 10 40 10 60 0 15 10 25 20 25s20-10 20-25c0-20 10-35 10-60 0-20-15-40-30-40z" fill="#e1f5fe" stroke="#4fc3f7" stroke-width="3"/>
     <path d="M100 50v40" stroke="#81d4fa" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
     <circle cx="100" cy="65" r="3" fill="#29b6f6"/>
     <text x="100" y="165" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0288d1">Фото скоро появится</text>
   </svg>`
);

const PRODUCTS = [
  // ВОДА 1.5Л
  { id: 'goryachiy-2008-gas', category: 'water', name: 'Горячий ключ 2008', desc: '1,5 л · газированная', price: 35, is19l: false, image: 'images/2008goryachi.png' },
  { id: 'goryachiy-2008-negas', category: 'water', name: 'Горячий ключ 2008', desc: '1,5 л · негазированная', price: 35, is19l: false, image: 'images/15goryachi.png' },
  
  // ВОДА ЛОТОС (без фото)
  { id: 'lotos-5', category: 'water', name: 'Лотос', desc: '5 л', price: 55, is19l: false, image: PRODUCT_PLACEHOLDER },
  { id: 'lotos-19', category: 'water', name: 'Лотос', desc: '19 л', price: 100, is19l: true, image: PRODUCT_PLACEHOLDER },
  
  // ВОДА 19Л (с фото)
  { id: 'dombay-19', category: 'water', name: 'Домбай минерал', desc: '19 л', price: 245, is19l: true, image: 'images/dombay.png', featured: true, badge: 'Хит' },
  { id: 'chernogolovka-19', category: 'water', name: 'Черноголовка', desc: '19 л', price: 250, is19l: true, image: 'images/chernogolovka.png', featured: true },
  { id: 'arhyz-19', category: 'water', name: 'Архыз', desc: '19 л', price: 295, is19l: true, image: 'images/arhiz.png', featured: true, badge: 'Любимая' },
  { id: 'pilgrim-19', category: 'water', name: 'Пилигрим', desc: '19 л', price: 330, is19l: true, image: 'images/piligrim.png', featured: true },
  { id: 'yarastu-19', category: 'water', name: 'Я Расту', desc: '19 л', price: 215, is19l: true, image: 'images/yarasty.png' },
  { id: 'elbrusinka-19', category: 'water', name: 'Эльбрусинка', desc: '19 л', price: 270, is19l: true, image: 'images/albrucinka.png', featured: true },
  { id: 'prirod-19', category: 'water', name: 'Природный источник', desc: '19 л', price: 130, is19l: true, image: 'images/prirodny.png' },
  { id: 'kristalnaya-19', category: 'water', name: 'Кристальная', desc: '19 л', price: 170, is19l: true, image: 'images/kristalnya.png' },
  { id: 'erivan-19', category: 'water', name: 'Эривань', desc: '19 л', price: 180, is19l: true, image: 'images/yrivan.png' },
  { id: 'gornaya-vershina-19', category: 'water', name: 'Горная вершина', desc: '19 л', price: 180, is19l: true, image: 'images/vershina.png', featured: true },
  { id: 'prezidium-19', category: 'water', name: 'Президиум', desc: '19 л', price: 180, is19l: true, image: 'images/prezedium.png' },
  { id: 'gorny-klyuch-19', category: 'water', name: 'Горный ключ', desc: '19 л', price: 170, is19l: true, image: 'images/gorniy.png' },

  // ОБОРУДОВАНИЕ
  { id: 'tara-19', category: 'accessories', name: 'Пустая тара', desc: '19 л', price: 350, is19l: false },
  { id: 'probka', category: 'accessories', name: 'Пробка-переходник', desc: 'для бутыли 19 л', price: 350, is19l: false },
  { id: 'pompa-el', category: 'accessories', name: 'Помпа электрическая', desc: 'для бутыли 19 л', price: 600, is19l: false },
  { id: 'pompa-mech', category: 'accessories', name: 'Помпа механическая', desc: 'для бутыли 19 л', price: 600, is19l: false }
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
