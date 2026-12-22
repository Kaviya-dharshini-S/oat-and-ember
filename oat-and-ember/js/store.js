// Cart and order storage, kept in localStorage so it survives page reloads.
const Store = (() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  let cart = read('oe-cart', []);
  const listeners = [];
  const emit = () => listeners.forEach(fn => fn());
  const save = () => { write('oe-cart', cart); emit(); };

  const unitPrice = (product, size) => Math.round(product.price * SIZES[size].mult);

  return {
    get cart() { return cart; },
    subscribe(fn) { listeners.push(fn); },

    add(id, size, grind, qty = 1) {
      const line = cart.find(l => l.id === id && l.size === size && l.grind === grind);
      if (line) line.qty += qty;
      else cart.push({ id, size, grind, qty });
      save();
    },
    setQty(index, qty) {
      if (qty < 1) cart.splice(index, 1);
      else cart[index].qty = qty;
      save();
    },
    remove(index) { cart.splice(index, 1); save(); },
    clear() { cart = []; save(); },

    lineTotal(line) {
      return unitPrice(PRODUCTS.find(p => p.id === line.id), line.size) * line.qty;
    },
    subtotal() { return cart.reduce((sum, l) => sum + this.lineTotal(l), 0); },
    count() { return cart.reduce((sum, l) => sum + l.qty, 0); },

    orders() { return read('oe-orders', []); },
    placeOrder(order) {
      const all = this.orders();
      all.unshift(order);
      write('oe-orders', all);
    },
    getOrder(id) { return this.orders().find(o => o.id === id); }
  };
})();
