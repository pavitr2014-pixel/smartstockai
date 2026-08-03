import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  Boxes,
  BotMessageSquare,
  Check,
  LineChart,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import heroShop from "@/assets/hero-shop.jpg";
import prodChips from "@/assets/prod-chips.jpg";
import prodAtta from "@/assets/prod-atta.jpg";
import prodNamkeen from "@/assets/prod-namkeen.jpg";
import prodDairy from "@/assets/prod-dairy.jpg";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StockPilot AI — AI Business Copilot for Indian Shops" },
      {
        name: "description",
        content:
          "StockPilot AI helps kirana stores and small businesses track stock in ₹ INR, predict restocking, watch commodity prices and get AI answers about profit.",
      },
      { property: "og:title", content: "StockPilot AI — AI Business Copilot" },
      {
        property: "og:description",
        content: "Inventory, profit and AI-driven decisions for small Indian shops, priced in ₹.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const modules = [
  { icon: BotMessageSquare, title: "AI Business Copilot", body: "Ask “what should I order this week?” in plain language and get an answer built on your live shop data." },
  { icon: Boxes, title: "Inventory", body: "Products, categories, barcodes, expiry tracking and a full stock movement timeline." },
  { icon: PackageSearch, title: "Smart Restocking", body: "Demand forecasts tell you what to buy, how much and the best reorder date." },
  { icon: LineChart, title: "Commodity Prices", body: "Track wheat, rice, milk, sugar, flour and oil trends before you place an order." },
  { icon: Truck, title: "Supplier Center", body: "Supplier directory, one-click purchase orders and complete order history." },
  { icon: Wallet, title: "Finance in ₹", body: "Revenue, expenses, profit and monthly performance with exportable reports." },
  { icon: Users, title: "Customers & Credit", body: "Udhaar khata done right — credit limits, outstanding balances and payment reminders." },
  { icon: Bell, title: "Smart Alerts", body: "Low stock, expiring items, high demand spikes and unpaid customer credit." },
];

const shelf = [
  { src: prodChips, name: "Lay's Classic Salted", price: "₹20", tag: "Fast mover" },
  { src: prodNamkeen, name: "Haldiram's Aloo Bhujia", price: "₹145", tag: "High margin" },
  { src: prodAtta, name: "Aashirvaad Atta 10kg", price: "₹572", tag: "Restock in 2 days" },
  { src: prodDairy, name: "Amul Milk · Paneer · Ghee", price: "₹78", tag: "Expiry watch" },
];

const prompts = [
  "Which products should I restock this week?",
  "Which items give me the highest profit?",
  "What is expiring in the next 5 days?",
  "How can I increase profit by 15%?",
];

