import { useState } from "react";
import { useLocation, Link } from "react-router";
import {
  LayoutGrid,
  CookingPot,
  EggFried,
  Soup,
  Sandwich,
  Coffee,
  CupSoda,
  Heart,
  Flame,
  Search,
  SlidersHorizontal,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
  ChefHat,
  X,
  ShoppingBag,
} from "lucide-react";
import { image, type Item } from "./catalog";
import { useStore } from "./state";
import { api } from "./service";
import { Modal } from "./Layout";
const icons = [LayoutGrid, CookingPot, EggFried, Soup, Sandwich, Coffee, CupSoda];
export function Quantity({ id }: { id: string }) {
  const { change, bag, t } = useStore();
  return (
    <div className="quantity">
      <button aria-label={t("Decrease", "ቀንስ")} onClick={() => change(id, -1)}>
        <Minus size={16} />
      </button>
      {bag[id]}
      <button
        disabled={bag[id] >= 99}
        aria-label={t("Increase", "ጨምር")}
        onClick={() => change(id, 1)}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
function Hero() {
  const { items, tier, t, change, bag } = useStore(),
    [slide, go] = useState(0);
  const picks = ["beyaynetu", "special", "shiro"]
    .map((id) => items.find((i) => i.id === id && i.available))
    .filter((i): i is Item => !!i);
  if (!picks.length) return null;
  const index = slide % picks.length,
    dish = picks[index],
    platter = dish.photo === "beyaynetu";
  const step = (n: number) => go((index + n + picks.length) % picks.length);
  return (
    <section aria-label="Featured dishes" className="hero">
      <div
        key={dish.id}
        className={"hero-pic " + (platter ? "platter" : "")}
        style={{
          backgroundImage: `url(${platter ? "/menu/banner.webp" : image(dish)})`,
        }}
      />
      <div className="hero-content" key={index}>
        <div className="kicker">
          <ChefHat size={21} />
          {t("Chef’s pick", "የሼፉ ምርጫ")}
          <i />
        </div>
        <h1 lang="am">{dish.am}</h1>
        <p lang="en">{dish.en}</p>
        <div className="hero-buy">
          <button disabled={bag[dish.id] >= 99} onClick={() => change(dish.id, 1)}>
            <Plus size={20} />
            {bag[dish.id]
              ? `${t("Add more", "ጨምር")} (${bag[dish.id]})`
              : t("Add to cart", "ወደ ቅርጫት")}
          </button>
          <strong>
            {dish[tier]} <small>{t("ETB", "ብር")}</small>
          </strong>
        </div>
      </div>
      {picks.length > 1 && (
        <>
          <div className="dots">
            {picks.map((i, n) => (
              <button
                key={i.id}
                onClick={() => go(n)}
                aria-label={i.en}
                className={index === n ? "current" : ""}
              />
            ))}
          </div>
          <div className="arrows">
            <button aria-label="Previous dish" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Next dish" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
function Card({ item }: { item: Item }) {
  const { bag, t, tier, change, favorites, run, show, cashier } = useStore(),
    liked = favorites.includes(item.id);
  return (
    <article className="dish">
      <button className="food" onClick={() => show("item", item.id)}>
        <div className="photo">
          <img loading="lazy" src={image(item)} alt="" />
          {!item.available ? (
            <span className="badge">{t("Sold out", "አልቋል")}</span>
          ) : (
            item.popular && (
              <span className="badge">
                <Flame size={15} fill="currentColor" />
                {t("Popular", "ተወዳጅ")}
              </span>
            )
          )}
        </div>
        <div className="food-label">
          <h3 lang="am">{item.am}</h3>
          <p lang="en">{item.en}</p>
        </div>
      </button>
      {!cashier && (
        <button
          className={"save " + (liked ? "liked" : "")}
          aria-label={`Favorite ${item.en}`}
          aria-pressed={liked}
          onClick={() => run(() => api.favorite(item.id))}
        >
          <Heart size={18} fill={liked ? "currentColor" : "none"} />
        </button>
      )}
      <div className="price row">
        <strong>
          {item[tier]} <small>{t("ETB", "ብር")}</small>
        </strong>
        {bag[item.id] ? (
          <Quantity id={item.id} />
        ) : (
          <button
            className="add"
            disabled={!item.available}
            aria-label={`Add ${item.en}`}
            onClick={() => change(item.id, 1)}
          >
            <Plus size={22} />
          </button>
        )}
      </div>
    </article>
  );
}
function Detail({ item }: { item: Item }) {
  const { tier, t, change, bag, open, lang } = useStore(),
    [qty, set] = useState(1);
  return (
    <Modal title={item.am} close={() => open(null)}>
      <div className="stack">
        <img className="detail-img" src={image(item)} alt="" />
        <h3>
          {item.en} · {item[tier]} {t("ETB", "ብር")}
        </h3>
        {lang === "en" && item.description && <p>{item.description}</p>}
        <div className="row gap-2">
          <div className="quantity">
            <button disabled={qty === 1} onClick={() => set(qty - 1)}>
              <Minus size={16} />
            </button>
            {qty}
            <button disabled={qty + (bag[item.id] || 0) >= 99} onClick={() => set(qty + 1)}>
              <Plus size={16} />
            </button>
          </div>
          <button
            className="primary grow"
            disabled={!item.available || (bag[item.id] || 0) >= 99}
            onClick={() => {
              change(item.id, qty);
              open(null);
            }}
          >
            {item.available
              ? `${t("Add to cart", "ወደ ቅርጫት")} · ${qty * item[tier]!} ${t("ETB", "ብር")}`
              : t("Sold out", "አልቋል")}
          </button>
        </div>
      </div>
    </Modal>
  );
}
const defaults = { sort: "default", popular: false, available: false, max: "" };
export default function Menu() {
  const {
      items,
      categories,
      tier,
      t,
      favorites,
      lang,
      selection,
      panel,
      open,
      cashier,
      count,
      amount,
    } = useStore(),
    saved = useLocation().pathname === "/favorites";
  const [query, search] = useState(""),
    [category, choose] = useState(0),
    [filters, apply] = useState(defaults),
    [draft, set] = useState(defaults);
  const active = Object.keys(defaults).some(
    (k) => filters[k as keyof typeof defaults] !== defaults[k as keyof typeof defaults],
  );
  const selected = items.find((i) => i.id === selection);
  const shown = items.filter(
    (i) =>
      (!saved || favorites.includes(i.id)) &&
      (!category || i.category === category) &&
      (!filters.popular || i.popular) &&
      (!filters.available || i.available) &&
      (!filters.max || i[tier]! <= Number(filters.max)) &&
      `${i.en} ${i.am}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (filters.sort !== "default")
    shown.sort((a, b) => (a[tier]! - b[tier]!) * (filters.sort === "low" ? 1 : -1));
  function reset() {
    apply(defaults);
    search("");
    choose(0);
  }
  return (
    <>
      {!cashier && !saved && <Hero />}
      <section className="menu-area">
        <div className="menu-title row">
          <h2>
            {cashier
              ? "Counter order"
              : saved
                ? t("Favorites", "ተወዳጆች")
                : t("Our Menu", "የምግብ ዝርዝር")}
          </h2>
          <div className="search-tools">
            <div className="search">
              <Search size={20} />
              <input
                placeholder={t("Search dishes...", "ምግብ ይፈልጉ...")}
                aria-label="Search menu"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {query && (
                <button aria-label="Clear" onClick={() => search("")}>
                  <X size={18} />
                </button>
              )}
            </div>
            <button
              className={"filters " + (active ? "selected" : "")}
              onClick={() => {
                set(filters);
                open("filter");
              }}
            >
              <SlidersHorizontal size={18} />
              {t("Filters", "ማጣሪያ")}
            </button>
          </div>
        </div>
        <div className="categories">
          {[{ id: 0, en: "All Items", am: "ሁሉም", drink: false }, ...categories].map((c) => {
            const Icon = icons[c.id] ?? (c.drink ? CupSoda : CookingPot);
            return (
              <button
                key={c.id}
                aria-pressed={category === c.id}
                onClick={(e) => {
                  choose(c.id);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                    behavior: "smooth",
                  });
                }}
              >
                <Icon size={18} />
                {c[lang]}
              </button>
            );
          })}
        </div>
        {shown.length ? (
          <div className="cards" key={category}>
            {shown.map((i) => (
              <Card key={i.id} item={i} />
            ))}
          </div>
        ) : (
          <div className="empty">
            {saved && !favorites.length ? (
              <>
                <Heart />
                {t("Tap a heart to save a dish.", "ምግብ ለማስቀመጥ ልብ ይጫኑ።")}
                <Link className="primary" to="/">
                  {t("Browse menu", "ምናሌ")}
                </Link>
              </>
            ) : (
              <>
                <Search />
                {t("No matching dishes", "ምንም አልተገኘም")}
                <button className="link" onClick={reset}>
                  {t("Reset filters", "ማጣሪያ አጽዳ")}
                </button>
              </>
            )}
          </div>
        )}
      </section>
      {panel === "item" && selected && <Detail item={selected} />}
      {panel === "filter" && (
        <Modal title={t("Filters", "ማጣሪያ")} close={() => open(null)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              apply(draft);
              open(null);
            }}
          >
            <label>
              {t("Sort by", "ቅደም ተከተል")}
              <select value={draft.sort} onChange={(e) => set({ ...draft, sort: e.target.value })}>
                <option value="default">{t("Recommended", "የሚመከር")}</option>
                <option value="low">{t("Price: low to high", "ከዝቅተኛ ዋጋ")}</option>
                <option value="high">{t("Price: high to low", "ከከፍተኛ ዋጋ")}</option>
              </select>
            </label>
            <label>
              {t("Maximum price (ETB)", "ከፍተኛ ዋጋ (ብር)")}
              <input
                type="number"
                min="1"
                placeholder={t("Any price", "ማንኛውም")}
                value={draft.max}
                onChange={(e) => set({ ...draft, max: e.target.value })}
              />
            </label>
            {(["popular", "available"] as const).map((k) => (
              <label key={k} className="check">
                <input
                  type="checkbox"
                  checked={draft[k]}
                  onChange={() => set({ ...draft, [k]: !draft[k] })}
                />
                {k === "popular" ? t("Popular only", "ተወዳጅ ብቻ") : t("Available only", "ያለ ብቻ")}
              </label>
            ))}
            <div className="row">
              <button type="button" className="link" onClick={() => set(defaults)}>
                {t("Reset", "አጽዳ")}
              </button>
              <button className="primary">{t("Apply filters", "አጣራ")}</button>
            </div>
          </form>
        </Modal>
      )}
      {count > 0 && (
        <button
          className={"primary mobile-cart " + (cashier ? "counter-cart" : "")}
          onClick={() => open("cart")}
        >
          <ShoppingBag size={19} />
          {t("View cart", "ቅርጫት")} ({count})
          <span className="ml-auto">
            {amount} {t("ETB", "ብር")}
          </span>
        </button>
      )}
    </>
  );
}
