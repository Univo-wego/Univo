if (top !== self) top.location = self.location; // منع عرض الصفحة داخل إطار

// اسم الحساب والريبو بيتقروا من الرابط تلقائياً
const REPO = `${location.hostname.split('.')[0]}/${location.pathname.split('/')[1]}`;
const TOKEN_KEY = 'univo_gh_token';
const ITERATIONS = 310000;

const $ = id => document.getElementById(id);
const enc = new TextEncoder();
let products = [];
let fileSha = null;
let curImage = '';
let failures = 0;
let lockedUntil = 0;

const say = (id, text) => { $(id).textContent = text; };
const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const b64 = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const fromB64 = str => new TextDecoder().decode(Uint8Array.from(atob(str), c => c.charCodeAt(0)));
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const button = (text, onClick) => { const b = el('button', '', text); b.type = 'button'; b.onclick = onClick; return b; };

async function hashPassword(pw) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(ADMIN_SALT), iterations: ITERATIONS, hash: 'SHA-256' }, key, 256);
  return toHex(bits);
}

// ===== الدخول =====
$('loginForm').onsubmit = async e => {
  e.preventDefault();
  if (Date.now() < lockedUntil) return say('loginMsg', 'استنى دقيقة وجرّب تاني');
  const user = $('user').value.trim();
  const hash = await hashPassword($('pass').value);
  $('pass').value = '';
  if (user === ADMIN_USER && !ADMIN_HASH) {
    return say('loginMsg', 'أول مرة: انسخ الهاش ده وحطه في ADMIN_HASH داخل ملف config.js: ' + hash);
  }
  if (user !== ADMIN_USER || hash !== ADMIN_HASH) {
    if (++failures >= 5) { lockedUntil = Date.now() + 60000; failures = 0; }
    return say('loginMsg', 'بيانات الدخول غلط');
  }
  failures = 0;
  $('login').hidden = true;
  $('manager').hidden = false;
  $('token').value = sessionStorage.getItem(TOKEN_KEY) || '';
  loadProducts();
};

$('token').onchange = () => sessionStorage.setItem(TOKEN_KEY, $('token').value.trim());
$('logout').onclick = () => { sessionStorage.removeItem(TOKEN_KEY); location.reload(); };

// ===== GitHub (التخزين الحقيقي للمنتجات والصور) =====
const gh = (path, opts = {}) => fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
  ...opts,
  headers: {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY) || ''}`,
    'Content-Type': 'application/json',
  },
});

async function loadProducts() {
  say('msg', 'جاري التحميل…');
  try {
    const r = await gh('products.json');
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'التوكن غلط أو مش مصرح له' : 'خطأ ' + r.status);
    const file = await r.json();
    fileSha = file.sha;
    products = JSON.parse(fromB64(file.content)).products || [];
    drawList();
    say('msg', '');
  } catch (err) {
    say('msg', 'تعذر التحميل: ' + err.message);
  }
}

async function persist(next) {
  const prev = products;
  products = next;
  try {
    const r = await gh('products.json', {
      method: 'PUT',
      body: JSON.stringify({
        message: 'تحديث المنتجات',
        content: b64(enc.encode(JSON.stringify({ products }, null, 2))),
        sha: fileSha,
      }),
    });
    if (!r.ok) throw new Error(r.status === 409 ? 'حصل تعارض، حدّث الصفحة وجرّب تاني' : 'فشل الحفظ (' + r.status + ')');
    fileSha = (await r.json()).content.sha;
  } catch (err) {
    products = prev;
    throw err;
  } finally {
    drawList();
  }
}

// الصورة بتتعاد معالجتها كـ JPEG: ده بيشيل أي كود مخفي ويمنع SVG
function toJpeg(file, max = 900) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return reject(new Error('الصورة لازم تكون JPG أو PNG أو WEBP'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('الصورة كبيرة (الحد 8 ميجا)'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => (b ? resolve(b) : reject(new Error('فشل معالجة الصورة')))
        , 'image/jpeg', 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('الملف مش صورة سليمة')); };
    img.src = url;
  });
}

async function uploadImage(file) {
  const blob = await toJpeg(file);
  const path = `p-${Date.now()}.jpg`;
  const r = await gh(path, {
    method: 'PUT',
    body: JSON.stringify({ message: 'صورة منتج', content: b64(new Uint8Array(await blob.arrayBuffer())) }),
  });
  if (!r.ok) throw new Error('فشل رفع الصورة (' + r.status + ')');
  return path;
}

// ===== إدارة المنتجات =====
function resetForm() {
  $('productForm').reset();
  $('pid').value = '';
  curImage = '';
  $('pactive').checked = true;
  $('saveBtn').textContent = 'حفظ ونشر';
}
$('resetBtn').onclick = resetForm;

$('productForm').onsubmit = async e => {
  e.preventDefault();
  const name = $('pname').value.trim().slice(0, 120);
  const description = $('pdesc').value.trim().slice(0, 1000);
  const raw = $('pprice').value;
  const price = Math.round(Number(raw) * 100) / 100;
  if (!name || raw === '' || !(price >= 0)) return say('msg', 'اكتب اسم المنتج وسعر صح');
  $('saveBtn').disabled = true;
  say('msg', 'جاري الحفظ…');
  try {
    const file = $('pimg').files[0];
    const image = file ? await uploadImage(file) : curImage;
    if (!image) throw new Error('ارفع صورة للمنتج');
    const id = $('pid').value || crypto.randomUUID();
    const item = { id, name, description, price, image, active: $('pactive').checked };
    const next = products.some(p => p.id === id)
      ? products.map(p => (p.id === id ? item : p))
      : [...products, item];
    await persist(next);
    resetForm();
    say('msg', 'تم النشر ✓');
  } catch (err) {
    say('msg', err.message);
  } finally {
    $('saveBtn').disabled = false;
  }
};

function startEdit(p) {
  $('pid').value = p.id;
  $('pname').value = p.name;
  $('pdesc').value = p.description;
  $('pprice').value = p.price;
  $('pactive').checked = p.active;
  curImage = p.image;
  $('saveBtn').textContent = 'حفظ التعديل';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function act(id, change, okText) {
  const next = change
    ? products.map(p => (p.id === id ? change(p) : p))
    : products.filter(p => p.id !== id);
  try { await persist(next); say('msg', okText); } catch (err) { say('msg', err.message); }
}

function drawList() {
  const list = $('list');
  list.replaceChildren();
  products.forEach(p => {
    const info = el('div', 'row-info');
    info.append(el('strong', '', p.name), el('span', 'muted', `${p.price} جنيه · ${p.active ? 'ظاهر في المتجر' : 'مخفي'}`));
    const row = el('div', 'row');
    row.append(
      info,
      button('تعديل', () => startEdit(p)),
      button(p.active ? 'إخفاء' : 'إظهار', () => act(p.id, x => ({ ...x, active: !x.active }), 'تم التحديث ✓')),
      button('حذف', () => { if (confirm('تحذف المنتج ده؟')) act(p.id, null, 'اتحذف ✓'); })
    );
    list.append(row);
  });
}
