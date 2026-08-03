// Deterministic in-browser demo dataset for StockPilot AI.
// No backend: everything is generated from a seeded PRNG so numbers are stable.

export type Category =
  | "Grains"
  | "Dairy"
  | "Beverages"
  | "Snacks"
  | "Household"
  | "Personal Care"
  | "Bakery";

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: Category;
  emoji: string;
  unit: string;
  stock: number;
  reorderPoint: number;
  costPrice: number;
  sellPrice: number;
  supplierId: string;
  expiryDate?: string; // ISO date
  createdAt: string;
}

export interface Sale {
  id: string;
  productId: string;
  qty: number;
  date: string; // ISO date
}

export interface StockMovement {
  id: string;
  productId: string;
  type: "purchase" | "sale" | "adjustment" | "waste";
  qty: number;
  date: string;
  note: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  city: string;
  leadTimeDays: number;
  rating: number;
  categories: Category[];
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  date: string;
  status: "draft" | "sent" | "received";
  lines: { productId: string; qty: number; unitCost: number }[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  since: string;
  creditLimit: number;
  outstanding: number;
  lastPayment: string;
  totalSpent: number;
}

export interface Expense {
  id: string;
  label: string;
  category: "Rent" | "Salaries" | "Utilities" | "Transport" | "Marketing" | "Other";
  amount: number;
  date: string;
}

export interface CommodityPoint {
  date: string;
  price: number;
}

export interface Commodity {
  id: string;
  name: string;
  emoji: string;
  unit: string;
  history: CommodityPoint[];
}

/* ------------------------------ helpers ------------------------------ */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20260801);

export const TODAY = new Date("2026-08-01T00:00:00.000Z");

export function daysAgo(n: number) {
  const d = new Date(TODAY);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export function daysAhead(n: number) {
  return daysAgo(-n);
}

export type CurrencyCode = "INR" | "USD";

// Base data is stored in USD; INR is converted for display.
export const CURRENCY_RATES: Record<CurrencyCode, number> = { USD: 1, INR: 83 };

let activeCurrency: CurrencyCode = "INR";

export function setActiveCurrency(code: CurrencyCode) {
  activeCurrency = code;
}

export function getActiveCurrency(): CurrencyCode {
  return activeCurrency;
}

export function formatCurrency(value: number, code: CurrencyCode = activeCurrency) {
  return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(value * CURRENCY_RATES[code]);
}

export function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value);
}

/* ----------------------------- suppliers ----------------------------- */

export const suppliers: Supplier[] = [
  {
    id: "sup-1",
    name: "Greenfield Wholesale",
    contact: "Amina Rahman",
    phone: "+1 (555) 214-8890",
    city: "Riverton",
    leadTimeDays: 2,
    rating: 4.8,
    categories: ["Grains", "Bakery"],
  },
  {
    id: "sup-2",
    name: "DairyLine Distributors",
    contact: "Marco Silva",
    phone: "+1 (555) 771-2043",
    city: "Northgate",
    leadTimeDays: 1,
    rating: 4.5,
    categories: ["Dairy"],
  },
  {
    id: "sup-3",
    name: "Sunrise Beverages Co.",
    contact: "Priya Nair",
    phone: "+1 (555) 908-4412",
    city: "Riverton",
    leadTimeDays: 3,
    rating: 4.2,
    categories: ["Beverages", "Snacks"],
  },
  {
    id: "sup-4",
    name: "HomeCare Supply Hub",
    contact: "Daniel Okoye",
    phone: "+1 (555) 330-7761",
    city: "Westbrook",
    leadTimeDays: 4,
    rating: 3.9,
    categories: ["Household", "Personal Care"],
  },
];

/* ------------------------------ products ----------------------------- */

interface Seed {
  name: string;
  category: Category;
  emoji: string;
  unit: string;
  cost: number;
  price: number;
  stock: number;
  reorder: number;
  supplier: string;
  velocity: number; // avg units/day
  expiryInDays?: number;
}

