import { createFileRoute } from "@tanstack/react-router";
import {
  Barcode,
  CalendarClock,
  History,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getProductStats } from "@/lib/analytics";
import { formatCurrency, type Category, type Product } from "@/lib/demo-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — StockPilot AI" },
      {
        name: "description",
        content:
          "Manage products, categories, barcodes, expiry dates and stock levels with low-stock alerts and full movement history.",
      },
      { property: "og:title", content: "Inventory — StockPilot AI" },
      {
        property: "og:description",
        content: "Products, categories, barcodes, expiry tracking and stock movement history.",
      },
    ],
  }),
  component: InventoryPage,
});

const CATEGORIES: Category[] = [
  "Grains",
  "Dairy",
  "Beverages",
  "Snacks",
  "Household",
  "Personal Care",
  "Bakery",
];

const statusStyles = {
  out: "bg-destructive/12 text-destructive",
  low: "bg-warning/15 text-warning",
  healthy: "bg-success/15 text-success",
  overstocked: "bg-accent/12 text-accent",
};

const emptyDraft = {
  name: "",
  category: "Grains" as Category,
  emoji: "📦",
  unit: "unit",
  stock: 0,
  reorderPoint: 10,
  costPrice: 1,
  sellPrice: 2,
  supplierId: "sup-1",
  expiryDate: "",
};

