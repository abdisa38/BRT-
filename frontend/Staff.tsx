import { useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import { Armchair, Download, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { api, total } from "./service";
import { useStore } from "./state";
import Menu from "./Menu";
import { Ticket } from "./Orders";
import { Modal } from "./Layout";
import Catalog, { Categories, ConfirmDelete } from "./Management";

function Tables() {
  const { tables, orders, role, run, message, busy } = useStore();
  const [selected, pick] = useState(""),
    [action, set] = useState<"edit" | "add" | "delete" | null>(null);
  const [number, change] = useState("");
  const table = tables.includes(selected) ? selected : tables[0];
  const link = location.origin + "/?table=" + table;
  const openCount = (n: string) =>
    orders.filter((o) => o.status !== "Served" && o.table === n).length;
  const active = openCount(table),
    owner = role === "owner";
  return (
    <div className="stack">
      <div className="row gap-2">
        <p>
          {tables.length} tables · {tables.filter((n) => !openCount(n)).length} free
        </p>
        {owner && (
          <button
            className="primary"
            onClick={() => {
              change("");
              set("add");
            }}
          >
            <Plus size={17} />
            Add table
          </button>
        )}
      </div>
      <div className="table-view">
        <section className="table-grid">
          {tables.map((n) => {
            const count = openCount(n);
            return (
              <button
                key={n}
                onClick={() => pick(n)}
                aria-pressed={n === table}
                className={"box " + (n === table ? "selected" : "")}
              >
                <Armchair size={21} />
                <b>Table {n}</b>
                <small>{count ? `${count} open` : "Free"}</small>
              </button>
            );
          })}
        </section>
        {table && (
          <div className="box stack items-center qr-panel">
            <div className="printable stack items-center">
              <h3>MWU BCE · Table {table}</h3>
              <QRCodeSVG value={link} size={165} marginSize={3} />
              <b>Scan to order</b>
            </div>
            <p className="break-all">{link}</p>
            {role !== "waiter" && (
              <button className="primary w-full" onClick={() => window.print()}>
                <Printer size={18} />
                Print QR code
              </button>
            )}
            {owner && (
              <>
                <div className="row w-full gap-2">
                  <button
                    disabled={!!active}
                    className="outline-button grow"
                    onClick={() => {
                      change(table);
                      set("edit");
                    }}
                  >
                    <Pencil size={16} />
                    Edit
                  </button>
                  <button
                    disabled={!!active || tables.length === 1}
                    className="outline-button grow text-red-700"
                    onClick={() => set("delete")}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
                {!!active && (
                  <small>Finish open orders before editing or deleting this table.</small>
                )}
              </>
            )}
          </div>
        )}
      </div>
      {action === "delete" && (
        <ConfirmDelete
          subject={"Table " + table}
          detail="Remove its printed QR code from the restaurant. Past receipts will keep their original table number."
          cancel={() => set(null)}
          remove={() => api.changeTable(table, null)}
        />
      )}
      {(action === "add" || action === "edit") && (
        <Modal
          title={action === "add" ? "Add table" : `Edit Table ${table}`}
          close={() => set(null)}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const n = String(Number(number)).padStart(2, "0");
              if (tables.includes(n)) {
                message("This table number is already in use.");
                return;
              }
              run(
                () => api.changeTable(action === "add" ? null : table, n),
                () => {
                  pick(n);
                  set(null);
                  message("Table saved. Print its new QR code.");
                },
              );
            }}
          >
            <label>
              Table number
              <input
                type="number"
                value={number}
                onChange={(e) => change(e.target.value)}
                min={1}
                max={999}
                required
              />
            </label>
            <p>Print a new QR code after saving the table number.</p>
            <button className="primary" disabled={busy}>
              Save table
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
function Report() {
  const orders = useStore().orders.filter((o) => o.status !== "Unpaid");
  const revenue = orders.reduce((n, o) => n + total(o), 0);
  const csv = [
    "Order,Time (UTC),Table,Method,Plan,Status,ETB",
    ...orders.map((o) =>
      [o.id, new Date(o.time).toISOString(), o.table, o.method, o.tier, o.status, total(o)]
        .map(
          (x) =>
            '"' +
            String(x)
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    ),
  ].join("\n");
  return (
    <div className="stack">
      <div className="row">
        <h3>Payment summary</h3>
        <a
          download="MWU-BCE-orders.csv"
          className="outline-button"
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
        >
          <Download size={17} />
          Export CSV
        </a>
      </div>
      <div className="stats">
        <div className="box">
          Paid tickets<h3>{orders.length}</h3>
        </div>
        <div className="box">
          Served<h3>{orders.filter((o) => o.status === "Served").length}</h3>
        </div>
        <div className="box">
          Cash revenue<h3>{revenue} ETB</h3>
        </div>
      </div>
      <p>
        All {orders.length} paid tickets. Reconcile with the cash drawer and official paper
        receipts.
      </p>
    </div>
  );
}
export default function Staff() {
  const { role, cashier, orders, open, tier, table, user } = useStore(),
    owner = role === "owner",
    waiter = role === "waiter";
  const [params] = useSearchParams(),
    view = params.get("view");
  const [status, filter] = useState("All"),
    [q, search] = useState("");
  if (!user || role === "customer") return <Navigate to="/login" replace />;
  const history = view === "history";
  const visible = orders
    .filter((o) =>
      history
        ? o.status === "Served"
        : owner || (waiter ? o.status === "Ready" : o.status !== "Served"),
    )
    .filter((o) => status === "All" || o.status === status)
    .filter((o) => [o.id, o.table].some((v) => v.includes(q.trim().replace("#", ""))));
  const titles: Record<string, string> = {
    menu: "Manage menu",
    categories: "Categories",
    tables: waiter ? "Tables" : "Tables & QR",
    reports: "Reports",
    history: "Served orders",
    new: "New order",
  };
  const valid =
    !view ||
    view === "tables" ||
    (owner && ["menu", "categories", "reports"].includes(view)) ||
    (!owner && history) ||
    (cashier && view === "new");
  if (!valid) return <Navigate to="/staff" replace />;
  return (
    <section className="workspace">
      <div className="workspace-heading">
        <div className="eyebrow">{role} dashboard</div>
        <h2>
          {view ? titles[view] : waiter ? "Ready to serve" : owner ? "Orders" : "Order queue"}
        </h2>
      </div>
      {view === "menu" ? (
        <Catalog />
      ) : view === "categories" ? (
        <Categories />
      ) : view === "tables" ? (
        <Tables />
      ) : view === "reports" ? (
        <Report />
      ) : view === "new" ? (
        <>
          <button className="outline-button" onClick={() => open("table")}>
            <Armchair size={18} /> Table {table || "–"} · {tier} pricing
          </button>
          <Menu />
        </>
      ) : (
        <>
          {owner && <Report />}
          <div className="admin-tools queue-search">
            <div className="search">
              <Search size={18} />
              <input
                aria-label="Search order or table number"
                value={q}
                onChange={(e) => search(e.target.value)}
                placeholder="Order or table number"
              />
            </div>
            {!history && !waiter && (
              <select
                aria-label="Filter order status"
                value={status}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="All">{owner ? "All orders" : "Active orders"}</option>
                {["Unpaid", "Paid", "Preparing", "Ready", ...(owner ? ["Served"] : [])].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </div>
          <div className="ticket-grid">
            {visible.map((o) => (
              <Ticket order={o} key={o.id} />
            ))}
          </div>
          {!visible.length && <div className="empty">No matching orders</div>}
        </>
      )}
    </section>
  );
}
