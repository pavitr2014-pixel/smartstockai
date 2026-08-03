import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Bell, CalendarClock, CircleSlash, TrendingUp, X } from "lucide-react";
import { HealthGauge } from "@/routes/dashboard";
import { Button } from "@/components/ui/button";
import { getHealthScore, getKpis } from "@/lib/analytics";
import { formatCurrency } from "@/lib/demo-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications & Health Score — StockPilot AI" },
      {
        name: "description",
        content:
          "Smart alerts for low stock, expiring products, high demand and unpaid credit, plus your AI business health score breakdown.",
      },
      { property: "og:title", content: "Notifications — StockPilot AI" },
      { property: "og:description", content: "Every alert that needs your attention today." },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { products, customers, orders, dismissedAlerts, dismissAlert } = useStore();
  const kpis = getKpis(products);
  const health = getHealthScore(products);

  const alerts = [
    ...kpis.outOfStock.map((s) => ({
      id: `out-${s.product.id}`,
      icon: CircleSlash,
      tone: "critical" as const,
      title: `${s.product.name} is out of stock`,
      body: `Losing about ${formatCurrency(s.velocity * (s.product.sellPrice - s.product.costPrice) * 7)} profit per week.`,
    })),
    ...kpis.lowStock.slice(0, 6).map((s) => ({
      id: `low-${s.product.id}`,
      icon: AlertTriangle,
      tone: "warning" as const,
      title: `${s.product.name} is running low`,
      body: `${s.product.stock} ${s.product.unit} left · about ${Math.max(1, Math.floor(s.daysOfStock))} days of cover.`,
    })),
    ...kpis.expiringSoon.map((s) => ({
      id: `exp-${s.product.id}`,
      icon: CalendarClock,
      tone: "warning" as const,
      title: `${s.product.name} expires in ${s.daysToExpiry} days`,
      body: `Discount to clear ${s.product.stock} ${s.product.unit} before write-off.`,
    })),
    ...kpis.topSellers.slice(0, 2).map((s) => ({
      id: `hot-${s.product.id}`,
      icon: TrendingUp,
      tone: "positive" as const,
      title: `${s.product.name} is in high demand`,
      body: `${s.unitsSold30} sold in 30 days — keep stock above ${s.product.reorderPoint}.`,
    })),
    ...orders
      .filter((o) => o.status !== "received")
      .map((o) => ({
        id: `po-${o.id}`,
        icon: Bell,
        tone: "info" as const,
        title: `Purchase order ${o.id} is ${o.status}`,
        body: `${o.lines.length} line items awaiting delivery.`,
      })),
    ...customers
      .filter((c) => c.outstanding > 0)
      .map((c) => ({
        id: `credit-${c.id}`,
        icon: AlertTriangle,
        tone: c.outstanding / c.creditLimit > 0.8 ? ("critical" as const) : ("warning" as const),
        title: `${c.name} owes ${formatCurrency(c.outstanding)}`,
        body: `Last payment ${c.lastPayment}. Credit limit ${formatCurrency(c.creditLimit)}.`,
      })),
  ].filter((a) => !dismissedAlerts.includes(a.id));

  const tones = {
    critical: "border-destructive/30 bg-destructive/8 text-destructive",
    warning: "border-warning/40 bg-warning/10 text-warning",
    positive: "border-success/30 bg-success/8 text-success",
    info: "border-border bg-muted/40 text-muted-foreground",
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-bold">Notifications & health score</h1>
        <p className="text-sm text-muted-foreground">{alerts.length} alerts need your attention</p>
      </header>

      <section className="glass-card grid gap-6 p-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
        <div className="relative grid place-items-center">
          <HealthGauge score={health.score} grade={health.grade} />
        </div>
        <div className="min-w-0 space-y-3">
          {health.factors.map((f) => (
            <div key={f.label}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium">{f.label}</span>
                <span className="shrink-0 font-semibold">{Math.round(f.score)}</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, f.score)}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{f.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        {alerts.map((a) => (
          <article
            key={a.id}
            className={cn("glass-card flex items-start gap-3 border p-4", tones[a.tone])}
          >
            <a.icon className="mt-0.5 size-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">{a.title}</p>
              <p className="text-sm text-muted-foreground">{a.body}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => dismissAlert(a.id)}
              aria-label="Dismiss"
            >
              <X className="size-4" />
            </Button>
          </article>
        ))}
        {alerts.length === 0 && (
          <p className="glass-card p-10 text-center text-muted-foreground">
            All clear — no open alerts.
          </p>
        )}
      </section>
    </div>
  );
}