const seeds: Seed[] = [
  { name: "Premium Wheat Flour 10kg", category: "Grains", emoji: "🌾", unit: "bag", cost: 8.4, price: 12.5, stock: 6, reorder: 25, supplier: "sup-1", velocity: 7.2 },
  { name: "Basmati Rice 5kg", category: "Grains", emoji: "🍚", unit: "bag", cost: 9.8, price: 15.9, stock: 48, reorder: 20, supplier: "sup-1", velocity: 5.1 },
  { name: "Brown Lentils 1kg", category: "Grains", emoji: "🫘", unit: "pack", cost: 1.6, price: 2.9, stock: 92, reorder: 30, supplier: "sup-1", velocity: 3.4 },
  { name: "Refined Sugar 2kg", category: "Grains", emoji: "🧂", unit: "pack", cost: 2.1, price: 3.4, stock: 14, reorder: 30, supplier: "sup-1", velocity: 6.4 },
  { name: "Cooking Oil 5L", category: "Grains", emoji: "🛢️", unit: "can", cost: 11.2, price: 16.8, stock: 0, reorder: 15, supplier: "sup-1", velocity: 4.6 },
  { name: "Fresh Whole Milk 1L", category: "Dairy", emoji: "🥛", unit: "carton", cost: 0.95, price: 1.6, stock: 64, reorder: 40, supplier: "sup-2", velocity: 22.5, expiryInDays: 4 },
  { name: "Greek Yogurt 500g", category: "Dairy", emoji: "🍶", unit: "tub", cost: 1.7, price: 2.95, stock: 28, reorder: 25, supplier: "sup-2", velocity: 8.1, expiryInDays: 9 },
  { name: "Salted Butter 250g", category: "Dairy", emoji: "🧈", unit: "pack", cost: 2.3, price: 3.8, stock: 41, reorder: 20, supplier: "sup-2", velocity: 4.2, expiryInDays: 21 },
  { name: "Cheddar Cheese Block", category: "Dairy", emoji: "🧀", unit: "pack", cost: 4.1, price: 6.9, stock: 12, reorder: 15, supplier: "sup-2", velocity: 2.6, expiryInDays: 12 },
  { name: "Sparkling Water 1.5L", category: "Beverages", emoji: "💧", unit: "bottle", cost: 0.55, price: 1.1, stock: 210, reorder: 60, supplier: "sup-3", velocity: 12.8 },
  { name: "Orange Juice 1L", category: "Beverages", emoji: "🧃", unit: "carton", cost: 1.35, price: 2.5, stock: 33, reorder: 30, supplier: "sup-3", velocity: 6.9, expiryInDays: 16 },
  { name: "Ground Coffee 500g", category: "Beverages", emoji: "☕", unit: "pack", cost: 5.6, price: 10.5, stock: 26, reorder: 12, supplier: "sup-3", velocity: 3.1 },
  { name: "Green Tea Box 50s", category: "Beverages", emoji: "🍵", unit: "box", cost: 2.4, price: 4.6, stock: 88, reorder: 20, supplier: "sup-3", velocity: 0.7 },
  { name: "Energy Drink 250ml", category: "Beverages", emoji: "⚡", unit: "can", cost: 0.85, price: 1.9, stock: 140, reorder: 50, supplier: "sup-3", velocity: 9.4 },
  { name: "Potato Chips 150g", category: "Snacks", emoji: "🥔", unit: "pack", cost: 0.8, price: 1.75, stock: 96, reorder: 40, supplier: "sup-3", velocity: 10.2, expiryInDays: 45 },
  { name: "Chocolate Bar 100g", category: "Snacks", emoji: "🍫", unit: "bar", cost: 0.9, price: 2.0, stock: 22, reorder: 35, supplier: "sup-3", velocity: 8.6, expiryInDays: 60 },
  { name: "Mixed Nuts 400g", category: "Snacks", emoji: "🥜", unit: "pack", cost: 3.9, price: 6.5, stock: 54, reorder: 15, supplier: "sup-3", velocity: 1.1 },
  { name: "Salted Crackers 200g", category: "Snacks", emoji: "🍘", unit: "pack", cost: 0.7, price: 1.5, stock: 18, reorder: 25, supplier: "sup-3", velocity: 5.3, expiryInDays: 7 },
  { name: "Whole Wheat Bread", category: "Bakery", emoji: "🍞", unit: "loaf", cost: 0.95, price: 2.2, stock: 26, reorder: 30, supplier: "sup-1", velocity: 15.6, expiryInDays: 2 },
  { name: "Butter Croissant 6pk", category: "Bakery", emoji: "🥐", unit: "pack", cost: 2.4, price: 4.5, stock: 9, reorder: 12, supplier: "sup-1", velocity: 4.9, expiryInDays: 3 },
  { name: "Dish Soap 1L", category: "Household", emoji: "🧴", unit: "bottle", cost: 1.4, price: 2.8, stock: 72, reorder: 25, supplier: "sup-4", velocity: 2.9 },
  { name: "Laundry Detergent 3kg", category: "Household", emoji: "🧺", unit: "pack", cost: 6.2, price: 10.9, stock: 31, reorder: 12, supplier: "sup-4", velocity: 1.8 },
  { name: "Paper Towels 6 rolls", category: "Household", emoji: "🧻", unit: "pack", cost: 3.1, price: 5.4, stock: 120, reorder: 20, supplier: "sup-4", velocity: 0.6 },
  { name: "Toothpaste 120g", category: "Personal Care", emoji: "🪥", unit: "tube", cost: 1.1, price: 2.4, stock: 64, reorder: 20, supplier: "sup-4", velocity: 2.2 },
  { name: "Shampoo 400ml", category: "Personal Care", emoji: "🧖", unit: "bottle", cost: 2.8, price: 5.5, stock: 44, reorder: 15, supplier: "sup-4", velocity: 1.4 },
  { name: "Hand Sanitizer 250ml", category: "Personal Care", emoji: "🧼", unit: "bottle", cost: 1.2, price: 2.6, stock: 150, reorder: 20, supplier: "sup-4", velocity: 0.3 },
  { name: "Lay's Classic Salted 52g", category: "Snacks", emoji: "🥔", unit: "pack", cost: 0.14, price: 0.24, stock: 210, reorder: 80, supplier: "sup-3", velocity: 24.5, expiryInDays: 40 },
  { name: "Kurkure Masala Munch 90g", category: "Snacks", emoji: "🌶️", unit: "pack", cost: 0.2, price: 0.36, stock: 44, reorder: 60, supplier: "sup-3", velocity: 14.2, expiryInDays: 35 },
  { name: "Haldiram's Aloo Bhujia 400g", category: "Snacks", emoji: "🍟", unit: "pack", cost: 1.1, price: 1.75, stock: 62, reorder: 25, supplier: "sup-3", velocity: 6.4, expiryInDays: 90 },
  { name: "Parle-G Biscuits 800g", category: "Snacks", emoji: "🍪", unit: "pack", cost: 0.9, price: 1.45, stock: 12, reorder: 40, supplier: "sup-3", velocity: 11.8, expiryInDays: 120 },
  { name: "Aashirvaad Atta 10kg", category: "Grains", emoji: "🫓", unit: "bag", cost: 5.2, price: 6.9, stock: 18, reorder: 30, supplier: "sup-1", velocity: 8.8 },
  { name: "India Gate Basmati Rice 5kg", category: "Grains", emoji: "🍚", unit: "bag", cost: 7.4, price: 10.2, stock: 36, reorder: 20, supplier: "sup-1", velocity: 4.7 },
  { name: "Tata Salt 1kg", category: "Grains", emoji: "🧂", unit: "pack", cost: 0.28, price: 0.42, stock: 130, reorder: 50, supplier: "sup-1", velocity: 9.1 },
  { name: "Toor Dal 1kg", category: "Grains", emoji: "🫘", unit: "pack", cost: 1.7, price: 2.35, stock: 24, reorder: 35, supplier: "sup-1", velocity: 7.6 },
  { name: "Maggi 2-Minute Noodles 12pk", category: "Snacks", emoji: "🍜", unit: "pack", cost: 1.5, price: 2.2, stock: 58, reorder: 30, supplier: "sup-3", velocity: 10.4, expiryInDays: 150 },
  { name: "Amul Taaza Milk 1L Pouch", category: "Dairy", emoji: "🥛", unit: "pouch", cost: 0.7, price: 0.94, stock: 88, reorder: 60, supplier: "sup-2", velocity: 31.5, expiryInDays: 2 },
  { name: "Amul Butter 500g", category: "Dairy", emoji: "🧈", unit: "pack", cost: 3.2, price: 4.3, stock: 26, reorder: 20, supplier: "sup-2", velocity: 3.9, expiryInDays: 30 },
  { name: "Paneer Fresh 400g", category: "Dairy", emoji: "🧀", unit: "pack", cost: 1.9, price: 2.9, stock: 9, reorder: 18, supplier: "sup-2", velocity: 5.2, expiryInDays: 5 },
  { name: "Desi Ghee 1L", category: "Dairy", emoji: "🍯", unit: "jar", cost: 8.5, price: 12.4, stock: 21, reorder: 10, supplier: "sup-2", velocity: 1.6 },
  { name: "Masala Chai Tea 500g", category: "Beverages", emoji: "🫖", unit: "pack", cost: 2.6, price: 4.1, stock: 47, reorder: 20, supplier: "sup-3", velocity: 4.4 },
  { name: "Thums Up 750ml", category: "Beverages", emoji: "🥤", unit: "bottle", cost: 0.42, price: 0.72, stock: 96, reorder: 50, supplier: "sup-3", velocity: 12.1 },
  { name: "Mustard Oil 5L", category: "Grains", emoji: "🛢️", unit: "can", cost: 8.9, price: 12.1, stock: 7, reorder: 14, supplier: "sup-1", velocity: 3.8 },
];

