import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  customers as seedCustomers,
  movements as seedMovements,
  products as seedProducts,
  purchaseOrders as seedOrders,
  suppliers,
  type Customer,
  type Product,
  type PurchaseOrder,
  type StockMovement,
  getActiveCurrency,
  setActiveCurrency,
  type CurrencyCode,
} from "./demo-data";

/* ----------------------------- theme ----------------------------- */

type Theme = "light" | "dark";

interface ThemeCtx {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const stored = window.localStorage.getItem("stockpilot-theme") as Theme | null;
    const initial: Theme =
      stored ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(initial);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("stockpilot-theme", theme);
  }, [theme]);

  const value = useMemo(
    () => ({ theme, toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")) }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

/* ---------------------------- currency ---------------------------- */

interface CurrencyCtx {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
}

const CurrencyContext = createContext<CurrencyCtx | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(getActiveCurrency());

  const setCurrency = useCallback((c: CurrencyCode) => {
    setActiveCurrency(c);
    window.localStorage.setItem("stockpilot-currency", c);
    setCurrencyState(c);
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem("stockpilot-currency") as CurrencyCode | null;
    if (stored && stored !== currency) setCurrency(stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => ({ currency, setCurrency }), [currency, setCurrency]);

  return (
    <CurrencyContext.Provider value={value}>
      <div key={currency} className="contents">
        {children}
      </div>
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}

/* --------------------------- business store --------------------------- */

export type ProductDraft = Omit<Product, "id" | "createdAt" | "sku" | "barcode"> &
  Partial<Pick<Product, "sku" | "barcode">>;

interface StoreCtx {
  products: Product[];
  movements: StockMovement[];
  orders: PurchaseOrder[];
  customers: Customer[];
  addProduct: (draft: ProductDraft) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addOrder: (order: PurchaseOrder) => void;
  recordPayment: (customerId: string, amount: number) => void;
  dismissedAlerts: string[];
  dismissAlert: (id: string) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [movements, setMovements] = useState<StockMovement[]>(seedMovements);
  const [orders, setOrders] = useState<PurchaseOrder[]>(seedOrders);
  const [customers, setCustomers] = useState<Customer[]>(seedCustomers);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const addProduct = useCallback((draft: ProductDraft) => {
    setProducts((prev) => {
      const id = `p-${Date.now()}`;
      const next: Product = {
        ...draft,
        id,
        sku: draft.sku || `SP-${String(prev.length + 1).padStart(4, "0")}`,
        barcode: draft.barcode || String(8400000000 + prev.length * 7919),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      return [next, ...prev];
    });
    setMovements((prev) => [
      {
        id: `m-${Date.now()}`,
        productId: `p-${Date.now()}`,
        type: "purchase",
        qty: draft.stock,
        date: new Date().toISOString().slice(0, 10),
        note: `Opening stock for ${draft.name}`,
      },
      ...prev,
    ]);
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    setMovements((prev) => {
      if (patch.stock === undefined) return prev;
      return [
        {
          id: `m-${Date.now()}`,
          productId: id,
          type: "adjustment",
          qty: patch.stock,
          date: new Date().toISOString().slice(0, 10),
          note: "Stock updated from inventory editor",
        },
        ...prev,
      ];
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addOrder = useCallback((order: PurchaseOrder) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const recordPayment = useCallback((customerId: string, amount: number) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              outstanding: Math.max(0, c.outstanding - amount),
              lastPayment: new Date().toISOString().slice(0, 10),
            }
          : c,
      ),
    );
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setDismissedAlerts((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const resetDemo = useCallback(() => {
    setProducts(seedProducts);
    setMovements(seedMovements);
    setOrders(seedOrders);
    setCustomers(seedCustomers);
    setDismissedAlerts([]);
  }, []);

  const value = useMemo(
    () => ({
      products,
      movements,
      orders,
      customers,
      addProduct,
      updateProduct,
      deleteProduct,
      addOrder,
      recordPayment,
      dismissedAlerts,
      dismissAlert,
      resetDemo,
    }),
    [
      products,
      movements,
      orders,
      customers,
      addProduct,
      updateProduct,
      deleteProduct,
      addOrder,
      recordPayment,
      dismissedAlerts,
      dismissAlert,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export { suppliers };
