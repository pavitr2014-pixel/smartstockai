import { createFileRoute } from "@tanstack/react-router";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/routes/dashboard";
import { getCommodityTrends } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/commodities")({
  head: () => ({
    meta: [
      { title: "Commodity Prices — StockPilot AI" },
      {
        name: "description",
        content:
          "Track local wheat, rice, milk, sugar, flour and cooking oil prices with 90-day trends and buy timing hints.",
      },
      { property: "og:title", content: "Commodity Prices — StockPilot AI" },
      {
        property: "og:description",
        content: "90-day price trends for the staples your shop buys most.",
      },
    ],
  }),
  component: CommoditiesPage,
});

function CommoditiesPage() {
  const trends = getCommodityTrends();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-bold">Commodity price tracker</h1>
        <p className="text-sm text-muted-foreground">
          Local wholesale prices over the last 90 days. Buy ahead when prices are falling.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {trends.map((c) => {
          const rising = c.change90 >= 0;
          const data = c.history.filter((_, i) => i % 2 === 0);
          return (
            <article key={c.id} className="glass-card lift animate-rise p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-xl">
                  {c.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.unit}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-lg font-bold">${c.current.toFixed(2)}</p>
                  <p
                    className={cn(
                      "flex items-center justify-end gap-1 text-xs font-semibold",
                      rising ? "text-destructive" : "text-success",
                    )}
                  >
                    {rising ? (
                      <TrendingUp className="size-3" />
                    ) : (
                      <TrendingDown className="size-3" />
                    )}
                    {(c.change90 * 100).toFixed(1)}% / 90d
                  </p>
                </div>
              </div>

              <div className="mt-4 h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ left: -28, right: 4, top: 4 }}>
                    <defs>
                      <linearGradient id={`fill-${c.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={rising ? "var(--destructive)" : "var(--chart-2)"}
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="100%"
                          stopColor={rising ? "var(--destructive)" : "var(--chart-2)"}
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" hide />
                    <YAxis
                      domain={["dataMin - 0.3", "dataMax + 0.3"]}
                      tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                      width={44}
                    />
                    <Tooltip content={<ChartTooltip prefix="$" />} />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke={rising ? "var(--destructive)" : "var(--chart-2)"}
                      strokeWidth={2}
                      fill={`url(#fill-${c.id})`}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <p
                className={cn(
                  "mt-3 rounded-lg px-3 py-2 text-xs",
                  rising ? "bg-destructive/8 text-destructive" : "bg-success/10 text-success",
                )}
              >
                {rising
                  ? `Rising ${(c.change7 * 100).toFixed(1)}% this week — buy sooner and lock in current cost.`
                  : `Falling ${Math.abs(c.change7 * 100).toFixed(1)}% this week — hold off and buy smaller lots.`}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
