import { useState } from "react";
import { Link } from "react-router";
import { Pencil, Printer, ReceiptText } from "lucide-react";
import { Modal } from "./Layout";
import { api, total, type Order, type Status } from "./service";
import { useStore } from "./state";
const steps: Status[] = ["Paid", "Preparing", "Ready", "Served"];
const labels = ["ተከፍሏል", "በዝግጅት ላይ", "ዝግጁ", "ቀርቧል"];
export function Receipt() {
  const { orders, selection, open, name, t } = useStore(),
    o = orders.find((o) => o.id === selection);
  if (!o) return null;
  return (
    <Modal title={t("Order receipt", "ደረሰኝ")} close={() => open(null)}>
      <div className="stack printable">
        <h3>MWU BCE · #{o.id}</h3>
        <p>
          {new Date(o.time).toLocaleString()} · {t("Table", "ጠረጴዛ")} {o.table}
        </p>
        {o.lines.map((i) => (
          <div className="row" key={i.id}>
            {i.qty} × {name(i)}
            <b>{i.qty * i.price} ETB</b>
          </div>
        ))}
        <div className="row total">
          {o.method}
          <span>{total(o)} ETB</span>
        </div>
        <h3>
          {o.bono && `Bono: ${o.bono} · `} {t(o.status, labels[steps.indexOf(o.status)])}
        </h3>
        <p>Service ticket only · Not a fiscal receipt</p>
      </div>
      <button className="primary mt-5 w-full" onClick={() => window.print()}>
        <Printer size={18} />
        {t("Print ticket", "አትም")}
      </button>
    </Modal>
  );
}
function EditTicket({ order, close }: { order: Order; close: () => void }) {
  const { tables, run, busy, message } = useStore();
  const [table, seat] = useState(order.table),
    [note, write] = useState(order.note);
  return (
    <Modal title={`Edit order #${order.id}`} close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          run(
            () => api.updateTicket(order.id, table, note.trim()),
            () => {
              close();
              message("Order details updated.");
            },
          );
        }}
      >
        <label>
          Table
          <select value={table} onChange={(e) => seat(e.target.value)}>
            {tables.map((n) => (
              <option key={n} value={n}>
                Table {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Order notes
          <input
            maxLength={180}
            value={note}
            placeholder="Add instructions for service"
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <p>Paid items and totals cannot be changed. Tell the kitchen about any new instructions.</p>
        <button className="primary" disabled={busy}>
          Save changes
        </button>
      </form>
    </Modal>
  );
}
export function Ticket({ order: o }: { order: Order }) {
  const { role, run, show, name, t, busy, cashier } = useStore(),
    [editing, edit] = useState(false),
    [code, input] = useState(""),
    step = steps.indexOf(o.status),
    customer = role === "customer";
  function advance() {
    run(() => api.advance(o.id, steps[step + 1], code || undefined));
  }
  return (
    <article className="box stack ticket">
      <div className="row">
        <h3>
          #{o.id} · {t("Table", "ጠረጴዛ")} {o.table}
        </h3>
        <span className={"status s" + step}>{t(o.status, labels[step] ?? "አልተከፈለም")}</span>
      </div>
      <p>
        {new Date(o.time).toLocaleString()} · {o.method}
      </p>
      {customer && step >= 0 && (
        <div className="steps">
          {steps.map((s, i) => (
            <span key={s} className={i <= step ? "past" : ""}>
              {t(s, labels[i])}
            </span>
          ))}
        </div>
      )}
      <div>
        {o.lines.map((i) => (
          <div key={i.id}>
            {i.qty} × {name(i)}
          </div>
        ))}
      </div>
      {o.note && <p className="notice">{o.note}</p>}
      {step < 0 && (
        <>
          <b>
            {total(o)} ETB · {t("Pay at cashier", "ካሸር ጋር ይክፈሉ")}
          </b>
          <p>Expires {new Date(o.time + 900000).toLocaleTimeString()}</p>
          {cashier && (
            <button
              className="primary"
              disabled={busy}
              onClick={() => {
                if (confirm(`Received ${total(o)} ETB cash for #${o.id}?`)) advance();
              }}
            >
              Confirm cash received
            </button>
          )}
        </>
      )}
      {step >= 0 && role !== "waiter" && (
        <>
          <div className="row">
            <strong>{o.bono && `Bono ${o.bono}`}</strong>
            <b>{total(o)} ETB</b>
          </div>
          <div className="flex gap-2 items-center">
            <button className="outline-button grow" onClick={() => show("receipt", o.id)}>
              <ReceiptText size={18} />
              {t("View receipt", "ደረሰኝ")}
            </button>
            {!customer && o.status !== "Served" && (
              <button
                className="circle"
                title="Edit order details"
                aria-label={`Edit order ${o.id}`}
                onClick={() => edit(true)}
              >
                <Pencil size={17} />
              </button>
            )}
          </div>
          {editing && <EditTicket order={o} close={() => edit(false)} />}
        </>
      )}
      {cashier && step >= 0 && step < 2 && (
        <button className="primary" disabled={busy} onClick={advance}>
          {step === 0 ? "Called to kitchen" : "Mark ready"}
        </button>
      )}
      {role === "waiter" && step === 2 && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            advance();
          }}
        >
          <label>
            Customer’s bono
            <input
              required
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              placeholder="4-digit code"
              value={code}
              onChange={(e) => input(e.target.value)}
            />
          </label>
          <button disabled={busy} className="primary">
            Confirm served
          </button>
        </form>
      )}
    </article>
  );
}
export default function Orders() {
  const { orders, t } = useStore();
  return (
    <section className="workspace">
      <h2>{t("My Orders", "ትዕዛዞቼ")}</h2>
      {orders.length ? (
        <div className="ticket-grid">
          {orders.map((o) => (
            <Ticket order={o} key={o.id} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <ReceiptText />
          {t("No orders yet", "ትዕዛዝ የለም")}
          <Link className="primary" to="/">
            {t("Browse menu", "ምናሌ")}
          </Link>
        </div>
      )}
    </section>
  );
}
