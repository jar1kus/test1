const products = [
  { id: 1, name: 'Рум\'яна "Персиковий світанок"', category: 'Рум\'яна', price: 520, emoji: '🌸', desc: 'Ніжні рум\'яна з легким шиммером для природного сяйва шкіри.', badge: 'Хіт' },
  { id: 2, name: 'Помада "Червоний оксамит"', category: 'Губи', price: 380, emoji: '💄', desc: 'Стійка матова помада з насиченим кольором та зволоженням.' },
  { id: 3, name: 'Пудра "Сяюча вуаль"', category: 'Обличчя', price: 640, emoji: '✨', desc: 'Розсипчаста пудра з ефектом сяйва для ідеального тону.', badge: 'Новинка' },
  { id: 4, name: 'Палітка тіней "Нюд"', category: 'Очі', price: 890, emoji: '🎨', desc: '8 відтінків нюдових тіней для щоденного макіяжу.' },
  { id: 5, name: 'Туш для вій "Об\'єм"', category: 'Очі', price: 450, emoji: '👁️', desc: 'Об\'ємна туш для вій із щіточкою для кожнісінької війки.' },
  { id: 6, name: 'Консилер "Досконалість"', category: 'Обличчя', price: 390, emoji: '🧴', desc: 'Консилер із середнім покриттям для сяючого погляду.', badge: '-20%' },
  { id: 7, name: 'Хайлайтер "Золота роса"', category: 'Обличчя', price: 560, emoji: '🌟', desc: 'Рідкий хайлайтер для ефекту "зволоженої" шкіри.' },
  { id: 8, name: 'Бальзам для губ "Медовий"', category: 'Губи', price: 210, emoji: '🍯', desc: 'Живильний бальзам із натуральним медом та оліями.' },
];

let cart = JSON.parse(localStorage.getItem('glowCart')) || [];
let activeFilter = 'all';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const grid = $('#grid');
const cartBtn = $('#cartBtn');
const cartCount = $('#cartCount');
const sidebarOverlay = $('#sidebarOverlay');
const sidebar = $('#sidebar');
const sidebarClose = $('#sidebarClose');
const sidebarBody = $('#sidebarBody');
const sidebarFoot = $('#sidebarFoot');
const sidebarTotal = $('#sidebarTotal');
const checkoutBtn = $('#checkoutBtn');
const modalOverlay = $('#modalOverlay');
const modal = $('#modal');
const modalBody = $('#modalBody');
const modalClose = $('#modalClose');
const toast = $('#toast');
const header = $('#header');
const menuBtn = $('#menuBtn');
const nav = $('#nav');

const gradients = [
  ['#fce4ec', '#f8bbd0'], ['#f3e5f5', '#ce93d8'], ['#e8f5e9', '#a5d6a7'],
  ['#fff3e0', '#ffcc80'], ['#e3f2fd', '#90caf9'], ['#fce4ec', '#f48fb1'],
  ['#fff8e1', '#ffe082'], ['#f1f8e9', '#c5e1a5'],
];

