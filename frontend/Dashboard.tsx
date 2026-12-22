import { useRef, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import {
  Armchair,
  ChartNoAxesCombined,
  CheckCheck,
  ChevronRight,
  ClipboardList,
  Globe,
  HandPlatter,
  Heart,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PlusCircle,
  QrCode,
  ReceiptText,
  ShoppingBag,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

import { useStore } from "./state";

type Section = { to: string; label: string; icon: LucideIcon; count?: number };
export default function Dashboard({ children }: { children: ReactNode }) {
  const { user, role, cashier, orders, count, table, t, lang, open } = useStore();
  const customer = role === "customer",
    owner = role === "owner",
    waiter = role === "waiter";
  const { pathname, search } = useLocation();
  const drawer = useRef<HTMLDialogElement>(null);
  const queue = orders.filter((o) =>
    waiter ? o.status === "Ready" : o.status !== "Served",
  ).length;
  const sections: Section[] = customer
    ? [
        { to: "/", label: t("Menu", "ምናሌ"), icon: UtensilsCrossed },
        { to: "/orders", label: t("My Orders", "ትዕዛዞቼ"), icon: ReceiptText, count: queue },
        { to: "/favorites", label: t("Favorites", "ተወዳጆች"), icon: Heart },
      ]
    : [
        {
          to: "/staff",
          label: waiter ? "Ready to serve" : owner ? "Orders" : "Order queue",
          icon: waiter ? HandPlatter : ClipboardList,
          count: queue,
        },
      ];
  if (owner)
    sections.push(
      { to: "/staff?view=menu", label: "Manage menu", icon: UtensilsCrossed },
      { to: "/staff?view=categories", label: "Categories", icon: LayoutGrid },
    );
  if (cashier) sections.push({ to: "/staff?view=new", label: "New order", icon: PlusCircle });
  if (cashier || waiter)
    sections.push({ to: "/staff?view=history", label: "Served orders", icon: CheckCheck });
  if (!customer)
    sections.push({
      to: "/staff?view=tables",
      label: waiter ? "Tables" : "Tables & QR",
      icon: QrCode,
    });
  if (owner)
    sections.push({ to: "/staff?view=reports", label: "Reports", icon: ChartNoAxesCombined });
  function close() {
    drawer.current?.close();
  }
  const cartButton = (
    <button
      className="cart"
      onClick={() => {
        close();
        open("cart");
      }}
      aria-label={`${t("Cart", "ቅርጫት")} ${count}`}
    >
      <ShoppingBag size={19} />
      <span>{t("Cart", "ቅርጫት")}</span>
      <b>{count}</b>
    </button>
  );
  const account = (
    <button
      className="side-account"
      onClick={() => {
        close();
        open("profile");
      }}
    >
      <span>{user?.name[0]?.toUpperCase()}</span>
      <div>
        <strong>{user?.name}</strong>
        <small>{t("Account", "መለያ")}</small>
      </div>
      {<ChevronRight size={17} />}
    </button>
  );
  const sidebar = (
    <div className="side-content">
      <div className="row">
        <Link className="brand" to={sections[0].to} onClick={close}>
          <img src="/logo.webp" alt="" />
          <div>
            MWU BCE<small>{t("Staff Restaurant", "የሰራተኞች ምግብ ቤት")}</small>
          </div>
        </Link>
        <button className="close-side" aria-label="Close navigation" onClick={close}>
          <PanelLeftClose size={20} />
        </button>
      </div>
      <div className="side-label">{customer ? t("My account", "መለያዬ") : `${role} dashboard`}</div>
      <div role="navigation" aria-label="Dashboard" className="side-links">
        {sections.map(({ to, label, icon: Icon, count }) => (
          <Link
            key={to}
            aria-current={to === (customer ? pathname : pathname + search) ? "page" : undefined}
            to={to}
            onClick={close}
          >
            <Icon size={20} />
            {label}
            {!!count && <b>{count}</b>}
          </Link>
        ))}
        {customer && (
          <>
            <button
              onClick={() => {
                close();
                open("table");
              }}
            >
              <Armchair size={20} />
              {t("Table", "ጠረጴዛ")} {table || "–"}
            </button>
            <button
              onClick={() => {
                close();
                open("language");
              }}
            >
              <Globe size={20} />
              {lang === "en" ? "English" : "አማርኛ"}
            </button>
          </>
        )}
        {(customer || cashier) && cartButton}
      </div>
      <div className="side-foot">{account}</div>
    </div>
  );
  return (
    <div className="dashboard">
      <aside className="side-rail">{sidebar}</aside>
      <dialog
        className="side-drawer"
        ref={drawer}
        aria-label="Navigation"
        onClick={(e) => {
          if (e.target === drawer.current) close();
        }}
      >
        {sidebar}
      </dialog>
      <div className="desk">
        <div className="compact-bar">
          <button
            className="circle"
            aria-label="Open navigation"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu size={20} />
          </button>
          <strong>MWU BCE</strong>
          {customer ? (
            <button className="location" onClick={() => open("table")}>
              {t("Table", "ጠረጴዛ")} {table || "–"}
            </button>
          ) : (
            <span className="capitalize">{role}</span>
          )}
          {(customer || cashier) && cartButton}
        </div>
        <div className="desk-body">{children}</div>
      </div>
    </div>
  );
}