export const products: Product[] = seeds.map((s, i) => ({
  id: `p-${i + 1}`,
  name: s.name,
  sku: `SP-${String(i + 1).padStart(4, "0")}`,
  barcode: `840${String(1000000 + i * 7919).slice(0, 7)}${(i % 10)}`,
  category: s.category,
  emoji: s.emoji,
  unit: s.unit,
  stock: s.stock,
  reorderPoint: s.reorder,
  costPrice: s.cost,
  sellPrice: s.price,
  supplierId: s.supplier,
  ...(s.expiryInDays !== undefined ? { expiryDate: daysAhead(s.expiryInDays) } : {}),
  createdAt: daysAgo(200 + i),
}));

export const productVelocity: Record<string, number> = Object.fromEntries(
  seeds.map((s, i) => [`p-${i + 1}`, s.velocity]),
);

/* ------------------------------- sales ------------------------------- */

const DAYS = 120;

export const sales: Sale[] = (() => {
  const out: Sale[] = [];
  let n = 0;
  for (let d = DAYS - 1; d >= 0; d--) {
    const date = daysAgo(d);
    const weekday = new Date(date).getUTCDay();
    const weekendBoost = weekday === 0 || weekday === 6 ? 1.28 : 1;
    const growth = 1 + (DAYS - d) / DAYS / 3.2; // gentle upward trend
    for (const p of products) {
      const base = productVelocity[p.id] ?? 1;
      const noise = 0.6 + rnd() * 0.9;
      const qty = Math.round(base * weekendBoost * growth * noise);
      if (qty <= 0) continue;
      out.push({ id: `s-${n++}`, productId: p.id, qty, date });
    }
  }
  return out;
})();

