import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CircleSlash,
  DollarSign,
  Lightbulb,
  Sparkle,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "@/components/kpi-card";
import { Button } from "@/components/ui/button";
import {
  getCategoryBreakdown,
  getHealthScore,
  getInsights,
  getKpis,
  getRevenueSeries,
} from "@/lib/analytics";
import { formatCurrency, formatNumber } from "@/lib/demo-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — StockPilot AI Business Copilot" },
      {
        name: "description",
        content:
          "Revenue, profit, inventory value, stock alerts, business health score and live AI insights for your shop.",
      },
      { property: "og:title", content: "StockPilot AI Dashboard" },
      {
        property: "og:description",
        content: "Your shop's revenue, profit, stock health and AI insights in one view.",
      },
    ],
  }),
  component: Dashboard,
});

const severityStyles = {
  critical: "border-destructive/30 bg-destructive/8 text-destructive",
  warning: "border-warning/40 bg-warning/10 text-warning",
  opportunity: "border-accent/30 bg-accent/8 text-accent",
  positive: "border-success/30 bg-success/8 text-success",
};

function Dashboard() {
  const { products } = useStore();
  const kpis = getKpis(products);
  const health = getHealthScore(products);
  const insights = getInsights(products);
  const series = getRevenueSeries(products, 30);
  const categories = getCategoryBreakdown(products);

  const revenueDelta =
    kpis.revenuePrev30 > 0 ? ((kpis.revenue30 - kpis.revenuePrev30) / kpis.revenuePrev30) * 100 : 0;
  const profitDelta =
    kpis.profitPrev30 > 0 ? ((kpis.profit30 - kpis.profitPrev30) / kpis.profitPrev30) * 100 : 0;

  const pieColors = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
    "var(--muted-foreground)",
    "var(--primary)",
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <section className="glass-card animate-rise grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/12 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkle className="size-3" /> AI copilot is watching your shop
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
            Good morning — here's what needs your attention today
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {kpis.outOfStock.length} products are out of stock, {kpis.lowStock.length} are running low
            and {kpis.expiringSoon.length} expire within two weeks. Your gross profit is{" "}
            {formatCurrency(kpis.profit30)} over the last 30 days.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/copilot">
                Ask the copilot <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/restocking">Review restock plan</Link>
            </Button>
          </div>
        </div>
        <HealthGauge score={health.score} grade={health.grade} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Revenue (30d)"
          value={formatCurrency(kpis.revenue30)}
          icon={DollarSign}
          delta={revenueDelta}
          hint="vs previous 30 days"
        />
        <KpiCard
          label="Gross profit (30d)"
          value={formatCurrency(kpis.profit30)}
          icon={TrendingUp}
          delta={profitDelta}
          tone="accent"
          hint={`${((kpis.profit30 / Math.max(kpis.revenue30, 1)) * 100).toFixed(1)}% margin`}
        />
        <KpiCard
          label="Inventory value"
          value={formatCurrency(kpis.inventoryValue)}
          icon={Boxes}
          hint={`${formatCurrency(kpis.inventoryRetailValue)} at retail`}
        />
        <KpiCard
          label="Net profit (30d)"
          value={formatCurrency(kpis.netProfit30)}
          icon={Wallet}
          tone={kpis.netProfit30 >= 0 ? "primary" : "destructive"}
          hint={`after ${formatCurrency(kpis.expenses30)} expenses`}
        />
        <KpiCard
          label="Low stock items"
          value={String(kpis.lowStock.length)}
          icon={AlertTriangle}
          tone="warning"
          hint="below reorder point"
        />
        <KpiCard
          label="Out of stock"
          value={String(kpis.outOfStock.length)}
          icon={CircleSlash}
          tone="destructive"
          hint="losing sales right now"
        />
        <KpiCard
          label="Stock turnover"
          value={`${kpis.turnover.toFixed(1)}x`}
          icon={Activity}
          tone="accent"
          hint="annualised"
        />
        <KpiCard
          label="Unpaid customer credit"
          value={formatCurrency(kpis.outstandingCredit)}
          icon={Wallet}
          tone="warning"
          hint="across 6 accounts"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="glass-card animate-rise p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold">Revenue & profit</h2>
              <p className="text-xs text-muted-foreground">Daily performance, last 30 days</p>
            </div>
            <div className="flex gap-4 text-xs">
              <Legend color="var(--chart-1)" label="Revenue" />
              <Legend color="var(--chart-2)" label="Gross profit" />
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -18, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip prefix="$" />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#revFill)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  fill="url(#profitFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card animate-rise p-5">
          <h2 className="font-display text-lg font-semibold">Revenue by category</h2>
          <p className="text-xs text-muted-foreground">Last 30 days</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="none"
                >
                  {categories.map((entry, i) => (
                    <Cell key={entry.name} fill={pieColors[i % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip prefix="$" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1.5">
            {categories.slice(0, 5).map((c, i) => (
              <li key={c.name} className="flex items-center gap-2 text-xs">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: pieColors[i % pieColors.length] }}
                />
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{c.name}</span>
                <span className="font-semibold">{formatCurrency(c.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="glass-card animate-rise p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="size-4 text-success" />
            <h2 className="font-display text-lg font-semibold">Top selling products</h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={kpis.topSellers.map((s) => ({
                  name: s.product.name.split(" ").slice(0, 2).join(" "),
                  revenue: Math.round(s.revenue30),
                }))}
                layout="vertical"
                margin={{ left: 20, right: 12 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip prefix="$" />} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="revenue" fill="var(--chart-1)" radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card animate-rise p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingDown className="size-4 text-warning" />
            <h2 className="font-display text-lg font-semibold">Slow moving products</h2>
          </div>
          <ul className="space-y-2">
            {kpis.slowMovers.map((s) => (
              <li
                key={s.product.id}
                className="flex items-center gap-3 rounded-xl border border-border/60 bg-card/60 p-3"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-base">
                  {s.product.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{s.product.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.velocity.toFixed(1)} {s.product.unit}s/day ·{" "}
                    {formatNumber(Math.min(s.daysOfStock, 999))} days of stock
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-warning/15 px-2 py-1 text-[11px] font-semibold text-warning">
                  {formatCurrency(s.product.stock * s.product.costPrice)} tied up
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="glass-card animate-rise p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="size-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">Recent AI insights</h2>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/copilot">
              Open copilot <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {insights.slice(0, 6).map((i) => (
            <article
              key={i.id}
              className={cn("rounded-xl border p-4 transition-colors", severityStyles[i.severity])}
            >
              <p className="font-semibold text-foreground">{i.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{i.body}</p>
              {i.impact && (
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide">{i.impact}</p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

interface TooltipPayload {
  name?: string;
  value?: number | string;
  color?: string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  prefix = "",
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
  prefix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover/95 px-3 py-2 text-xs shadow-[var(--shadow-soft)] backdrop-blur">
      {label && <p className="mb-1 font-semibold text-popover-foreground">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 text-muted-foreground">
          <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="capitalize">{p.name}</span>
          <span className="ml-auto font-semibold text-popover-foreground">
            {prefix}
            {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
          </span>
        </p>
      ))}
    </div>
  );
}

export function HealthGauge({ score, grade }: { score: number; grade: string }) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  return (
    <Link
      to="/notifications"
      className="relative mx-auto grid size-44 shrink-0 place-items-center rounded-full"
      aria-label="Business health score"
    >
      <svg viewBox="0 0 128 128" className="size-44 -rotate-90">
        <circle cx="64" cy="64" r="54" fill="none" stroke="var(--muted)" strokeWidth="10" />
        <circle
          cx="64"
          cy="64"
          r="54"
          fill="none"
          stroke="url(#healthGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)" }}
        />
        <defs>
          <linearGradient id="healthGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" />
            <stop offset="100%" stopColor="var(--chart-2)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute grid place-items-center text-center">
        <span className="font-display text-4xl font-bold">{score}</span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Health · {grade}
        </span>
      </div>
    </Link>
  );
}