const steps = [
  { n: "01", title: "Add your shop stock", body: "Import or add products with cost, selling price and reorder level — all in rupees." },
  { n: "02", title: "StockPilot learns your sales", body: "Daily sales build demand patterns, turnover rates and margin history per product." },
  { n: "03", title: "AI tells you what to do next", body: "A health score plus clear actions: reorder this, discount that, cut this dead stock." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="brand-gradient grid size-9 place-items-center rounded-xl">
            <BotMessageSquare className="size-5 text-primary-foreground" />
          </div>
          <span className="font-display text-base font-bold">StockPilot AI</span>
          <nav className="ml-auto hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#products" className="hover:text-foreground">Products</a>
            <a href="#copilot" className="hover:text-foreground">Copilot</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
          </nav>
          <Button asChild className="ml-auto md:ml-4">
            <Link to="/dashboard">
              Open dashboard <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_20%_0%,var(--color-primary)/12%,transparent_70%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" /> Built for kirana & small shops · ₹ INR ready
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your shop's AI business copilot
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              StockPilot AI watches your stock, sales and margins every day — then tells you exactly
              what to reorder, what to discount and where your profit is leaking. No spreadsheets,
              no guesswork.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/dashboard">
                  See the live demo <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/copilot">
                  <BotMessageSquare className="size-4" /> Ask the copilot
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["Prices in ₹", "Expiry alerts", "Udhaar tracking", "GST-friendly reports"].map((f) => (
                <span key={f} className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" /> {f}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            <img
              src={heroShop}
              alt="Indian kirana shop counter stocked with snacks, atta and spices"
              width={1280}
              height={860}
              className="w-full rounded-3xl border border-border object-cover shadow-[var(--shadow-soft)]"
            />
            <div className="glass-card absolute -bottom-6 left-4 hidden w-64 p-4 sm:block">
              <p className="text-xs text-muted-foreground">Business Health Score</p>
              <p className="font-display text-3xl font-bold text-primary">78</p>
              <p className="mt-1 text-xs text-muted-foreground">
                “Restock Aashirvaad Atta within 2 days.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border/60 bg-card/60">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
          {[
            ["₹4.8L", "Monthly revenue tracked"],
            ["41", "Products under watch"],
            ["18%", "Average margin lift"],
            ["9", "Modules in one app"],
          ].map(([v, l]) => (
            <div key={l}>
              <p className="font-display text-2xl font-bold sm:text-3xl">{v}</p>
              <p className="mt-1 text-sm text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">Everything your shop runs on</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Nine connected modules — every number in one place, every insight written in plain language.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((m) => (
            <div key={m.title} className="glass-card p-5">
              <div className="grid size-10 place-items-center rounded-xl bg-primary/12 text-primary">
                <m.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{m.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="border-y border-border/60 bg-card/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Stocked with what you actually sell</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Lay's, Kurkure, Parle-G, Haldiram's, Aashirvaad Atta, Tata Salt, Amul dairy, Maggi and
            more — pre-loaded with Indian pricing in rupees.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shelf.map((p) => (
              <article key={p.name} className="overflow-hidden rounded-2xl border border-border bg-background">
                <img
                  src={p.src}
                  alt={p.name}
                  width={640}
                  height={640}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
                <div className="p-4">
                  <p className="text-sm font-semibold">{p.name}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-primary">{p.price}</span>
                    <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {p.tag}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Copilot */}
      <section id="copilot" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Just ask, like you'd ask a manager</h2>
          <p className="mt-3 text-muted-foreground">
            The copilot reads your live inventory, sales history, expenses and customer credit before
            it answers — so every suggestion comes with real numbers and a next step.
          </p>
          <Button asChild className="mt-6">
            <Link to="/copilot">
              Try the copilot <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="glass-card space-y-3 p-5">
          {prompts.map((q) => (
            <div key={q} className="rounded-xl border border-border bg-background px-4 py-3 text-sm">
              {q}
            </div>
          ))}
          <div className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-foreground">
            <span className="font-semibold text-primary">StockPilot:</span> Order 120 pouches of Amul
            Taaza and 30 bags of Aashirvaad Atta by 3 Aug — both run out in under 2 days at current
            demand.
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border/60 bg-card/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">How it works</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="glass-card p-6">
                <span className="font-display text-sm font-bold text-primary">{s.n}</span>
                <h3 className="mt-3 font-display text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="brand-gradient rounded-3xl px-6 py-12 text-center sm:px-12">
          <ShieldCheck className="mx-auto size-8 text-primary-foreground" />
          <h2 className="mt-4 font-display text-3xl font-bold text-primary-foreground sm:text-4xl">
            Run your shop on decisions, not guesses
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">
            Open the demo workspace — full inventory, AI insights and finance reports in rupees.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-7">
            <Link to="/dashboard">
              Open StockPilot AI <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 text-sm text-muted-foreground sm:px-6">
          <span className="font-display font-semibold text-foreground">StockPilot AI</span>
          <span>· AI business copilot for small shops</span>
          <span className="ml-auto">© 2026 · Prices shown in ₹ INR</span>
        </div>
      </footer>
    </div>
  );
}
