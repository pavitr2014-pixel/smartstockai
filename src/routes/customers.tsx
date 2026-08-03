import { createFileRoute } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/demo-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customers")({
  head: () => ({
    meta: [
      { title: "Customers & Credit — StockPilot AI" },
      {
        name: "description",
        content: "Customer profiles, credit limits, outstanding balances and payment reminders.",
      },
      { property: "og:title", content: "Customers & Credit — StockPilot AI" },
      { property: "og:description", content: "Track who owes you and chase payments on time." },
    ],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const { customers, recordPayment } = useStore();
  const total = customers.reduce((a, c) => a + c.outstanding, 0);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-bold">Customers & credit</h1>
        <p className="text-sm text-muted-foreground">
          {formatCurrency(total)} outstanding across {customers.length} accounts
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {customers.map((c) => {
          const usage = c.creditLimit > 0 ? c.outstanding / c.creditLimit : 0;
          return (
            <article key={c.id} className="glass-card lift animate-rise p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/12 font-display font-bold text-primary">
                  {c.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <Phone className="size-3" />
                    {c.phone}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Outstanding</dt>
                  <dd className="font-display text-lg font-bold">
                    {formatCurrency(c.outstanding)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Credit limit</dt>
                  <dd className="font-semibold">{formatCurrency(c.creditLimit)}</dd>
                </div>
              </dl>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full",
                    usage > 0.8 ? "bg-destructive" : usage > 0.5 ? "bg-warning" : "bg-success",
                  )}
                  style={{ width: `${Math.min(100, usage * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Last payment {c.lastPayment} · lifetime {formatCurrency(c.totalSpent)}
              </p>

              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  disabled={c.outstanding === 0}
                  onClick={() => toast.success(`Payment reminder sent to ${c.name}`)}
                >
                  Send reminder
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={c.outstanding === 0}
                  onClick={() => {
                    recordPayment(c.id, c.outstanding);
                    toast.success(`${formatCurrency(c.outstanding)} recorded from ${c.name}`);
                  }}
                >
                  Mark paid
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
