import { createFileRoute } from "@tanstack/react-router";
import { Download, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ChartTooltip } from "@/routes/dashboard";
import { getKpis, getMonthlyFinance } from "@/lib/analytics";
import { expenses, formatCurrency } from "@/lib/demo-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/finance")({
  head: () => ({
    meta: [
      { title: "Finance — StockPilot AI" },
      {
        name: "description",
        content: "Revenue, cost of goods, expenses and monthly profit performance with exportable reports.",
      },
      { property: "og:title", content: "Finance — StockPilot AI" },
      { property: "og:description", content: "Monthly revenue, expenses and profit performance." },
    ],
  }),
  component: FinancePage,
});

function FinancePage() {
  const { products } = useStore();
  const kpis = getKpis(products);
  const monthly = getMonthlyFinance(products);

  const exportCsv = () => {
    const rows = [
      ["Month", "Revenue", "COGS", "Expenses", "Profit"],
      ...monthly.map((m) => [m.month, m.revenue, m.cogs, m.expenses, m.profit]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "stockpilot-finance.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold">Finance</h1>
          <p className="truncate text-sm text-muted-foreground">Last 6 months of performance</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download className="size-4" />
            <span className="hidden sm:inline">Excel (CSV)</span>
          </Button>
          <Button onClick={() => window.print()}>
            <Download className="size-4" />
            <span className="hidden sm:inline">PDF</span>
          </Button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Revenue (30d)", kpis.revenue30],
          ["Gross profit (30d)", kpis.profit30],
          ["Expenses (30d)", kpis.expenses30],
          ["Net profit (30d)", kpis.netProfit30],
        ].map(([label, value]) => (
          <div key={label as string} className="glass-card p-5">
            <p className="text-sm text-muted-foreground">{label as string}</p>
            <p className="mt-2 font-display text-2xl font-bold">
              {formatCurrency(value as number)}
            </p>
          </div>
        ))}
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg font-semibold">Monthly performance</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly} margin={{ left: -18, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip prefix="$" />} cursor={{ fill: "var(--muted)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="profit" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="glass-card overflow-hidden">
        <h2 className="border-b border-border/60 px-5 py-4 font-display text-lg font-semibold">
          Recent expenses
        </h2>
        <ul className="divide-y divide-border/40">
          {expenses.slice(0, 10).map((e) => (
            <li key={e.id} className="flex items-center gap-3 px-5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
                <Wallet className="size-4 text-muted-foreground" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{e.label}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {e.category} · {e.date}
                </p>
              </div>
              <p className="shrink-0 font-semibold">{formatCurrency(e.amount)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