// ---- Render ----
function render() {
  const filtered = activeFilter === 'all'
    ? products
    : products.filter(p => p.category === activeFilter);

  grid.innerHTML = filtered.map((p, i) => `
    <div class="product" style="animation-delay: ${i * 0.06}s" data-id="${p.id}">
      <div class="product__img" style="background: linear-gradient(135deg, ${gradients[(p.id-1)%8][0]}, ${gradients[(p.id-1)%8][1]})">
        ${p.badge ? `<span class="product__badge">${p.badge}</span>` : ''}
        ${p.emoji}
      </div>
      <div class="product__info">
        <div class="product__cat">${p.category}</div>
        <h3 class="product__name">${p.name}</h3>
        <p class="product__desc">${p.desc}</p>
        <div class="product__foot">
          <span class="product__price">${p.price} грн</span>
          <button class="product__add" data-id="${p.id}" aria-label="Додати">+</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.product').forEach(card => {
    const id = +card.dataset.id;
    card.querySelector('.product__add').addEventListener('click', e => {
            e.stopPropagation();
      addToCart(id);
    });
    card.addEventListener('click', () => openModal(id));
  });
}

// ---- Filters ----
$$('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    render();
  });
});

// ---- Cart ----
function addToCart(id) {
  const item = cart.find(c => c.id === id);
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });
  updateCart();
  showToast('Товар додано до кошика 🛒');
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateCart();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(id); return; }
  updateCart();
}

function updateCart() {
  localStorage.setItem('glowCart', JSON.stringify(cart));
  cartCount.textContent = cart.reduce((s, c) => s + c.qty, 0);
  renderSidebar();
}

function renderSidebar() {
  if (cart.length === 0) {
    sidebarBody.innerHTML = '<div class="sidebar__empty"><span class="sidebar__empty-icon">🛒</span><p>Кошик порожній</p></div>';
    sidebarFoot.style.display = 'none';
    return;
  }

  sidebarFoot.style.display = 'block';
  let total = 0;

  sidebarBody.innerHTML = cart.map(c => {
    const p = products.find(x => x.id === c.id);
    total += p.price * c.qty;
    return `
      <div class="cart-item">
        <div class="cart-item__emoji">${p.emoji}</div>
        <div class="cart-item__body">
          <div class="cart-item__name">${p.name}</div>
          <div class="cart-item__price">${p.price} грн</div>
          <div class="cart-item__bottom">
            <div class="cart-item__qty">
              <button data-id="${c.id}" data-delta="-1">−</button>
              <span>${c.qty}</span>
              <button data-id="${c.id}" data-delta="1">+</button>
            </div>
            <button class="cart-item__remove" data-id="${c.id}">✕</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  sidebarTotal.textContent = `${total} грн`;

  sidebarBody.querySelectorAll('.cart-item__qty button').forEach(btn => {
    btn.addEventListener('click', () => changeQty(+btn.dataset.id, +btn.dataset.delta));
  });
  sidebarBody.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(+btn.dataset.id));
  });
}

// ---- Sidebar UI ----
cartBtn.addEventListener('click', () => sidebarOverlay.classList.add('open'));
sidebarClose.addEventListener('click', () => sidebarOverlay.classList.remove('open'));
sidebarOverlay.addEventListener('click', e => {
  if (e.target === sidebarOverlay) sidebarOverlay.classList.remove('open');
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) return;
  showToast(`✓ Замовлення оформлено! Сума: ${sidebarTotal.textContent}`);
  cart = [];
  updateCart();
  sidebarOverlay.classList.remove('open');
});

// ---- Product Modal ----
function openModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  modalBody.innerHTML = `
    <div class="modal__img" style="background: linear-gradient(135deg, ${gradients[(p.id-1)%8][0]}, ${gradients[(p.id-1)%8][1]})">${p.emoji}</div>
    <div class="modal__info">
      <div class="modal__cat">${p.category}</div>
      <h2 class="modal__name">${p.name}</h2>
      <p class="modal__text">${p.desc}</p>
      <div class="modal__price">${p.price} грн</div>
      <button class="modal__add" id="modalAddBtn">Додати до кошика</button>
    </div>
  `;

  modalOverlay.classList.add('open');

  $('#modalAddBtn').addEventListener('click', () => {
    addToCart(id);
    modalOverlay.classList.remove('open');
  });
}

modalClose.addEventListener('click', () => modalOverlay.classList.remove('open'));
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) modalOverlay.classList.remove('open');
});

// ---- Toast ----
let toastTimeout;

function showToast(msg) {
  clearTimeout(toastTimeout);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ---- Contact Form ----
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  showToast('Дякуємо! Ми зв\'яжемося з вами найближчим часом ✉️');
  e.target.reset();
});

// ---- Header scroll ----
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  lastScroll = y;
});

// ---- Mobile menu ----
menuBtn.addEventListener('click', () => nav.classList.toggle('open'));

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) nav.classList.remove('open');
});

// ---- Stat counter animation ----
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.target;
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = current + (target === 100 ? '%' : '+');
    }, 30);
    observer.unobserve(el);
  });
}, { threshold: 0.6 });

document.querySelectorAll('.stat__num').forEach(el => observer.observe(el));

// ---- Init ----
render();
updateCart();