function InventoryPage() {
  const { products, movements, addProduct, updateProduct, deleteProduct } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ ...emptyDraft });
  const [timelineFor, setTimelineFor] = useState<Product | null>(null);

  const stats = useMemo(() => getProductStats(products), [products]);

  const rows = stats.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.product.name.toLowerCase().includes(q) ||
      s.product.sku.toLowerCase().includes(q) ||
      s.product.barcode.includes(q);
    const matchesCategory = category === "all" || s.product.category === category;
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesQuery && matchesCategory && matchesStatus;
  });

  const openEdit = (p: Product) => {
    setEditing(p);
    setDraft({
      name: p.name,
      category: p.category,
      emoji: p.emoji,
      unit: p.unit,
      stock: p.stock,
      reorderPoint: p.reorderPoint,
      costPrice: p.costPrice,
      sellPrice: p.sellPrice,
      supplierId: p.supplierId,
      expiryDate: p.expiryDate ?? "",
    });
  };

  const save = () => {
    if (!draft.name.trim()) {
      toast.error("Give the product a name.");
      return;
    }
    const payload = draft.expiryDate
      ? { ...draft, expiryDate: draft.expiryDate }
      : (() => {
          const { expiryDate: _omit, ...rest } = draft;
          return rest;
        })();

    if (editing) {
      updateProduct(editing.id, payload);
      toast.success(`${draft.name} updated`);
      setEditing(null);
    } else {
      addProduct(payload);
      toast.success(`${draft.name} added to inventory`);
      setCreating(false);
    }
    setDraft({ ...emptyDraft });
  };

  const timeline = timelineFor
    ? movements.filter((m) => m.productId === timelineFor.id).slice(0, 25)
    : [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold">Inventory</h1>
          <p className="truncate text-sm text-muted-foreground">
            {products.length} products · {rows.length} shown
          </p>
        </div>
        <Button
          onClick={() => {
            setDraft({ ...emptyDraft });
            setCreating(true);
          }}
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add product</span>
        </Button>
      </header>

      <div className="glass-card grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="relative min-w-0">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, SKU or barcode"
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="out">Out of stock</SelectItem>
            <SelectItem value="low">Low stock</SelectItem>
            <SelectItem value="healthy">Healthy</SelectItem>
            <SelectItem value="overstocked">Overstocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Cost / Sell</th>
                <th className="px-4 py-3 font-semibold">Margin</th>
                <th className="px-4 py-3 font-semibold">Sold 30d</th>
                <th className="px-4 py-3 font-semibold">Expiry</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr
                  key={s.product.id}
                  className="border-b border-border/40 transition-colors last:border-0 hover:bg-muted/40"
                >
                  <td className="px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-lg">
                        {s.product.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{s.product.name}</p>
                        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <Barcode className="size-3" />
                          {s.product.sku} · {s.product.barcode} · {s.product.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {s.product.stock} {s.product.unit}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      reorder at {s.product.reorderPoint}
                    </p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatCurrency(s.product.costPrice)} / {formatCurrency(s.product.sellPrice)}
                  </td>
                  <td className="px-4 py-3 font-semibold">{(s.margin * 100).toFixed(0)}%</td>
                  <td className="px-4 py-3">{s.unitsSold30}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs">
                    {s.product.expiryDate ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          (s.daysToExpiry ?? 99) <= 14 ? "text-destructive" : "text-muted-foreground",
                        )}
                      >
                        <CalendarClock className="size-3" />
                        {s.product.expiryDate} ({s.daysToExpiry}d)
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-[11px] font-semibold capitalize",
                        statusStyles[s.status],
                      )}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setTimelineFor(s.product)}
                        aria-label="Stock history"
                      >
                        <History className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(s.product)}
                        aria-label="Edit product"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          deleteProduct(s.product.id);
                          toast.success(`${s.product.name} deleted`);
                        }}
                        aria-label="Delete product"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    No products match those filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>
              SKU and barcode are generated automatically for new products.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" className="sm:col-span-2">
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <Select
                value={draft.category}
                onValueChange={(v) => setDraft({ ...draft, category: v as Category })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Image / emoji">
              <Input
                value={draft.emoji}
                onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
              />
            </Field>
            <Field label="Unit">
              <Input
                value={draft.unit}
                onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
              />
            </Field>
            <Field label="Stock">
              <Input
                type="number"
                value={draft.stock}
                onChange={(e) => setDraft({ ...draft, stock: Number(e.target.value) })}
              />
            </Field>
            <Field label="Reorder point">
              <Input
                type="number"
                value={draft.reorderPoint}
                onChange={(e) => setDraft({ ...draft, reorderPoint: Number(e.target.value) })}
              />
            </Field>
            <Field label="Cost price">
              <Input
                type="number"
                step="0.01"
                value={draft.costPrice}
                onChange={(e) => setDraft({ ...draft, costPrice: Number(e.target.value) })}
              />
            </Field>
            <Field label="Sell price">
              <Input
                type="number"
                step="0.01"
                value={draft.sellPrice}
                onChange={(e) => setDraft({ ...draft, sellPrice: Number(e.target.value) })}
              />
            </Field>
            <Field label="Expiry date (optional)">
              <Input
                type="date"
                value={draft.expiryDate}
                onChange={(e) => setDraft({ ...draft, expiryDate: e.target.value })}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={save}>{editing ? "Save changes" : "Add product"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={timelineFor !== null} onOpenChange={(open) => !open && setTimelineFor(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{timelineFor?.name} · stock timeline</DialogTitle>
            <DialogDescription>Most recent movements first.</DialogDescription>
          </DialogHeader>
          <ol className="relative space-y-4 border-l border-border pl-5">
            {timeline.map((m) => (
              <li key={m.id} className="relative">
                <span
                  className={cn(
                    "absolute -left-[26px] top-1.5 size-2.5 rounded-full",
                    m.type === "sale"
                      ? "bg-chart-1"
                      : m.type === "purchase"
                        ? "bg-success"
                        : m.type === "waste"
                          ? "bg-destructive"
                          : "bg-warning",
                  )}
                />
                <p className="text-sm font-semibold capitalize">
                  {m.type} · {m.qty} units
                </p>
                <p className="text-xs text-muted-foreground">
                  {m.date} — {m.note}
                </p>
              </li>
            ))}
            {timeline.length === 0 && (
              <li className="text-sm text-muted-foreground">No movements recorded yet.</li>
            )}
          </ol>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
