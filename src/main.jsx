import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { calculateDiscount, categories, formatPrice, formatProductDescription, getProductStatus, products } from './data/products';
import './shop.css';

const pageFiles = {
  home: 'index.html',
  catalog: 'catalog.html',
  reviews: 'reviews.html',
  contacts: 'contacts.html',
};

const pageFromPath = () => {
  const file = window.location.pathname.split('/').pop();
  return Object.keys(pageFiles).find((key) => pageFiles[key] === file) || 'home';
};

const basePath = new URL('.', window.location.href).pathname;
const pageUrl = (page) => `${basePath}${pageFiles[page]}`;
const phoneHref = 'tel:+78432123456';

products.forEach((product) => {
  console.log(`Товар: ${product.name}`);
  console.log('Форматирование цены:', formatPrice(product.price));
  console.log('Расчёт скидки:', calculateDiscount(product.price, product.oldPrice), '%');
  console.log('Статус товара:', getProductStatus(product));
  console.log('Краткое описание:', formatProductDescription(product));
});
console.log('Демонстрация типов:', 'строка', 6490, true, { name: 'Дрель', inStock: true });

function App() {
  const page = pageFromPath();
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('master-cart') || '[]'));
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [notice, setNotice] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    localStorage.setItem('master-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const updateScrollTopVisibility = () => setShowScrollTop(window.scrollY > 320);
    updateScrollTopVisibility();
    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollTopVisibility);
  }, []);

  useEffect(() => {
    document.title = {
      home: 'Мастер на все руки — магазин инструментов',
      catalog: 'Каталог инструментов — Мастер на все руки',
      reviews: 'Отзывы покупателей — Мастер на все руки',
      contacts: 'Контакты и адрес — Мастер на все руки',
    }[page];
  }, [page]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const navigateWithAnimation = (event) => {
      const link = event.currentTarget;
      if (
        event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
        || link.target === '_blank'
        || link.origin !== window.location.origin
      ) return;

      event.preventDefault();
      document.documentElement.classList.add('is-page-leaving');
      window.setTimeout(() => {
        window.location.href = link.href;
      }, 180);
    };

    const links = document.querySelectorAll('a[href$=".html"], a[href*=".html?"]');
    links.forEach((link) => link.addEventListener('click', navigateWithAnimation));
    return () => links.forEach((link) => link.removeEventListener('click', navigateWithAnimation));
  }, [page]);

  useEffect(() => {
    if (!cartOpen && !detailProduct) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setCartOpen(false);
        setDetailProduct(null);
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [cartOpen, detailProduct]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const addToCart = (product) => {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { id: product.id, quantity: 1 }];
    });
    setNotice(`${product.name} добавлен в корзину`);
    window.setTimeout(() => setNotice(''), 2600);
  };
  const changeQuantity = (id, delta) => setCart((current) =>
    current.map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0),
  );

  const pageContent = {
    home: <HomePage addToCart={addToCart} onDetail={setDetailProduct} />,
    catalog: <CatalogPage addToCart={addToCart} onDetail={setDetailProduct} />,
    reviews: <ReviewsPage />,
    contacts: <ContactsPage />,
  }[page];

  return (
    <>
      <div className="topline">
        <div className="container topline__inner">
          <span>Магазин инструментов и товаров для дома</span>
          <div className="topline__right">
            <a href={phoneHref}>+7 (843) 212-34-56</a>
            <span>Ежедневно, 9:00–21:00</span>
          </div>
        </div>
      </div>
      <header className="header">
        <div className="container header__main">
          <a className="brand" href={pageUrl('home')} aria-label="Мастер на все руки — главная">
            <span className="brand__mark">М</span>
            <span className="brand__words">МАСТЕР<small>на все руки</small></span>
          </a>
          <form className="search" onSubmit={(event) => {
            event.preventDefault();
            window.location.href = `${pageUrl('catalog')}?q=${encodeURIComponent(searchText)}`;
          }}>
            <label className="sr-only" htmlFor="site-search">Поиск по товарам</label>
            <input
              id="site-search"
              placeholder="Найти инструмент или товар..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <button type="submit" aria-label="Искать">⌕</button>
          </form>
          <button className="cart-button" onClick={() => setCartOpen(true)} type="button" aria-label={`Корзина, товаров: ${cartCount}`}>
            <span className="cart-button__icon">🛒</span><span>Корзина</span><b>{cartCount}</b>
          </button>
        </div>
        <nav className="nav" aria-label="Основная навигация">
          <div className="container nav__inner">
            <a className={`nav__link ${page === 'home' ? 'is-active' : ''}`} href={pageUrl('home')}>Главная</a>
            <a className={`nav__link ${page === 'catalog' ? 'is-active' : ''}`} href={pageUrl('catalog')}>Каталог</a>
            <a className={`nav__link ${page === 'reviews' ? 'is-active' : ''}`} href={pageUrl('reviews')}>Отзывы</a>
            <a className={`nav__link ${page === 'contacts' ? 'is-active' : ''}`} href={pageUrl('contacts')}>Контакты</a>
            <span className="nav__promo">Доставка по Казани от 1 дня</span>
          </div>
        </nav>
      </header>

      <main className="page-enter">{pageContent}</main>

      <Footer />
      {cartOpen && <CartDrawer cart={cart} onClose={() => setCartOpen(false)} onChange={changeQuantity} />}
      {detailProduct && <ProductDetails product={detailProduct} onClose={() => setDetailProduct(null)} onAdd={() => {
        addToCart(detailProduct);
        setDetailProduct(null);
      }} />}
      <div className="quick-actions">
        {showScrollTop && <button className="scroll-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} type="button" aria-label="Прокрутить страницу наверх">
          <span aria-hidden="true">⌃</span>
        </button>}
        <button className="quick-cart" onClick={() => setCartOpen(true)} type="button" aria-label={`Открыть корзину, товаров: ${cartCount}`}>
          <span className="cart-button__icon" aria-hidden="true">🛒</span><span>Корзина</span><b>{cartCount}</b>
        </button>
      </div>
      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  );
}

