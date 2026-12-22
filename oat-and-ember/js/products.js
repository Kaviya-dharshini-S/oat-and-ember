// Product catalogue. Prices are per 250 g bag in INR. Stock is in bags.
const PRODUCTS = [
  { id: 'cerrado', name: 'Cerrado', origin: 'Minas Gerais, Brazil', roast: 'Medium',
    notes: ['Cocoa', 'Hazelnut'], price: 850, stock: 42, color: '#4A3427',
    blurb: 'Round and sweet. Built for milk drinks and slow mornings.' },
  { id: 'sidamo', name: 'Sidamo', origin: 'Yirgacheffe, Ethiopia', roast: 'Light',
    notes: ['Peach', 'Jasmine'], price: 950, stock: 30, color: '#A8613A',
    blurb: 'Bright and floral, with a clean tea-like finish.' },
  { id: 'antioquia', name: 'Antioquia', origin: 'Antioquia, Colombia', roast: 'Medium',
    notes: ['Toffee'], price: 900, stock: 8, color: '#5C5B42',
    blurb: 'Smooth and buttery. A reliable everyday cup.' },
  { id: 'huila', name: 'Huila', origin: 'Huila, Colombia', roast: 'Medium',
    notes: ['Caramel'], price: 880, stock: 25, color: '#9A5A35',
    blurb: 'Caramel sweetness with a soft, rounded body.' },
  { id: 'tarrazu', name: 'Tarrazú', origin: 'Tarrazú, Costa Rica', roast: 'Dark',
    notes: ['Honey', 'Citrus'], price: 920, stock: 18, color: '#4F3424',
    blurb: 'Bold and syrupy, with a bright citrus lift.' },
  { id: 'yirgacheffe', name: 'Yirgacheffe', origin: 'Yirgacheffe, Ethiopia', roast: 'Light',
    notes: ['Bergamot'], price: 980, stock: 12, color: '#7A4B30',
    blurb: 'Fragrant and delicate. Best as a pour-over.' }
];

const SIZES = { '250': { label: '250 g', mult: 1 }, '1000': { label: '1 kg', mult: 3.6 } };
const GRINDS = ['Whole bean', 'Filter', 'Espresso', 'French press'];
const DELIVERY_FEE = 60;
const FREE_DELIVERY_OVER = 1200;
