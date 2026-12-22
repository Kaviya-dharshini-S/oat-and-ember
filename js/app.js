const app = document.getElementById('app');
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let filter = { roast: 'All', q: '' };
let timer = null;

const productOf = id => PRODUCTS.find(p => p.id === id);
// Bags sold so far, counted from saved orders. This is what makes stock go down.
const sold = id => Store.orders().reduce((sum, o) =>
  sum + o.items.filter(i => i.id === id).reduce((a, i) => a + i.qty, 0), 0);
const stockOf = p => Math.max(0, p.stock - sold(p.id));
const inCartQty = id => Store.cart.filter(l => l.id === id).reduce((s, l) => s + l.qty, 0);

const totals = method => {
  const subtotal = Store.subtotal();
  const delivery = method === 'delivery' && subtotal < FREE_DELIVERY_OVER ? DELIVERY_FEE : 0;
  return { subtotal, delivery, total: subtotal + delivery };
};

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- live roast schedule in the top bar ---------- */
function roastCountdown() {
  const now = new Date(), next = new Date(now);
  next.setMinutes(0, 0, 0);
  next.setHours(Math.floor(now.getHours() / 2) * 2 + 2);
  const s = Math.floor((next - now) / 1000);
  const pad = n => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
}
function tickBar() {
  document.getElementById('roast-bar').textContent =
    `Next fresh roast in ${roastCountdown()} · Small batches, roasted every 2 hours`;
}
setInterval(tickBar, 1000);
tickBar();

/* ---------- shop ---------- */
function card(p) {
  const left = stockOf(p), low = left > 0 && left <= 10;
  return `<article class="card">
    <div class="swatch" style="--c:${p.color}"><span>${esc(p.name)}</span></div>
    <div class="body">
      <h3>${esc(p.name)}</h3>
      <p class="meta">${esc(p.origin)} · ${p.roast} roast</p>
      <p class="notes">${p.notes.map(esc).join(' · ')}</p>
      <p class="blurb">${esc(p.blurb)}</p>
      <div class="opts">
        <label>Size
          <select id="size-${p.id}">${Object.entries(SIZES).map(([k, v]) =>
            `<option value="${k}">${v.label} — ${money(p.price * v.mult)}</option>`).join('')}</select>
        </label>
        <label>Grind
          <select id="grind-${p.id}">${GRINDS.map(g => `<option>${g}</option>`).join('')}</select>
        </label>
      </div>
      <div class="buy">
        <span class="${low ? 'low' : ''}">${left === 0 ? 'Sold out' : low ? `Only ${left} left` : 'In stock'}</span>
        <button class="btn" data-act="add" data-id="${p.id}" ${left ? '' : 'disabled'}>Add to cart</button>
      </div>
    </div>
  </article>`;
}
function renderGrid() {
  const q = filter.q.trim().toLowerCase();
  const list = PRODUCTS.filter(p =>
    (filter.roast === 'All' || p.roast === filter.roast) &&
    (p.name + p.origin + p.notes.join(' ')).toLowerCase().includes(q));
  document.getElementById('grid').innerHTML =
    list.length ? list.map(card).join('') : '<p class="empty">No coffees match that search.</p>';
}
function shop() {
  app.innerHTML = `
  <section class="hero">
    <p class="eyebrow">Small-batch roastery</p>
    <h1>Coffee roasted<br>the morning it ships.</h1>
    <p class="lede">Six single-origin coffees, roasted in small batches every two hours. Choose your grind and we'll do the rest.</p>
    <a class="btn" href="#about">Our roastery</a>
  </section>
  <section class="shop">
    <div class="toolbar">
      <div class="chips">${['All', 'Light', 'Medium', 'Dark'].map(r =>
        `<button class="chip ${filter.roast === r ? 'on' : ''}" data-act="chip" data-roast="${r}">${r}</button>`).join('')}</div>
      <input id="search" type="search" placeholder="Search coffees or notes" value="${esc(filter.q)}" aria-label="Search coffees">
    </div>
    <div id="grid" class="grid"></div>
  </section>`;
  renderGrid();
}

