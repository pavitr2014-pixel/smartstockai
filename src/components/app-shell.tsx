import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Home,
  BotMessageSquare,
  Boxes,
  LayoutDashboard,
  LineChart,
  Menu,
  Moon,
  PackageSearch,
  RefreshCcw,
  Sun,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useCurrency, useStore, useTheme } from "@/lib/store";
import { getKpis } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/", label: "Home", icon: Home },
  { to: "/copilot", label: "AI Copilot", icon: BotMessageSquare },
  { to: "/inventory", label: "Inventory", icon: Boxes },
  { to: "/restocking", label: "Smart Restocking", icon: PackageSearch },
  { to: "/commodities", label: "Commodity Prices", icon: LineChart },
  { to: "/suppliers", label: "Suppliers", icon: Truck },
  { to: "/finance", label: "Finance", icon: Wallet },
  { to: "/customers", label: "Customers & Credit", icon: Users },
  { to: "/notifications", label: "Notifications", icon: Bell },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { products, resetDemo, dismissedAlerts } = useStore();
  const { currency, setCurrency } = useCurrency();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const kpis = getKpis(products);
  const alertCount =
    kpis.lowStock.length + kpis.outOfStock.length + kpis.expiringSoon.length - dismissedAlerts.length;

  if (pathname === "/") return <>{children}</>;

  return (
    <div className="flex min-h-screen w-full">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="brand-gradient grid size-10 shrink-0 place-items-center rounded-xl shadow-[var(--shadow-soft)]">
            <BotMessageSquare className="size-5 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold text-sidebar-foreground">
              StockPilot AI
            </p>
            <p className="truncate text-xs text-muted-foreground">Business Copilot</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="ml-auto rounded-md p-1 text-muted-foreground lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {nav.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[var(--shadow-soft)]"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                <item.icon className={cn("size-4 shrink-0", active && "text-primary")} />
                <span className="truncate">{item.label}</span>
                {item.to === "/notifications" && alertCount > 0 && (
                  <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground">
                    {alertCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <div className="glass-card flex items-center gap-3 p-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 font-display text-sm font-bold text-primary">
              RS
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Riverton Store</p>
              <p className="truncate text-xs text-muted-foreground">Demo workspace</p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={resetDemo} title="Reset demo data">
              <RefreshCcw className="size-4" />
            </Button>
          </div>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border/60 bg-background/70 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="rounded-lg border border-border p-2 text-muted-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold sm:text-base">
                {nav.find((n) => (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to)))?.label ??
                  "StockPilot AI"}
              </p>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                Live snapshot · 1 Aug 2026
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/notifications" className="relative rounded-lg border border-border p-2">
              <Bell className="size-4 text-muted-foreground" />
              {alertCount > 0 && (
                <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                  {alertCount}
                </span>
              )}
            </Link>
            <div className="hidden items-center rounded-lg border border-border p-0.5 sm:flex">
              {(["INR", "USD"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-semibold transition-colors",
                    currency === c
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c === "INR" ? "₹ INR" : "$ USD"}
                </button>
              ))}
            </div>
            <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <Button asChild className="hidden sm:inline-flex">
              <Link to="/copilot">
                <BotMessageSquare className="size-4" />
                Ask Copilot
              </Link>
            </Button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
