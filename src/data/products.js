const photos = {
  drill: '/images/drill.png',
  tools: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Hand-tool_set_with_bits_and_accessories_arranged_on_a_white_surface..jpg/960px-Hand-tool_set_with_bits_and_accessories_arranged_on_a_white_surface..jpg',
  saw: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/DeWalt_circular_saw_in_use.jpg/960px-DeWalt_circular_saw_in_use.jpg',
  grinder: '/images/grinder.png',
  hero: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1600&q=90',
  trimmer: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Electric_trimmer_lying_on_ground_with_grass_clippings_around_it_and_background_of_garden_area.jpg/960px-Electric_trimmer_lying_on_ground_with_grass_clippings_around_it_and_background_of_garden_area.jpg',
  jack: '/images/jack.png',
};

export const products = [
  {
    id: 'drill',
    name: 'Аккумуляторная дрель-шуруповёрт',
    category: 'Электроинструмент',
    price: 6490,
    oldPrice: 7990,
    rating: '4,9',
    reviews: 124,
    label: 'Хит продаж',
    image: photos.drill,
    description: 'Лёгкая и выносливая дрель для сборки мебели, ремонта и работ на даче. В комплекте два аккумулятора, зарядное устройство и кейс.',
    specs: ['Крутящий момент — 35 Н·м', '2 аккумулятора по 2 А·ч', 'Быстрозажимной патрон 10 мм'],
  },
  {
    id: 'toolkit',
    name: 'Набор инструментов, 82 предмета',
    category: 'Ручной инструмент',
    price: 5990,
    rating: '4,8',
    reviews: 86,
    label: 'Выгодный выбор',
    image: photos.tools,
    description: 'Универсальный набор для дома, мастерской и автомобиля. Прочные стальные головки и удобный кейс с надёжными замками.',
    specs: ['82 предмета в комплекте', 'Хромованадиевая сталь', 'Ударопрочный кейс'],
  },
  {
    id: 'saw',
    name: 'Циркулярная пила 1 400 Вт',
    category: 'Электроинструмент',
    price: 8490,
    rating: '4,7',
    reviews: 53,
    image: photos.saw,
    description: 'Мощная ручная пила с регулировкой глубины пропила. Для точной работы с доской, фанерой и другими материалами.',
    specs: ['Мощность — 1 400 Вт', 'Диск — 185 мм', 'Глубина реза до 65 мм'],
  },
  {
    id: 'grinder',
    name: 'Угловая шлифмашина 125 мм',
    category: 'Электроинструмент',
    price: 3890,
    rating: '4,8',
    reviews: 91,
    image: photos.grinder,
    description: 'Компактная болгарка для резки металла, плитки и шлифовки. Удобная боковая рукоятка и быстрая замена оснастки.',
    specs: ['Мощность — 900 Вт', 'Диаметр диска — 125 мм', 'Защита от случайного пуска'],
  },
  {
    id: 'trimmer',
    name: 'Электрический триммер для дачи',
    category: 'Садовая техника',
    price: 4590,
    rating: '4,6',
    reviews: 47,
    image: photos.trimmer,
    description: 'Лёгкий триммер для аккуратного ухода за газоном и труднодоступными местами вокруг клумб и дорожек.',
    specs: ['Мощность — 1 000 Вт', 'Ширина скашивания — 35 см', 'Регулируемая рукоятка'],
  },
  {
    id: 'jack',
    name: 'Домкрат гидравлический, 2 т',
    category: 'Ручной инструмент',
    price: 2790,
    rating: '4,7',
    reviews: 38,
    image: photos.jack,
    description: 'Надёжный подкатной домкрат для обслуживания легкового автомобиля в гараже. Компактный корпус удобно хранить в багажнике.',
    specs: ['Грузоподъёмность — 2 т', 'Высота подъёма — 135–330 мм', 'Кейс для хранения'],
  },
];

export const categories = ['Все товары', 'Электроинструмент', 'Ручной инструмент', 'Садовая техника'];

export const formatPrice = (price) => `${new Intl.NumberFormat('ru-RU').format(price)} ₽`;

export function calculateDiscount(price, oldPrice) {
  const hasDiscount = typeof price === 'number' && typeof oldPrice === 'number' && oldPrice > price;
  if (!hasDiscount) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function getProductStatus(product) {
  if (!product || typeof product !== 'object') return 'Статус неизвестен';
  if (Number(product.reviews) >= 100) return 'Популярный товар';
  if (product.oldPrice && product.oldPrice > product.price) return 'Со скидкой';
  return 'В наличии';
}

export function formatProductDescription(product) {
  const description = product?.description ?? '';
  const shortDescription = description.length > 75 ? `${description.slice(0, 72)}...` : description;
  return `${product.name} — ${shortDescription}`;
}
