if (top !== self) top.location = self.location; // منع عرض الموقع داخل إطار

const WHATSAPP = '2001114011070';
const PHONE = '+' + WHATSAPP;
const EMAIL = 'aam967032@gmail.com';
const TELEGRAM = 'https://t.me/@MohamedWageh00';
const $ = id => document.getElementById(id);
const money = n => Number(n).toLocaleString('en-US');
const safeImage = p => (typeof p === 'string' && /^[A-Za-z0-9._-]+\.(jpg|png)$/.test(p) ? p : '');

let products = [];
let cart = {};
try { cart = JSON.parse(localStorage.getItem('univo_cart')) || {}; } catch (e) { cart = {}; }

// تطبيع النص العربي: البحث ما يفرقش بين أ/إ/ا وة/ه وى/ي والتشكيل
const norm = s => String(s || '')
  .toLowerCase()
  .replace(/[\u064B-\u065F\u0670]/g, '')
  .replace(/[أإآ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .replace(/\s+/g, ' ')
  .trim();

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function button(text, cls, onClick) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.onclick = onClick;
  return b;
}

function linkBtn(text, cls, href) {
  const a = el('a', 'contact-btn ' + cls, text);
  a.href = href;
  if (href.startsWith('http')) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  return a;
}

// ===== السلة =====
function setQty(id, qty) {
  qty = Math.max(0, Math.min(99, Math.floor(qty)));
  if (qty) cart[id] = qty; else delete cart[id];
  localStorage.setItem('univo_cart', JSON.stringify(cart));
  render();
}

function cartLines() {
  return products
    .filter(p => cart[p.id])
    .map(p => ({ p, q: cart[p.id], sum: p.price * cart[p.id] }));
}

// ===== البحث =====
function rank(p, q) {
  const name = norm(p.name);
  if (name.startsWith(q)) return 0;
  if (name.split(' ').some(w => w.startsWith(q))) return 1;
  if (name.includes(q)) return 2;
  return 3;
}

function results(q) {
  return products
    .filter(p => p.active && (!q || q.split(' ').every(w => norm(p.name + ' ' + p.description).includes(w))))
    .sort((a, b) => rank(a, q) - rank(b, q));
}

function notFound(term) {
  const wrap = el('div', 'nf');
  wrap.append(
    el('p', 'nf-title', 'المنتج ده مش موجود حالياً'),
    el('p', 'nf-text', 'سنضيف هذا المنتج قريباً، أو تواصل مع البائع مباشرة:')
  );
  const msg = encodeURIComponent('السلام عليكم، عايز أسأل عن: ' + term);
  wrap.append(
    linkBtn('واتساب', 'wa', `https://wa.me/${WHATSAPP}?text=${msg}`),
    linkBtn('تيليجرام', 'tg', TELEGRAM),
    linkBtn('اتصال', 'call', `tel:${PHONE}`),
    linkBtn('إيميل', 'mail', `mailto:${EMAIL}?subject=${encodeURIComponent('استفسار عن منتج')}&body=${msg}`)
  );
  return wrap;
}

function hideSuggest() { $('suggest').hidden = true; }

function renderSuggest() {
  const raw = $('search').value;
  const q = norm(raw);
  const box = $('suggest');
  box.replaceChildren();
  $('clearSearch').hidden = !raw;
  if (!q) { hideSuggest(); return; }
  box.hidden = false;

  const list = results(q);
  if (!list.length) {
    box.append(notFound(raw.trim()));
    return;
  }
  list.slice(0, 5).forEach(p => {
    const item = button('', 'suggest-item', () => {
      $('search').value = p.name;
      render();
      hideSuggest();
    });
    const thumb = el('img');
    if (p.image) thumb.src = p.image;
    thumb.alt = '';
    const info = el('span', 'suggest-info');
    info.append(el('strong', '', p.name), el('span', 'muted', money(p.price) + ' جنيه'));
    item.append(thumb, info);
    box.append(item);
  });
}

// ===== العرض =====
function renderGrid(q) {
  const grid = $('grid');
  grid.replaceChildren();
  results(q).forEach(p => {
    const card = el('article', 'card');
    const img = el('img');
    if (p.image) img.src = p.image;
    img.alt = p.name;
    img.loading = 'lazy';
    const body = el('div', 'card-body');
    body.append(
      el('h3', '', p.name),
      el('p', 'desc', p.description),
      el('p', 'price', money(p.price) + ' جنيه'),
      button('أضف للسلة', 'primary', () => setQty(p.id, (cart[p.id] || 0) + 1))
    );
    card.append(img, body);
    grid.append(card);
  });
}

function renderCart() {
  const lines = cartLines();
  const box = $('cartItems');
  box.replaceChildren();
  let total = 0, count = 0;
  lines.forEach(({ p, q, sum }) => {
    total += sum;
    count += q;
    const info = el('div', 'row-info');
    info.append(el('span', '', p.name), el('span', 'muted', money(sum) + ' جنيه'));
    const qty = el('div', 'qty');
    qty.append(
      button('−', 'qty-btn', () => setQty(p.id, q - 1)),
      el('span', '', String(q)),
      button('+', 'qty-btn', () => setQty(p.id, q + 1))
    );
    const row = el('div', 'row');
    row.append(info, qty);
    box.append(row);
  });
  if (!lines.length) box.append(el('p', 'muted', 'السلة فاضية'));
  $('total').textContent = money(total);
  $('cartCount').textContent = String(count);
  $('checkout').disabled = !lines.length;
}

function render() {
  renderGrid(norm($('search').value));
  renderCart();
}

// ===== الأحداث =====
$('search').oninput = () => { render(); renderSuggest(); };
$('search').onfocus = () => renderSuggest();
$('clearSearch').onclick = () => {
  $('search').value = '';
  render();
  hideSuggest();
  $('clearSearch').hidden = true;
  $('search').focus();
};
document.addEventListener('click', e => {
  if (!$('searchBox').contains(e.target)) hideSuggest();
});

$('cartBtn').onclick = () => { $('cart').hidden = false; };
$('closeCart').onclick = () => { $('cart').hidden = true; };

$('checkout').onclick = () => {
  const lines = cartLines();
  if (!lines.length) return;
  const total = lines.reduce((s, l) => s + l.sum, 0);
  const text =
    'السلام عليكم، عايز أطلب:\n' +
    lines.map(l => `- ${l.p.name} × ${l.q} = ${money(l.sum)} جنيه`).join('\n') +
    `\n\nالإجمالي: ${money(total)} جنيه`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
};

// ===== تحميل المنتجات =====
fetch('products.json?t=' + Date.now(), { cache: 'no-store' })
  .then(r => { if (!r.ok) throw new Error('load'); return r.json(); })
  .then(data => {
    products = (Array.isArray(data.products) ? data.products : []).map(p => ({
      id: String(p.id),
      name: String(p.name || ''),
      description: String(p.description || ''),
      price: Number(p.price) || 0,
      image: safeImage(p.image),
      active: p.active !== false,
    }));
    $('status').hidden = products.length > 0;
    $('status').textContent = 'لسه مفيش منتجات';
    render();
  })
  .catch(() => {
    $('status').textContent = 'تعذر تحميل المنتجات، حاول تاني بعد شوية';
  });