function PageIntro({ eyebrow, title, description }) {
  return (
    <div className="page-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {description && <p className="page-intro__text">{description}</p>}
    </div>
  );
}

function ProductCard({ product, addToCart, onDetail }) {
  return (
    <article className="product-card">
      <button className="product-card__photo" type="button" onClick={() => onDetail(product)} aria-label={`Подробнее: ${product.name}`}>
        {product.label && <span className="product-card__label">{product.label}</span>}
        <img src={product.image} alt={product.name} width="600" height="420" loading="lazy" decoding="async" />
        <span className="product-card__quick">Быстрый просмотр</span>
      </button>
      <div className="product-card__body">
        <span className="product-card__category">{product.category}</span>
        <h3>{product.name}</h3>
        <div className="product-card__rating"><span>★★★★★</span> {product.rating} <small>({product.reviews})</small></div>
        <div className="product-card__buy">
          <div className="product-card__price">
            {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
            <strong>{formatPrice(product.price)}</strong>
          </div>
          <button type="button" className="add-button" onClick={() => addToCart(product)} aria-label={`Добавить в корзину: ${product.name}`}>+</button>
        </div>
      </div>
    </article>
  );
}

function ProductGrid({ items, addToCart, onDetail }) {
  return <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} onDetail={onDetail} />)}</div>;
}

function HomePage({ addToCart, onDetail }) {
  const bestsellers = products.slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light">Магазин для тех, кто делает</p>
            <h1>Хороший инструмент.<br /><span>Большие планы.</span></h1>
            <p>Всё для ремонта, мастерской и дачи — проверенные бренды, честные цены и доставка до двери.</p>
            <div className="hero__actions">
              <a className="button button--lime" href={pageUrl('catalog')}>Выбрать инструмент</a>
              <a className="hero__link" href={pageUrl('contacts')}>Заглянуть в магазин</a>
            </div>
            <div className="hero__trust"><span>✓</span> Гарантия на каждый товар <i /> <span>✓</span> Удобный возврат</div>
          </div>
          <div className="hero__visual">
            <img src="https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1600&q=90" alt="Инструменты в мастерской" />
            <div className="hero__badge"><strong>10+</strong><span>лет помогаем<br />делать своими руками</span></div>
            <div className="hero__caption">Мастерская начинается с правильного инструмента.</div>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div className="container benefits__grid">
          <div className="benefit"><span className="benefit__icon">🚚</span><div><strong>Быстрая доставка</strong><small>По Казани и всей России</small></div></div>
          <div className="benefit"><span className="benefit__icon">✓</span><div><strong>Гарантия качества</strong><small>Только проверенные бренды</small></div></div>
          <div className="benefit"><span className="benefit__icon">☏</span><div><strong>Помощь эксперта</strong><small>Подскажем до и после покупки</small></div></div>
          <div className="benefit"><span className="benefit__icon">₽</span><div><strong>Честные цены</strong><small>Без скрытых доплат</small></div></div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><p className="eyebrow">Выбор покупателей</p><h2>С чего начнём?</h2></div>
          <a className="text-link" href={pageUrl('catalog')}>Весь каталог</a>
        </div>
        <ProductGrid items={bestsellers} addToCart={addToCart} onDetail={onDetail} />
      </section>

      <section className="workshop">
        <div className="container workshop__inner">
          <div><p className="eyebrow eyebrow--light">Не знаете, что выбрать?</p><h2>Поможем подобрать<br />под вашу задачу</h2><p>Расскажите, что собираетесь делать — подскажем инструмент, расходники и всё, что пригодится в работе.</p></div>
          <a className="button button--lime" href={phoneHref}>Позвонить нам</a>
        </div>
      </section>
    </>
  );
}