/* ---------- cart ---------- */
function cart() {
  const items = Store.cart;
  if (!items.length) {
    app.innerHTML = `<section class="page">
      <h1>Your cart is empty</h1>
      <p class="lede">Browse the shop and add a bag of something you love.</p>
      <a class="btn" href="#shop">Shop coffee</a></section>`;
    return;
  }
  app.innerHTML = `<section class="page cart">
    <div>
      <h1>Your cart</h1>
      ${items.map((l, i) => {
        const p = productOf(l.id);
        return `<div class="line">
          <div class="swatch sm" style="--c:${p.color}"></div>
          <div class="info"><h3>${esc(p.name)}</h3><p class="meta">${SIZES[l.size].label} · ${esc(l.grind)}</p></div>
          <div class="qty">
            <button data-act="qty" data-idx="${i}" data-d="-1" aria-label="Decrease">−</button>
            <span>${l.qty}</span>
            <button data-act="qty" data-idx="${i}" data-d="1" aria-label="Increase">+</button>
          </div>
          <strong>${money(Store.lineTotal(l))}</strong>
          <button class="link" data-act="remove" data-idx="${i}">Remove</button>
        </div>`;
      }).join('')}
    </div>
    <aside class="summary">
      <div class="row"><span>Subtotal</span><span>${money(Store.subtotal())}</span></div>
      <p class="meta">Pickup is free. Delivery is free over ${money(FREE_DELIVERY_OVER)}.</p>
      <a class="btn full" href="#checkout">Checkout</a>
    </aside>
  </section>`;
}

/* ---------- checkout ---------- */
function checkout() {
  if (!Store.cart.length) { location.hash = '#cart'; return; }
  app.innerHTML = `<section class="page checkout">
    <form id="checkout-form" novalidate>
      <h1>Checkout</h1>
      <h2>Contact</h2>
      <div class="grid2">
        <label>Full name<input name="name" autocomplete="name"></label>
        <label>Email<input name="email" type="email" autocomplete="email"></label>
        <label>Phone<input name="phone" type="tel" inputmode="numeric" autocomplete="tel"></label>
      </div>
      <h2>Fulfilment</h2>
      <div class="radios">
        <label><input type="radio" name="method" value="pickup" checked> Pickup at the roastery (free)</label>
        <label><input type="radio" name="method" value="delivery"> Delivery (${money(DELIVERY_FEE)}, free over ${money(FREE_DELIVERY_OVER)})</label>
      </div>
      <label id="addr-wrap" hidden>Delivery address
        <textarea name="address" rows="3" autocomplete="street-address"></textarea>
      </label>
      <p class="row total"><span>Total</span><span id="grand">${money(totals('pickup').total)}</span></p>
      <p class="error" id="form-error" role="alert"></p>
      <button class="btn full" type="submit">Place order</button>
    </form>
  </section>`;
}
function placeOrder(form) {
  const f = Object.fromEntries(new FormData(form));
  const errors = [];
  if (!f.name.trim()) errors.push('Please enter your name.');
  if (!/^\S+@\S+\.\S+$/.test(f.email)) errors.push('Please enter a valid email.');
  if (!/^\d{10}$/.test(f.phone.replace(/\s/g, ''))) errors.push('Phone should be 10 digits.');
  if (f.method === 'delivery' && !f.address.trim()) errors.push('Add a delivery address.');
  Store.cart.forEach(l => {
    const p = productOf(l.id), left = stockOf(p);
    if (l.qty > left) errors.push(`Only ${left} of ${p.name} left.`);
  });
  if (errors.length) { document.getElementById('form-error').textContent = errors.join(' '); return; }

  const t = totals(f.method);
  const id = 'OE-' + Date.now().toString(36).toUpperCase().slice(-6);
  Store.placeOrder({
    id, placedAt: Date.now(), method: f.method,
    customer: { name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(),
                address: f.method === 'delivery' ? f.address.trim() : '' },
    items: Store.cart.map(l => {
      const p = productOf(l.id);
      return { id: l.id, name: p.name, size: SIZES[l.size].label, grind: l.grind, qty: l.qty, line: Store.lineTotal(l) };
    }),
    ...t
  });
  Store.clear();
  toast('Order placed. Thank you!');
  location.hash = '#order/' + id;
}

