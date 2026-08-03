import {
  commodities,
  customers,
  daysAgo,
  expenses,
  productVelocity,
  sales,
  TODAY,
  type Product,
} from "./demo-data";

export interface ProductStats {
  product: Product;
  unitsSold30: number;
  unitsSold7: number;
  revenue30: number;
  profit30: number;
  margin: number;
  velocity: number; // units/day
  daysOfStock: number;
  daysToExpiry: number | null;
  status: "out" | "low" | "healthy" | "overstocked";
}

const salesByProduct = (() => {
  const map = new Map<string, { date: string; qty: number }[]>();
  for (const s of sales) {
    const list = map.get(s.productId) ?? [];
    list.push({ date: s.date, qty: s.qty });
    map.set(s.productId, list);
  }
  return map;
})();

function soldWithin(productId: string, days: number) {
  const cutoff = daysAgo(days);
  return (salesByProduct.get(productId) ?? [])
    .filter((s) => s.date > cutoff)
    .reduce((a, b) => a + b.qty, 0);
}

export function daysBetween(iso: string) {
  return Math.round((new Date(iso).getTime() - TODAY.getTime()) / 86400000);
}

export function getProductStats(products: Product[]): ProductStats[] {
  return products.map((product) => {
    const unitsSold30 = soldWithin(product.id, 30);
    const unitsSold7 = soldWithin(product.id, 7);
    const velocity = unitsSold30 > 0 ? unitsSold30 / 30 : (productVelocity[product.id] ?? 0.2);
    const revenue30 = unitsSold30 * product.sellPrice;
    const profit30 = unitsSold30 * (product.sellPrice - product.costPrice);
    const margin = (product.sellPrice - product.costPrice) / product.sellPrice;
    const daysOfStock = velocity > 0 ? product.stock / velocity : 999;
    const daysToExpiry = product.expiryDate ? daysBetween(product.expiryDate) : null;
    const status: ProductStats["status"] =
      product.stock === 0
        ? "out"
        : product.stock <= product.reorderPoint
          ? "low"
          : daysOfStock > 90
            ? "overstocked"
            : "healthy";
    return {
      product,
      unitsSold30,
      unitsSold7,
      revenue30,
      profit30,
      margin,
      velocity,
      daysOfStock,
      daysToExpiry,
      status,
    };
  });
}

export interface Kpis {
  revenue30: number;
  revenuePrev30: number;
  profit30: number;
  profitPrev30: number;
  inventoryValue: number;
  inventoryRetailValue: number;
  lowStock: ProductStats[];
  outOfStock: ProductStats[];
  expiringSoon: ProductStats[];
  overstocked: ProductStats[];
  topSellers: ProductStats[];
  slowMovers: ProductStats[];
  expenses30: number;
  netProfit30: number;
  outstandingCredit: number;
  turnover: number;
}

export function getKpis(products: Product[]): Kpis {
  const stats = getProductStats(products);

  const revenue30 = stats.reduce((a, s) => a + s.revenue30, 0);
  const profit30 = stats.reduce((a, s) => a + s.profit30, 0);

  const cutoffPrev = daysAgo(60);
  const cutoffCurr = daysAgo(30);
  let revenuePrev30 = 0;
  let profitPrev30 = 0;
  for (const p of products) {
    const qty = (salesByProduct.get(p.id) ?? [])
      .filter((s) => s.date > cutoffPrev && s.date <= cutoffCurr)
      .reduce((a, b) => a + b.qty, 0);
    revenuePrev30 += qty * p.sellPrice;
    profitPrev30 += qty * (p.sellPrice - p.costPrice);
  }

  const inventoryValue = products.reduce((a, p) => a + p.stock * p.costPrice, 0);
  const inventoryRetailValue = products.reduce((a, p) => a + p.stock * p.sellPrice, 0);
  const cogs30 = stats.reduce((a, s) => a + s.unitsSold30 * s.product.costPrice, 0);

  const expenses30 = expenses
    .filter((e) => e.date > daysAgo(30))
    .reduce((a, e) => a + e.amount, 0);

  return {
    revenue30,
    revenuePrev30,
    profit30,
    profitPrev30,
    inventoryValue,
    inventoryRetailValue,
    lowStock: stats.filter((s) => s.status === "low").sort((a, b) => a.daysOfStock - b.daysOfStock),
    outOfStock: stats.filter((s) => s.status === "out"),
    expiringSoon: stats
      .filter((s) => s.daysToExpiry !== null && s.daysToExpiry <= 14 && s.product.stock > 0)
      .sort((a, b) => (a.daysToExpiry ?? 0) - (b.daysToExpiry ?? 0)),
    overstocked: stats.filter((s) => s.status === "overstocked").sort((a, b) => b.daysOfStock - a.daysOfStock),
    topSellers: [...stats].sort((a, b) => b.revenue30 - a.revenue30).slice(0, 6),
    slowMovers: [...stats].sort((a, b) => a.velocity - b.velocity).slice(0, 6),
    expenses30,
    netProfit30: profit30 - expenses30,
    outstandingCredit: customers.reduce((a, c) => a + c.outstanding, 0),
    turnover: inventoryValue > 0 ? (cogs30 * 12) / inventoryValue : 0,
  };
}