/* --------------------------- stock movements -------------------------- */

export const movements: StockMovement[] = (() => {
  const out: StockMovement[] = [];
  let n = 0;
  for (let d = 30; d >= 0; d--) {
    const date = daysAgo(d);
    const p = products[Math.floor(rnd() * products.length)]!;
    const roll = rnd();
    const type: StockMovement["type"] =
      roll > 0.62 ? "purchase" : roll > 0.28 ? "sale" : roll > 0.12 ? "adjustment" : "waste";
    const qty =
      type === "purchase"
        ? Math.round(20 + rnd() * 60)
        : type === "sale"
          ? -Math.round(3 + rnd() * 25)
          : type === "waste"
            ? -Math.round(1 + rnd() * 6)
            : Math.round(rnd() * 8) - 4;
    out.push({
      id: `m-${n++}`,
      productId: p.id,
      type,
      qty,
      date,
      note:
        type === "purchase"
          ? `Received from ${suppliers.find((s) => s.id === p.supplierId)?.name}`
          : type === "sale"
            ? "Counter sales batch"
            : type === "waste"
              ? "Expired / damaged stock removed"
              : "Manual stock count correction",
    });
  }
  return out.reverse();
})();

/* ----------------------------- customers ----------------------------- */

export const customers: Customer[] = [
  { id: "c-1", name: "Hassan Family Store", phone: "+1 (555) 442-1180", since: daysAgo(640), creditLimit: 1500, outstanding: 1240, lastPayment: daysAgo(38), totalSpent: 14820 },
  { id: "c-2", name: "Maria Delgado", phone: "+1 (555) 220-7734", since: daysAgo(410), creditLimit: 600, outstanding: 180, lastPayment: daysAgo(6), totalSpent: 5210 },
  { id: "c-3", name: "Riverton Cafe", phone: "+1 (555) 909-3312", since: daysAgo(880), creditLimit: 3000, outstanding: 2760, lastPayment: daysAgo(52), totalSpent: 38400 },
  { id: "c-4", name: "Ken Watanabe", phone: "+1 (555) 118-9042", since: daysAgo(150), creditLimit: 400, outstanding: 0, lastPayment: daysAgo(3), totalSpent: 1980 },
  { id: "c-5", name: "Northgate Hostel", phone: "+1 (555) 664-2210", since: daysAgo(520), creditLimit: 2000, outstanding: 940, lastPayment: daysAgo(19), totalSpent: 22150 },
  { id: "c-6", name: "Aisha Bello", phone: "+1 (555) 301-7788", since: daysAgo(95), creditLimit: 500, outstanding: 320, lastPayment: daysAgo(27), totalSpent: 2640 },
];

