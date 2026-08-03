import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, PackageSearch, ShoppingCart, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getRestockPlan } from "@/lib/analytics";
import { formatCurrency, TODAY } from "@/lib/demo-data";
import { useStore, suppliers } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/restocking")({
  head: () => ({
    meta: [
      { title: "Smart Restocking — StockPilot AI" },
      {
        name: "description",
        content:
          "AI restock recommendations: what to buy, how much, the best reorder date and expected seasonal demand.",
      },
      { property: "og:title", content: "Smart Restocking — StockPilot AI" },
      {
        property: "og:description",
        content: "What to buy, how much and when — predicted from your own sales velocity.",
      },
    ],
  }),
  component: RestockingPage,
});

const urgencyStyles = {
  now: "border-destructive/30 bg-destructive/8 text-destructive",
  "this-week": "border-warning/40 bg-warning/10 text-warning",
  monitor: "border-border bg-muted/40 text-muted-foreground",
};

function RestockingPage() {
  const { products, addOrder } = useStore();
  const plan = getRestockPlan(products);
  const totalCost = plan.reduce((a, r) => a + r.estimatedCost, 0);
  const urgentCount = plan.filter((r) => r.urgency === "now").length;

  const createOrders = () => {
    const bySupplier = new Map<string, typeof plan>();
    for (const r of plan) {
      if (r.recommendedQty <= 0) continue;
      const list = bySupplier.get(r.product.supplierId) ?? [];
      list.push(r);
      bySupplier.set(r.product.supplierId, list);
    }
    let n = 0;
    for (const [supplierId, lines] of bySupplier) {
      n += 1;
      addOrder({
        id: `PO-${3000 + Math.floor(Math.random() * 900) + n}`,
        supplierId,
        date: TODAY.toISOString().slice(0, 10),
        status: "draft",
        lines: lines.map((l) => ({
          productId: l.product.id,
          qty: l.recommendedQty,
          unitCost: l.product.costPrice,
        })),
      });
    }
    toast.success(`${n} draft purchase orders created in Suppliers`);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header className="glass-card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold">Smart Restocking</h1>
          <p className="text-sm text-muted-foreground">
            {plan.length} products need attention · {urgentCount} urgent ·{" "}
            {formatCurrency(totalCost)} estimated spend
          </p>
        </div>
        <Button onClick={createOrders} disabled={plan.length === 0}>
          <ShoppingCart className="size-4" />
          <span className="hidden sm:inline">Generate purchase orders</span>
        </Button>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plan.map((r) => (
          <article key={r.product.id} className="glass-card lift animate-rise space-y-3 p-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-xl">
                {r.product.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{r.product.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {r.product.stock} {r.product.unit} left ·{" "}
                  {r.velocity.toFixed(1)}/day
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2 py-1 text-[11px] font-semibold capitalize",
                  urgencyStyles[r.urgency],
                )}
              >
                {r.urgency === "now" ? "Order now" : r.urgency.replace("-", " ")}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Stat
                icon={PackageSearch}
                label="Order quantity"
                value={`${r.recommendedQty} ${r.product.unit}`}
              />
              <Stat icon={CalendarClock} label="Reorder by" value={r.reorderBy} />
              <Stat
                icon={TrendingUp}
                label="Expected 30d demand"
                value={`${r.expectedDemand30} ${r.product.unit}`}
              />
              <Stat
                icon={ShoppingCart}
                label="Estimated cost"
                value={formatCurrency(r.estimatedCost)}
              />
            </dl>

            <p className="rounded-lg bg-primary/8 px-3 py-2 text-xs text-primary">
              {r.seasonalNote} · {Math.max(0, Math.round(r.daysOfStock))} days of cover left
            </p>
            <p className="text-xs text-muted-foreground">
              Supplier: {suppliers.find((s) => s.id === r.product.supplierId)?.name ?? "—"}
            </p>
          </article>
        ))}
        {plan.length === 0 && (
          <p className="glass-card p-8 text-center text-muted-foreground md:col-span-2 xl:col-span-3">
            Nothing needs restocking in the next 30 days. Well managed.
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof PackageSearch;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3" />
        <span className="truncate">{label}</span>
      </dt>
      <dd className="truncate font-semibold">{value}</dd>
    </div>
  );
}