/* --------------------------- health score --------------------------- */

export interface HealthFactor {
  label: string;
  score: number; // 0-100
  weight: number;
  detail: string;
}

export interface HealthScore {
  score: number;
  grade: string;
  factors: HealthFactor[];
}

export function getHealthScore(products: Product[]): HealthScore {
  const k = getKpis(products);
  const stats = getProductStats(products);

  const stockIssues = k.lowStock.length + k.outOfStock.length * 1.5 + k.expiringSoon.length;
  const inventoryEfficiency = clamp(100 - (stockIssues / Math.max(products.length, 1)) * 220);

  const grossMargin = k.revenue30 > 0 ? k.profit30 / k.revenue30 : 0;
  const profitability = clamp((grossMargin / 0.42) * 100);

  const turnover = clamp((k.turnover / 8) * 100);

  const creditRatio = k.revenue30 > 0 ? k.outstandingCredit / k.revenue30 : 1;
  const creditHealth = clamp(100 - creditRatio * 180);

  const expenseRatio = k.revenue30 > 0 ? k.expenses30 / k.revenue30 : 1;
  const expenseControl = clamp(100 - Math.max(0, expenseRatio - 0.2) * 260);

  const deadCapital = stats
    .filter((s) => s.daysOfStock > 90)
    .reduce((a, s) => a + s.product.stock * s.product.costPrice, 0);
  const capital = clamp(100 - (deadCapital / Math.max(k.inventoryValue, 1)) * 210);

  const factors: HealthFactor[] = [
    {
      label: "Inventory efficiency",
      score: Math.round(inventoryEfficiency),
      weight: 0.22,
      detail: `${k.outOfStock.length} out of stock, ${k.lowStock.length} low, ${k.expiringSoon.length} expiring soon`,
    },
    {
      label: "Profitability",
      score: Math.round(profitability),
      weight: 0.24,
      detail: `${(grossMargin * 100).toFixed(1)}% gross margin over the last 30 days`,
    },
    {
      label: "Stock turnover",
      score: Math.round(turnover),
      weight: 0.18,
      detail: `${k.turnover.toFixed(1)}x annualised turnover`,
    },
    {
      label: "Customer credit",
      score: Math.round(creditHealth),
      weight: 0.16,
      detail: `${Math.round(creditRatio * 100)}% of monthly revenue is unpaid credit`,
    },
    {
      label: "Expense control",
      score: Math.round(expenseControl),
      weight: 0.12,
      detail: `Operating costs are ${Math.round(expenseRatio * 100)}% of revenue`,
    },
    {
      label: "Capital in dead stock",
      score: Math.round(capital),
      weight: 0.08,
      detail: `${Math.round((deadCapital / Math.max(k.inventoryValue, 1)) * 100)}% of inventory value moves slower than 90 days`,
    },
  ];

  const score = Math.round(factors.reduce((a, f) => a + f.score * f.weight, 0));
  const grade = score >= 85 ? "Excellent" : score >= 70 ? "Strong" : score >= 55 ? "Fair" : "Needs attention";
  return { score, grade, factors };
}