/* ------------------------------ expenses ------------------------------ */

export const expenses: Expense[] = (() => {
  const out: Expense[] = [];
  for (let m = 5; m >= 0; m--) {
    const date = daysAgo(m * 30 + 2);
    out.push(
      { id: `e-r${m}`, label: "Shop rent", category: "Rent", amount: 2400, date },
      { id: `e-s${m}`, label: "Staff salaries", category: "Salaries", amount: 3800 + Math.round(rnd() * 300), date },
      { id: `e-u${m}`, label: "Electricity & water", category: "Utilities", amount: 520 + Math.round(rnd() * 180), date },
      { id: `e-t${m}`, label: "Delivery & transport", category: "Transport", amount: 340 + Math.round(rnd() * 160), date },
      { id: `e-m${m}`, label: "Local ads & flyers", category: "Marketing", amount: 180 + Math.round(rnd() * 120), date },
    );
  }
  return out;
})();

/* ---------------------------- purchase orders -------------------------- */

export const purchaseOrders: PurchaseOrder[] = [
  {
    id: "PO-2041",
    supplierId: "sup-2",
    date: daysAgo(3),
    status: "sent",
    lines: [
      { productId: "p-6", qty: 200, unitCost: 0.95 },
      { productId: "p-7", qty: 60, unitCost: 1.7 },
    ],
  },
  {
    id: "PO-2040",
    supplierId: "sup-1",
    date: daysAgo(9),
    status: "received",
    lines: [
      { productId: "p-1", qty: 80, unitCost: 8.4 },
      { productId: "p-4", qty: 60, unitCost: 2.1 },
    ],
  },
  {
    id: "PO-2039",
    supplierId: "sup-3",
    date: daysAgo(16),
    status: "received",
    lines: [
      { productId: "p-14", qty: 240, unitCost: 0.85 },
      { productId: "p-15", qty: 180, unitCost: 0.8 },
    ],
  },
  {
    id: "PO-2038",
    supplierId: "sup-4",
    date: daysAgo(24),
    status: "received",
    lines: [{ productId: "p-22", qty: 40, unitCost: 6.2 }],
  },
];

/* ---------------------------- commodities ----------------------------- */

const commoditySeeds: { id: string; name: string; emoji: string; unit: string; start: number; drift: number }[] = [
  { id: "wheat", name: "Wheat", emoji: "🌾", unit: "per 10kg", start: 8.1, drift: 0.055 },
  { id: "rice", name: "Rice", emoji: "🍚", unit: "per 5kg", start: 9.9, drift: -0.018 },
  { id: "milk", name: "Milk", emoji: "🥛", unit: "per litre", start: 0.92, drift: 0.032 },
  { id: "sugar", name: "Sugar", emoji: "🧂", unit: "per 2kg", start: 2.2, drift: 0.041 },
  { id: "flour", name: "Flour", emoji: "🫓", unit: "per 5kg", start: 4.3, drift: 0.026 },
  { id: "oil", name: "Cooking Oil", emoji: "🛢️", unit: "per 5L", start: 11.6, drift: -0.035 },
];

export const commodities: Commodity[] = commoditySeeds.map((c) => {
  const history: CommodityPoint[] = [];
  let price = c.start;
  for (let d = 89; d >= 0; d--) {
    price = price * (1 + c.drift / 90) + (rnd() - 0.5) * c.start * 0.012;
    history.push({ date: daysAgo(d), price: Math.round(price * 100) / 100 });
  }
  return { id: c.id, name: c.name, emoji: c.emoji, unit: c.unit, history };
});
