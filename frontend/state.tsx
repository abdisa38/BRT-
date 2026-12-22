import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api, empty, type Role } from "./service";
import { type Tier, type Item } from "./catalog";
export type Panel =
  | "cart"
  | "table"
  | "language"
  | "profile"
  | "filter"
  | "item"
  | "receipt"
  | null;
export type Bag = Record<string, number>;
const tableParam = new URLSearchParams(location.search).get("table")?.padStart(2, "0");
function useModel() {
  const [loaded, ready] = useState(false),
    [data, set] = useState(empty),
    [offline, setOffline] = useState(false),
    [panel, open] = useState<Panel>(null),
    [selection, select] = useState(""),
    [lang, language] = useState<"en" | "am">("en"),
    [consumerTier, plan] = useState<Tier>("staff"),
    [counterTier, setCounterTier] = useState<Tier>("staff"),
    [table, seat] = useState(tableParam ?? ""),
    [toast, message] = useState(""),
    [basket, update] = useState<Bag>({}),
    [counter, edit] = useState<Bag>({}),
    [counterTable, assign] = useState(""),
    [busy, loading] = useState(false);
  const version = useRef(0),
    locked = useRef(false);
  async function refresh() {
    const v = ++version.current;
    try {
      const next = await api.snapshot();
      if (v === version.current) {
        set(next);
        seat((current) => (next.tables.includes(current) ? current : ""));
        assign((current) => (next.tables.includes(current) ? current : ""));
        setOffline(false);
      }
    } catch {
      if (v === version.current) setOffline(true);
    } finally {
      ready(true);
    }
  }
  useEffect(() => {
    refresh();
    {
      const timer = setInterval(refresh, 6000);
      return () => clearInterval(timer);
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => message(""), 4000);
      return () => clearTimeout(id);
    }
  }, [toast]);
  async function run(action: () => Promise<void>, done?: () => void) {
    if (locked.current) return;
    locked.current = true;
    loading(true);
    try {
      await action();
      await refresh();
      done?.();
    } catch (e) {
      message(e instanceof Error ? e.message : "Please try again.");
    } finally {
      locked.current = false;
      loading(false);
    }
  }
  useEffect(() => {
    if (!data.user) {
      edit({});
      assign("");
      setCounterTier("staff");
    }
  }, [data.user?.role]);
  const role: Role = data.user?.role || "customer",
    cashier = role === "cashier";
  const tier = cashier ? counterTier : consumerTier;
  const bag = cashier ? counter : basket,
    setBag = cashier ? edit : update;
  function change(id: string, n: number) {
    setBag((prev) => ({ ...prev, [id]: Math.min(99, Math.max(0, (prev[id] || 0) + n)) }));
  }
  const items = data.items.filter((i) => i[tier] != null),
    lines = items.filter((i) => bag[i.id] > 0),
    count = lines.reduce((n, i) => n + bag[i.id], 0),
    amount = lines.reduce((n, i) => n + bag[i.id] * i[tier]!, 0);
  function switchTier(t: Tier) {
    if (t !== tier) {
      if (cashier) setCounterTier(t);
      else plan(t);
      setBag({});
    }
  }
  function show(p: Panel, id = "") {
    select(id);
    open(p);
  }
  const t = (en: string, am: string) => (lang === "en" ? en : am);
  const name = (i: Pick<Item, "en" | "am">) => i[lang];
  return {
    ...data,
    loaded,
    allItems: data.items,
    run,
    refresh,
    busy,
    offline,
    panel,
    open,
    show,
    selection,
    lang,
    language,
    tier,
    switchTier,
    table: cashier ? counterTable : table,
    seat: cashier ? assign : seat,
    toast,
    message,
    role,
    cashier,
    bag,
    setBag,
    change,
    items,
    lines,
    count,
    amount,
    t,
    name,
  };
}
const Context = createContext<ReturnType<typeof useModel> | null>(null);
export const useStore = () => useContext(Context)!;
export default function Store({ children }: { children: ReactNode }) {
  return <Context.Provider value={useModel()}>{children}</Context.Provider>;
}