function clamp(v: number) {
  return Math.max(0, Math.min(100, v));
}

/* ---------------------------- AI insights ---------------------------- */

export interface Insight {
  id: string;
  title: string;
  body: string;
  severity: "critical" | "warning" | "opportunity" | "positive";
  impact?: string;
}

export function getInsights(products: Product[]): Insight[] {
  const k = getKpis(products);
  const stats = getProductStats(products);
  const out: Insight[] = [];

  for (const s of k.outOfStock.slice(0, 2)) {
    out.push({
      id: `out-${s.product.id}`,
      title: `${s.product.name} is out of stock`,
      body: `You normally sell about ${s.velocity.toFixed(1)} ${s.product.unit}s a day. Every extra day out of stock costs roughly ${(s.velocity * (s.product.sellPrice - s.product.costPrice)).toFixed(2)} in lost profit.`,
      severity: "critical",
      impact: `~${Math.round(s.velocity * (s.product.sellPrice - s.product.costPrice) * 7)} lost profit per week`,
    });
  }

  for (const s of k.lowStock.slice(0, 2)) {
    out.push({
      id: `low-${s.product.id}`,
      title: `Restock ${s.product.name} within ${Math.max(1, Math.floor(s.daysOfStock))} days`,
      body: `Only ${s.product.stock} ${s.product.unit}s left against a reorder point of ${s.product.reorderPoint}. At the current pace you run out in ${s.daysOfStock.toFixed(1)} days.`,
      severity: "warning",
    });
  }

  for (const s of k.expiringSoon.slice(0, 2)) {
    out.push({
      id: `exp-${s.product.id}`,
      title: `${s.product.name} expires in ${s.daysToExpiry} days`,
      body: `${s.product.stock} ${s.product.unit}s on hand and ${(s.velocity * (s.daysToExpiry ?? 0)).toFixed(0)} expected to sell before expiry. Consider a ${s.margin > 0.4 ? 15 : 10}% clearance discount to protect margin.`,
      severity: "warning",
      impact: `${Math.max(0, Math.round(s.product.stock - s.velocity * (s.daysToExpiry ?? 0)))} units at risk`,
    });
  }

  const dead = k.overstocked[0];
  if (dead) {
    out.push({
      id: `slow-${dead.product.id}`,
      title: `Cut back on ${dead.product.name}`,
      body: `You are holding ${Math.round(dead.daysOfStock)} days of stock. Freeing this capital and moving it into your fastest sellers could lift monthly profit by around ${Math.round(((dead.product.stock * dead.product.costPrice) / Math.max(k.inventoryValue, 1)) * 100 * 1.4)}%.`,
      severity: "opportunity",
      impact: `${Math.round(dead.product.stock * dead.product.costPrice)} of capital tied up`,
    });
  }

  const best = [...stats].sort((a, b) => b.profit30 - a.profit30)[0];
  if (best) {
    out.push({
      id: `top-${best.product.id}`,
      title: `${best.product.name} is your profit engine`,
      body: `It generated ${Math.round(best.profit30)} in gross profit over 30 days at a ${(best.margin * 100).toFixed(0)}% margin. Give it prime shelf space and keep at least ${Math.ceil(best.velocity * 10)} units buffered.`,
      severity: "positive",
    });
  }

  const rising = commodities
    .map((c) => {
      const first = c.history[0]?.price ?? 1;
      const last = c.history[c.history.length - 1]?.price ?? 1;
      return { c, change: (last - first) / first };
    })
    .sort((a, b) => b.change - a.change)[0];
  if (rising && rising.change > 0.01) {
    out.push({
      id: `commodity-${rising.c.id}`,
      title: `${rising.c.name} prices are up ${(rising.change * 100).toFixed(1)}%`,
      body: `Buy your next ${rising.c.name.toLowerCase()} order early — the 90-day trend is rising and suppliers usually pass this on within two weeks.`,
      severity: "opportunity",
    });
  }

  const risky = customers.filter((c) => c.outstanding > c.creditLimit * 0.7);
  if (risky.length > 0) {
    out.push({
      id: "credit",
      title: `${risky.length} customers are near their credit limit`,
      body: `${risky.map((c) => c.name).join(", ")} owe a combined ${Math.round(risky.reduce((a, c) => a + c.outstanding, 0))}. Send a payment reminder before extending more credit.`,
      severity: "warning",
    });
  }

  return out;
}