/* ---------- live order tracking ---------- */
// Demo timings: each stage advances after a few seconds so the tracking is visible.
const STAGES = [0, 20, 60, 120, 180];
function order(id) {
  const o = Store.getOrder(id);
  if (!o) {
    app.innerHTML = `<section class="page"><h1>Order not found</h1>
      <p class="lede">Check the link or <a href="#shop">keep shopping</a>.</p></section>`;
    return;
  }
  const labels = ['Order placed', 'Roasting your batch', 'Packed with care',
    o.method === 'pickup' ? 'Ready for pickup' : 'On its way',
    o.method === 'pickup' ? 'Collected' : 'Delivered'];
  const render = () => {
    const secs = (Date.now() - o.placedAt) / 1000;
    const cur = STAGES.reduce((c, at, i) => secs >= at ? i : c, 0);
    if (cur === STAGES.length - 1) clearInterval(timer);
    app.innerHTML = `<section class="page order">
      <p class="eyebrow">Order ${esc(o.id)}</p>
      <h1>${cur === STAGES.length - 1 ? 'Enjoy your coffee.' : `Thanks, ${esc(o.customer.name.split(' ')[0])}.`}</h1>
      <ol class="timeline">${labels.map((label, i) =>
        `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}"><span></span>${label}</li>`).join('')}</ol>
      <div class="receipt">
        ${o.items.map(i => `<div class="row"><span>${esc(i.name)} · ${esc(i.size)} · ${esc(i.grind)} × ${i.qty}</span><span>${money(i.line)}</span></div>`).join('')}
        <div class="row"><span>Delivery</span><span>${money(o.delivery)}</span></div>
        <div class="row total"><span>Total</span><span>${money(o.total)}</span></div>
      </div>
      <p class="meta">Status updates automatically.</p>
    </section>`;
  };
  render();
  timer = setInterval(render, 1000);
}

/* ---------- about ---------- */
function about() {
  app.innerHTML = `<section class="page about">
    <p class="eyebrow">Our roastery</p>
    <h1>We roast small, and we roast often.</h1>
    <p class="lede">OAT &amp; EMBER began as a home roaster with one drum and a simple rule: never roast ahead of an order. Every bag is roasted close to when it ships.</p>
    <div class="facts">
      <div><strong>Every 2 hours</strong><span>Fresh roast batches</span></div>
      <div><strong>Single origin</strong><span>Traceable farms, named on every bag</span></div>
      <div><strong>Pickup or delivery</strong><span>Collect in store or have it sent</span></div>
    </div>
    <h2>Visit or order</h2>
    <p>Pickup hours: Monday to Saturday, 8:00 to 20:00. Questions? Email <a href="mailto:hello@oatandember.example">hello@oatandember.example</a>.</p>
  </section>`;
}

/* ---------- router and events ---------- */
function route() {
  clearInterval(timer);
  const [view, arg] = (location.hash.slice(1) || 'shop').split('/');
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === view));
  const pages = { shop, cart, checkout, order: () => order(arg), about };
  (pages[view] || shop)();
  window.scrollTo(0, 0);
}

app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'chip') { filter.roast = b.dataset.roast; shop(); }
  if (act === 'add') {
    const id = b.dataset.id, p = productOf(id);
    if (stockOf(p) - inCartQty(id) < 1) { toast(`Sorry, ${p.name} is sold out`); return; }
    Store.add(id, document.getElementById('size-' + id).value, document.getElementById('grind-' + id).value);
    toast(`${p.name} added to cart`);
  }
  if (act === 'qty') { const i = +b.dataset.idx; Store.setQty(i, Store.cart[i].qty + +b.dataset.d); cart(); }
  if (act === 'remove') { Store.remove(+b.dataset.idx); cart(); }
});
app.addEventListener('input', e => {
  if (e.target.id === 'search') { filter.q = e.target.value; renderGrid(); }
});
app.addEventListener('change', e => {
  if (e.target.name !== 'method') return;
  document.getElementById('addr-wrap').hidden = e.target.value !== 'delivery';
  document.getElementById('grand').textContent = money(totals(e.target.value).total);
});
app.addEventListener('submit', e => {
  if (e.target.id === 'checkout-form') { e.preventDefault(); placeOrder(e.target); }
});

const badge = () => { document.getElementById('cart-count').textContent = Store.count() || ''; };
Store.subscribe(badge);
badge();
window.addEventListener('hashchange', route);
route();
