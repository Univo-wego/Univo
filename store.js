if (top !== self) top.location = self.location; // منع عرض الموقع داخل إطار

const WHATSAPP = '2001114011070';
const $ = id => document.getElementById(id);
const money = n => Number(n).toLocaleString('en-US');
const safeImage = p => (typeof p === 'string' && /^[A-Za-z0-9._-]+\.(jpg|png)$/.test(p) ? p : '');

let products = [];
let cart = {};
try { cart = JSON.parse(localStorage.getItem('univo_cart')) || {}; } catch (e) { cart = {}; }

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

function render() {
  const grid = $('grid');
  grid.replaceChildren();
  products.filter(p => p.active).forEach(p => {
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