/* -------------------------- restock planning -------------------------- */

export interface RestockRecommendation {
  product: Product;
  velocity: number;
  daysOfStock: number;
  recommendedQty: number;
  reorderBy: string;
  expectedDemand30: number;
  seasonalNote: string;
  urgency: "now" | "this-week" | "monitor";
  estimatedCost: number;
}

export function getRestockPlan(products: Product[]): RestockRecommendation[] {
  const stats = getProductStats(products);
  const month = TODAY.getUTCMonth();
  return stats
    .filter((s) => s.daysOfStock < 30)
    .sort((a, b) => a.daysOfStock - b.daysOfStock)
    .map((s) => {
      const seasonalFactor = seasonal(s.product.category, month);
      const expectedDemand30 = Math.round(s.velocity * 30 * seasonalFactor);
      const target = Math.ceil(s.velocity * 21 * seasonalFactor + s.product.reorderPoint * 0.5);
      const recommendedQty = Math.max(0, target - s.product.stock);
      const leadDays = 2;
      const reorderInDays = Math.max(0, Math.floor(s.daysOfStock - leadDays));
      return {
        product: s.product,
        velocity: s.velocity,
        daysOfStock: s.daysOfStock,
        recommendedQty,
        reorderBy: daysAgo(-reorderInDays),
        expectedDemand30,
        seasonalNote:
          seasonalFactor > 1.05
            ? `Demand trending up ~${Math.round((seasonalFactor - 1) * 100)}% this season`
            : seasonalFactor < 0.95
              ? `Demand softening ~${Math.round((1 - seasonalFactor) * 100)}% this season`
              : "Stable seasonal demand",
        urgency: s.daysOfStock < 3 ? "now" : s.daysOfStock < 10 ? "this-week" : "monitor",
        estimatedCost: recommendedQty * s.product.costPrice,
      };
    });
}

function seasonal(category: string, month: number) {
  const summer = month >= 5 && month <= 8;
  if (category === "Beverages") return summer ? 1.18 : 0.94;
  if (category === "Dairy") return summer ? 1.08 : 1;
  if (category === "Bakery") return summer ? 0.97 : 1.05;
  if (category === "Grains") return 1.03;
  return 1;
}

/* ------------------------- chart-ready series ------------------------- */

export function getRevenueSeries(products: Product[], days = 30) {
  const priceById = new Map(products.map((p) => [p.id, p]));
  const buckets = new Map<string, { revenue: number; profit: number }>();
  for (let d = days - 1; d >= 0; d--) buckets.set(daysAgo(d), { revenue: 0, profit: 0 });
  for (const s of sales) {
    const bucket = buckets.get(s.date);
    const p = priceById.get(s.productId);
    if (!bucket || !p) continue;
    bucket.revenue += s.qty * p.sellPrice;
    bucket.profit += s.qty * (p.sellPrice - p.costPrice);
  }
  return [...buckets.entries()].map(([date, v]) => ({
    date,
    label: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    revenue: Math.round(v.revenue),
    profit: Math.round(v.profit),
  }));
}

export function getCategoryBreakdown(products: Product[]) {
  const stats = getProductStats(products);
  const map = new Map<string, number>();
  for (const s of stats) {
    map.set(s.product.category, (map.get(s.product.category) ?? 0) + s.revenue30);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);
}

