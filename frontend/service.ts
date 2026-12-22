import {
  catalog,
  categories as initialCategories,
  type Category,
  type Item,
  type Tier,
} from "./catalog";
export type Role = "customer" | "owner" | "waiter" | "cashier";
export type Status = "Unpaid" | "Paid" | "Preparing" | "Ready" | "Served";
export type Line = { id: string; qty: number; en: string; am: string; price: number };
export type Order = {
  id: string;
  bono?: string;
  table: string;
  lines: Line[];
  tier: Tier;
  note: string;
  time: number;
  status: Status;
  method: "Cash";
};
export type Snapshot = {
  items: Item[];
  categories: Category[];
  tables: string[];
  orders: Order[];
  user: null | { name: string; role: Role };
  favorites: string[];
};
export type Checkout = {
  table: string;
  note: string;

  tier: Tier;
  lines: { id: string; qty: number; price: number }[];
  key: string;
};

export type Credentials = { name?: string; phone: string; password: string };
export const total = (o: Order) => o.lines.reduce((sum, line) => sum + line.qty * line.price, 0);

export const empty: Snapshot = {
  items: catalog,
  categories: initialCategories,
  tables: [],
  orders: [],
  user: null,
  favorites: [],
};
async function request<T = void>(path: string, data?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method: data ? "POST" : "GET",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw new Error("Restaurant service unavailable. Please contact the cashier.");
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Request failed.");
  return result;
}
export const api = {
  snapshot: () => request<Snapshot>("session"),
  auth: (mode: "login" | "register", data: Credentials) => request(`auth/${mode}`, data),
  logout: () => request("auth/logout", {}),
  favorite: (id: string) => request("favorites", { id }),
  save: (item: Item) => request("menu", item),
  deleteItem: (id: string) => request("menu/delete", { id }),
  saveCategory: (category: Category) => request("categories", category),
  deleteCategory: (id: number) => request("categories/delete", { id }),
  changeTable: (previous: string | null, number: string | null) =>
    request("tables", { previous, number }),
  updateTicket: (id: string, table: string, note: string) =>
    request(`orders/${id}/details`, { table, note }),
  checkout: (data: Checkout) => request<{ id: string }>("checkout", data),
  advance: (id: string, status: Status, bono?: string) =>
    request(`orders/${id}/status`, { status, bono }),
};
