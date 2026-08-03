import { createFileRoute } from "@tanstack/react-router";
import { Phone, Star, Truck } from "lucide-react";
import { formatCurrency } from "@/lib/demo-data";
import { useStore, suppliers } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/suppliers")({
  head: () => ({
    meta: [
      { title: "Suppliers — StockPilot AI" },
      {
        name: "description",
        content: "Supplier directory, lead times, purchase orders and reorder history for your shop.",
      },
      { property: "og:title", content: "Suppliers — StockPilot AI" },
      { property: "og:description", content: "Directory, purchase orders and order history." },
    ],
  }),
  component: SuppliersPage,
});

const statusStyles = {
  draft: "bg-warning/15 text-warning",
  sent: "bg-accent/12 text-accent",
  received: "bg-success/15 text-success",
};

function SuppliersPage() {
  const { orders, products } = useStore();
  const nameOf = (id: string) => products.find((p) => p.id === id)?.name ?? id;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-bold">Supplier center</h1>
        <p className="text-sm text-muted-foreground">
          {suppliers.length} suppliers · {orders.length} purchase orders
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {suppliers.map((s) => (
          <article key={s.id} className="glass-card lift animate-rise p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
                <Truck className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{s.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {s.contact} · {s.city}
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-warning">
                <Star className="size-3 fill-current" />
                {s.rating.toFixed(1)}
              </span>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="size-3" />
              {s.phone} · {s.leadTimeDays} day lead time
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {s.categories.map((c) => (
                <span key={c} className="rounded-full bg-muted px-2 py-0.5 text-[11px]">
                  {c}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <section className="glass-card overflow-hidden">
        <h2 className="border-b border-border/60 px-5 py-4 font-display text-lg font-semibold">
          Purchase orders
        </h2>
        <div className="divide-y divide-border/40">
          {orders.map((o) => {
            const total = o.lines.reduce((a, l) => a + l.qty * l.unitCost, 0);
            return (
              <div key={o.id} className="grid gap-2 p-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {o.id}
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] capitalize",
                        statusStyles[o.status],
                      )}
                    >
                      {o.status}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {suppliers.find((s) => s.id === o.supplierId)?.name} · {o.date}
                  </p>
                  <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                    {o.lines.map((l, i) => (
                      <li key={i}>
                        {l.qty} × {nameOf(l.productId)} @ {formatCurrency(l.unitCost)}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="font-display text-lg font-bold sm:text-right">
                  {formatCurrency(total)}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