export function getMonthlyFinance(products: Product[]) {
  const priceById = new Map(products.map((p) => [p.id, p]));
  const months = new Map<string, { revenue: number; cogs: number; expenses: number }>();
  const key = (iso: string) => iso.slice(0, 7);
  for (let d = 119; d >= 0; d--) months.set(key(daysAgo(d)), { revenue: 0, cogs: 0, expenses: 0 });
  for (const s of sales) {
    const m = months.get(key(s.date));
    const p = priceById.get(s.productId);
    if (!m || !p) continue;
    m.revenue += s.qty * p.sellPrice;
    m.cogs += s.qty * p.costPrice;
  }
  for (const e of expenses) {
    const m = months.get(key(e.date));
    if (m) m.expenses += e.amount;
  }
  return [...months.entries()].map(([month, v]) => ({
    month: new Date(`${month}-01`).toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
    revenue: Math.round(v.revenue),
    cogs: Math.round(v.cogs),
    expenses: Math.round(v.expenses),
    profit: Math.round(v.revenue - v.cogs - v.expenses),
  }));
}

export function getCommodityTrends() {
  return commodities.map((c) => {
    const first = c.history[0]?.price ?? 0;
    const last = c.history[c.history.length - 1]?.price ?? 0;
    const prev = c.history[c.history.length - 8]?.price ?? first;
    return {
      ...c,
      current: last,
      change90: first ? (last - first) / first : 0,
      change7: prev ? (last - prev) / prev : 0,
    };
  });
}

/* --------------------- context for the AI copilot --------------------- */

export function buildBusinessContext(products: Product[]) {
  const k = getKpis(products);
  const health = getHealthScore(products);
  const stats = getProductStats(products);
  const restock = getRestockPlan(products);
  const trends = getCommodityTrends();

  return {
    asOf: TODAY.toISOString().slice(0, 10),
    currency: "USD",
    kpis: {
      revenueLast30Days: Math.round(k.revenue30),
      revenuePrevious30Days: Math.round(k.revenuePrev30),
      grossProfitLast30Days: Math.round(k.profit30),
      operatingExpensesLast30Days: Math.round(k.expenses30),
      netProfitLast30Days: Math.round(k.netProfit30),
      inventoryCostValue: Math.round(k.inventoryValue),
      inventoryRetailValue: Math.round(k.inventoryRetailValue),
      annualisedStockTurnover: Number(k.turnover.toFixed(2)),
      outstandingCustomerCredit: Math.round(k.outstandingCredit),
      lowStockCount: k.lowStock.length,
      outOfStockCount: k.outOfStock.length,
    },
    healthScore: { score: health.score, grade: health.grade, factors: health.factors },
    products: stats.map((s) => ({
      name: s.product.name,
      category: s.product.category,
      stock: s.product.stock,
      unit: s.product.unit,
      reorderPoint: s.product.reorderPoint,
      costPrice: s.product.costPrice,
      sellPrice: s.product.sellPrice,
      marginPct: Math.round(s.margin * 100),
      unitsSoldLast30Days: s.unitsSold30,
      grossProfitLast30Days: Math.round(s.profit30),
      dailyVelocity: Number(s.velocity.toFixed(2)),
      daysOfStockLeft: Number(s.daysOfStock.toFixed(1)),
      daysToExpiry: s.daysToExpiry,
      status: s.status,
    })),
    restockPlan: restock.map((r) => ({
      product: r.product.name,
      recommendedQty: r.recommendedQty,
      reorderBy: r.reorderBy,
      expectedDemandNext30Days: r.expectedDemand30,
      urgency: r.urgency,
      estimatedCost: Math.round(r.estimatedCost),
      seasonalNote: r.seasonalNote,
    })),
    commodityPrices: trends.map((t) => ({
      name: t.name,
      unit: t.unit,
      currentPrice: t.current,
      changeLast7DaysPct: Number((t.change7 * 100).toFixed(1)),
      changeLast90DaysPct: Number((t.change90 * 100).toFixed(1)),
    })),
    customers: customers.map((c) => ({
      name: c.name,
      outstandingCredit: c.outstanding,
      creditLimit: c.creditLimit,
      daysSinceLastPayment: Math.abs(daysBetween(c.lastPayment)),
      lifetimeSpend: c.totalSpent,
    })),
  };
}