function CatalogPage({ addToCart, onDetail }) {
  const initialQuery = new URLSearchParams(window.location.search).get('q') || '';
  const [activeCategory, setActiveCategory] = useState('Все товары');
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('popular');
  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) =>
      (activeCategory === 'Все товары' || product.category === activeCategory)
      && `${product.name} ${product.category}`.toLocaleLowerCase('ru').includes(query.toLocaleLowerCase('ru')),
    );
    if (sort === 'cheap') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'expensive') return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [activeCategory, query, sort]);

  return (
    <div className="container page-wrap">
      <div className="breadcrumbs"><a href={pageUrl('home')}>Главная</a><span>/</span> Каталог</div>
      <PageIntro eyebrow="Выбирайте с умом" title="Инструменты для дела" description="Для ремонта, мастерской и дачи — собрали надёжные вещи, которыми приятно работать." />
      <div className="catalog-tools">
        <div className="filter-list" aria-label="Категории товаров">
          {categories.map((category) => <button key={category} type="button" onClick={() => setActiveCategory(category)} className={`filter-chip ${activeCategory === category ? 'is-active' : ''}`}>{category}</button>)}
        </div>
        <div className="catalog-tools__bottom">
          <label className="catalog-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти товар" aria-label="Найти товар" /></label>
          <label className="sort-select">Сначала
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="popular">популярные</option><option value="cheap">подешевле</option><option value="expensive">подороже</option>
            </select>
          </label>
        </div>
      </div>
      <p className="result-count">Найдено товаров: <strong>{visibleProducts.length}</strong></p>
      {visibleProducts.length ? <ProductGrid items={visibleProducts} addToCart={addToCart} onDetail={onDetail} /> : <div className="empty-state"><span>⌕</span><h2>Пока ничего не нашли</h2><p>Попробуйте изменить запрос или выбрать другую категорию.</p></div>}
      <div className="delivery-note"><span>✦</span><p><strong>Нужна помощь с выбором?</strong><br />Позвоните <a href={phoneHref}>+7 (843) 212-34-56</a> — подберём инструмент под вашу задачу.</p></div>
    </div>
  );
}

const starterReviews = [
  { name: 'Алексей Петров', product: 'Аккумуляторная дрель-шуруповёрт', text: 'Брал для ремонта на даче — удобная, лёгкая, заряда хватает надолго. Отдельное спасибо консультанту за помощь с выбором.', rating: 5, date: '12 ноября 2026', verified: true },
  { name: 'Марина Соколова', product: 'Набор инструментов, 82 предмета', text: 'Отличный набор для дома. Все головки на месте, кейс крепкий. Заказ доставили на следующий день.', rating: 5, date: '4 ноября 2026', verified: true },
  { name: 'Дмитрий Волков', product: 'Угловая шлифмашина 125 мм', text: 'За свои деньги — отличный вариант. Работает ровно, в руке сидит хорошо. Забрал самовывозом, быстро оформили.', rating: 4, date: '28 октября 2026', verified: true },
];

