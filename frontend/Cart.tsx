import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { Modal, TableSelector } from "./Layout";
import { Quantity } from "./Menu";
import { image } from "./catalog";

import { api } from "./service";
import { useStore } from "./state";
export default function Cart() {
  const {
      tier,
      table,
      open,
      bag,
      setBag,
      lines,
      change,
      amount,
      items,
      categories,
      name,
      t,
      cashier,
      run,
      busy,
      user,
      offline,
      seat,
    } = useStore(),
    navigate = useNavigate();
  const [step, set] = useState<"cart" | "pay" | "done">("cart"),
    [note, write] = useState(""),
    [key, rekey] = useState(() => crypto.randomUUID()),
    [ticket, track] = useState("");
  const drinkIds = new Set(categories.filter((c) => c.drink).map((c) => c.id));
  const suggested = ["water", "macchiato", "soft"];
  const drinks = lines.some((i) => drinkIds.has(i.category))
    ? []
    : items
        .filter((i) => drinkIds.has(i.category) && i.available)
        .sort((a, b) => Number(suggested.includes(b.id)) - Number(suggested.includes(a.id)))
        .slice(0, 3);
  const etb = t("ETB", "ብር");
  const close = () => {
    if (!busy) open(null);
  };
  return (
    <Modal
      drawer
      title={step === "cart" ? t("Your cart", "ቅርጫት") : t("Checkout", "ክፍያ")}
      close={close}
    >
      {step === "done" ? (
        <div className="empty">
          <Check />
          <h2>
            #{ticket} · {cashier ? "Paid" : t("Awaiting payment", "ክፍያ በመጠባበቅ ላይ")}
          </h2>
          <p>
            {cashier
              ? "Print the bono from the paid queue and call out the order."
              : t(
                  "Pay at the cashier within 15 minutes to start preparation.",
                  "በ15 ደቂቃ ውስጥ ካሸር ጋር ይክፈሉ።",
                )}
          </p>
          <button
            className="primary"
            onClick={() => {
              open(null);
              navigate(cashier ? "/staff" : "/orders");
            }}
          >
            {cashier ? "View queue" : t("View my orders", "ትዕዛዞቼ")}
          </button>
        </div>
      ) : !lines.length ? (
        <div className="empty">
          <ShoppingBag />
          <h3>{t("Your cart is empty", "ቅርጫቱ ባዶ ነው")}</h3>
          <button
            className="primary"
            onClick={() => {
              close();
              if (!cashier) navigate("/");
            }}
          >
            {t("Browse menu", "ምናሌ")}
          </button>
        </div>
      ) : step === "cart" ? (
        <div className="stack">
          {lines.map((i) => (
            <div key={i.id} className="line">
              <img src={image(i)} alt="" />
              <div className="grow">
                <strong>{name(i)}</strong>
                <Quantity id={i.id} />
              </div>
              <div className="text-right">
                <b>
                  {bag[i.id] * i[tier]!} {etb}
                </b>
                <button
                  className="ml-auto mt-2"
                  aria-label="Remove"
                  onClick={() => change(i.id, -99)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
          {!!drinks.length && (
            <div className="suggestions">
              <h3>{t("Add a drink", "መጠጥ ይጨምሩ")}</h3>
              {drinks.map((i) => (
                <button key={i.id} className="line" onClick={() => change(i.id, 1)}>
                  <img src={image(i)} alt="" />
                  {name(i)}
                  <span className="ml-auto">
                    {i[tier]} {etb}
                  </span>
                  <Plus size={18} />
                </button>
              ))}
            </div>
          )}
          <label>
            {t("Order notes (optional)", "ማስታወሻ")}
            <input
              value={note}
              maxLength={180}
              placeholder={t("e.g. Less spicy", "ለምሳሌ ቅመም ይቀንስ")}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <TableSelector />
          <div className="row total">
            {t("Total", "ድምር")}
            <span>
              {amount} {etb}
            </span>
          </div>
          {offline ? (
            <p>Ordering is unavailable.</p>
          ) : !user ? (
            <button
              className="primary"
              onClick={() => {
                close();
                navigate("/login");
              }}
            >
              Sign in to order
            </button>
          ) : lines.some((i) => !i.available) ? (
            <p>Remove sold-out items to continue.</p>
          ) : (
            <button className="primary" disabled={!table} onClick={() => set("pay")}>
              {t("Continue to payment", "ወደ ክፍያ")}
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const { id } = await api.checkout({
                lines: lines.map((i) => ({ id: i.id, qty: bag[i.id], price: i[tier]! })),
                tier,
                table,
                note,
                key,
              });
              track(id);
              set("done");
              setBag({});
              if (cashier) seat("");
            });
          }}
        >
          <button
            type="button"
            className="link self-start"
            onClick={() => {
              rekey(crypto.randomUUID());
              set("cart");
            }}
          >
            <ArrowLeft size={16} />
            {t("Edit order", "ትዕዛዝ ቀይር")}
          </button>
          <h3>
            {t("Dine-in · Table", "ጠረጴዛ")} {table}
          </h3>
          {lines.map((i) => (
            <div key={i.id} className="row">
              <span>
                {bag[i.id]} × {name(i)}
              </span>
              {bag[i.id] * i[tier]!} {etb}
            </div>
          ))}
          <div className="total row">
            {t("Total", "ድምር")}
            <span>
              {amount} {etb}
            </span>
          </div>
          {cashier ? (
            <label className="check">
              <input type="checkbox" required />I collected the full amount in cash.
            </label>
          ) : (
            <p>
              {t(
                "Pay cash at the counter within 15 minutes. Preparation starts after payment.",
                "በ15 ደቂቃ ውስጥ ካሸር ጋር ይክፈሉ።",
              )}
            </p>
          )}
          <button disabled={busy || offline || !table} className="primary">
            {cashier ? "Confirm cash" : t("Request order", "ትዕዛዝ ላክ")} · {amount} {etb}
          </button>
        </form>
      )}
    </Modal>
  );
}