function ReviewsPage() {
  const [reviews, setReviews] = useState(starterReviews);
  const [submitted, setSubmitted] = useState(false);
  const submitReview = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setReviews((current) => [{
      name: form.get('name'),
      product: form.get('product') || 'Покупка в магазине',
      text: form.get('review'),
      rating: Number(form.get('rating')),
      date: 'Только что',
      verified: false,
    }, ...current]);
    event.currentTarget.reset();
    setSubmitted(true);
  };
  return (
    <div className="container page-wrap">
      <div className="breadcrumbs"><a href={pageUrl('home')}>Главная</a><span>/</span> Отзывы</div>
      <PageIntro eyebrow="Рассказывают покупатели" title="Слово за вами" description="Реальные впечатления помогают другим сделать правильный выбор. Поделитесь своим опытом." />
      <div className="reviews-summary"><span className="reviews-summary__stars">★★★★★</span><strong>4,8</strong><span>средняя оценка магазина</span><i /><span>{reviews.length + 217} отзывов покупателей</span></div>
      <div className="reviews-layout">
        <div className="review-list">
          {reviews.map((review, index) => <article className="review-card" key={`${review.name}-${index}`}>
            <div className="review-card__top"><div className="review-avatar">{review.name.slice(0, 1)}</div><div><strong>{review.name}</strong><small>{review.date}</small></div><span className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div>
            <p className="review-card__product">Покупка: {review.product}</p>
            <p>{review.text}</p>
            <span className={review.verified ? 'review-verified' : 'review-unverified'}>{review.verified ? '✓ Покупка подтверждена' : 'Спасибо за отзыв'}</span>
          </article>)}
        </div>
        <form className="review-form" onSubmit={submitReview}>
          <p className="eyebrow">Ваш опыт важен</p><h2>Оставить отзыв</h2>
          <label>Ваше имя<input name="name" required minLength="2" placeholder="Например, Анна" /></label>
          <label>О товаре<input name="product" placeholder="Название товара" /></label>
          <label>Оценка<select name="rating" defaultValue="5"><option value="5">★★★★★ — отлично</option><option value="4">★★★★☆ — хорошо</option><option value="3">★★★☆☆ — нормально</option><option value="2">★★☆☆☆ — плохо</option><option value="1">★☆☆☆☆ — очень плохо</option></select></label>
          <label>Ваш отзыв<textarea name="review" required minLength="8" rows="4" placeholder="Что понравилось?"></textarea></label>
          <button className="button button--dark" type="submit">Опубликовать отзыв</button>
          {submitted && <p className="form-success" role="status">Спасибо! Ваш отзыв добавлен.</p>}
          <small className="form-note">Отправляя отзыв, вы соглашаетесь на публикацию текста на сайте.</small>
        </form>
      </div>
    </div>
  );
}

function ContactsPage() {
  return (
    <div className="container page-wrap">
      <div className="breadcrumbs"><a href={pageUrl('home')}>Главная</a><span>/</span> Контакты</div>
      <PageIntro eyebrow="Мы рядом" title="Загляните к нам" description="Поможем выбрать инструмент, покажем его в деле и соберём заказ. Будем рады видеть вас в магазине." />
      <div className="contacts-layout">
        <section className="contact-card">
          <p className="eyebrow">Магазин «Мастер на все руки»</p>
          <h2>Всё важное<br />в одном месте</h2>
          <div className="contact-item"><span>⌖</span><div><small>Адрес</small><strong>г. Казань, ул. Петербургская, 55</strong><a href="https://yandex.ru/maps/?text=Казань%2C%20ул.%20Петербургская%2C%2055" target="_blank" rel="noreferrer">Построить маршрут</a></div></div>
          <div className="contact-item"><span>☏</span><div><small>Телефон</small><a className="contact-item__value" href={phoneHref}>+7 (843) 212-34-56</a><small>Звонок по тарифу вашего оператора</small></div></div>
          <div className="contact-item"><span>✉</span><div><small>Электронная почта</small><a className="contact-item__value" href="mailto:hello@master-vseruki.ru">hello@master-vseruki.ru</a></div></div>
          <div className="contact-item"><span>◷</span><div><small>Режим работы</small><strong>Ежедневно, 9:00–21:00</strong><small>Без выходных и перерывов</small></div></div>
          <a href={phoneHref} className="button button--lime contact-card__button">Позвонить в магазин</a>
        </section>
        <div className="map-card">
          <iframe title="Карта проезда к магазину в Казани" src="https://www.openstreetmap.org/export/embed.html?bbox=49.1200%2C55.7770%2C49.1450%2C55.7920&layer=mapnik&marker=55.7845%2C49.1325" loading="lazy"></iframe>
          <div className="map-note"><strong>Мы в центре Казани</strong><span>Удобно добраться на общественном транспорте</span></div>
        </div>
      </div>
      <div className="contact-bottom"><div><span>01</span><strong>Самовывоз</strong><small>Заберите заказ в магазине — бесплатно</small></div><div><span>02</span><strong>Доставка</strong><small>Курьером по Казани и отправка по России</small></div><div><span>03</span><strong>Консультация</strong><small>Подскажем до и после покупки</small></div></div>
    </div>
  );
}

function CartDrawer({ cart, onClose, onChange }) {
  const items = cart.map((entry) => ({ ...entry, product: products.find((product) => product.id === entry.id) })).filter((entry) => entry.product);
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return (
    <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="cart-drawer__head"><div><p className="eyebrow">Ваш выбор</p><h2 id="cart-title">Корзина <span>({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Закрыть корзину">×</button></div>
        {items.length ? <>
          <div className="cart-drawer__items">{items.map(({ product, quantity }) => <article className="cart-item" key={product.id}>
            <img src={product.image} alt="" /><div className="cart-item__info"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span><div className="quantity"><button onClick={() => onChange(product.id, -1)} aria-label={`Уменьшить количество ${product.name}`}>−</button><span>{quantity}</span><button onClick={() => onChange(product.id, 1)} aria-label={`Увеличить количество ${product.name}`}>+</button></div></div>
          </article>)}</div>
          <div className="cart-drawer__total"><span>Итого</span><strong>{formatPrice(total)}</strong></div>
          <a className="button button--dark cart-drawer__checkout" href={`mailto:hello@master-vseruki.ru?subject=${encodeURIComponent('Заказ из интернет-магазина')}&body=${encodeURIComponent(items.map(({ product, quantity }) => `${product.name} × ${quantity}`).join('\n') + `\nИтого: ${formatPrice(total)}`)}`}>Оформить заказ</a>
          <p className="cart-note">Заказ отправится на почту магазина. Мы свяжемся с вами для подтверждения.</p>
        </> : <div className="cart-empty"><span>🛒</span><h3>Пока здесь пусто</h3><p>Добавьте понравившиеся товары — и возвращайтесь.</p><button className="button button--dark" onClick={onClose}>Продолжить покупки</button></div>}
      </aside>
    </div>
  );
}

function ProductDetails({ product, onClose, onAdd }) {
  return (
    <div className="drawer-backdrop product-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <button className="icon-button product-modal__close" onClick={onClose} aria-label="Закрыть описание">×</button>
        <div className="product-modal__grid">
          <div className="product-modal__image"><img src={product.image} alt={product.name} /></div>
          <div className="product-modal__content">
            <p className="eyebrow">{product.category}</p>
            <h2 id="product-modal-title">{product.name}</h2>
            <p className="product-card__rating"><span>★★★★★</span> {product.rating} <small>({product.reviews} отзывов)</small></p>
            <p className="product-modal__description">{product.description}</p>
            <h3>Характеристики</h3>
            <ul>{product.specs.map((spec) => <li key={spec}>{spec}</li>)}</ul>
            <div className="product-modal__buy">
              <div className="product-card__price">
                {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
                <strong>{formatPrice(product.price)}</strong>
              </div>
              <button className="button button--lime" onClick={onAdd}>Добавить в корзину</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__main">
        <div className="footer__about"><a className="brand brand--footer" href={pageUrl('home')}><span className="brand__mark">М</span><span className="brand__words">МАСТЕР<small>на все руки</small></span></a><p>Инструменты для тех, кто любит делать качественно.</p></div>
        <div className="footer__col"><strong>Покупателям</strong><a href={pageUrl('catalog')}>Каталог</a><a href={pageUrl('reviews')}>Отзывы</a><a href={pageUrl('contacts')}>Доставка и оплата</a></div>
        <div className="footer__col"><strong>Мы на связи</strong><a href={phoneHref}>+7 (843) 212-34-56</a><a href="mailto:hello@master-vseruki.ru">hello@master-vseruki.ru</a><span>Казань, ул. Петербургская, 55</span></div>
        <div className="footer__col"><strong>Время работы</strong><span>Ежедневно</span><span>9:00–21:00</span><span>Без выходных</span></div>
      </div>
      <div className="container footer__bottom"><span>© 2026 «Мастер на все руки»</span><span>Инструменты, которые работают.</span></div>
    </footer>
  );
}

createRoot(document.getElementById('root')).render(<App />);
