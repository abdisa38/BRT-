import { useRef, useState } from "react";
import { Camera, ImagePlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { catalog, image, type Item, type Category } from "./catalog";
import { api } from "./service";
import { useStore } from "./state";
import { Modal } from "./Layout";

export function ConfirmDelete({
  subject,
  detail,
  cancel,
  remove,
  done,
}: {
  subject: string;
  detail: string;
  cancel: () => void;
  remove: () => Promise<void>;
  done?: () => void;
}) {
  const { busy, run, message } = useStore();
  return (
    <Modal title={`Delete ${subject}?`} close={cancel}>
      <div className="stack">
        <p>{detail}</p>
        <div className="row gap-3">
          <button className="outline-button grow" onClick={cancel}>
            Cancel
          </button>
          <button
            className="primary danger grow"
            disabled={busy}
            onClick={() =>
              run(remove, () => {
                cancel();
                done?.();
                message("Deleted successfully.");
              })
            }
          >
            <Trash2 size={17} /> Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
const photos = [...new Map(catalog.map((i) => [i.photo, i.en])).entries()];
// Re-encode locally to limit the size of a phone photo and discard camera metadata.
async function devicePhoto(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 10 * 1024 * 1024
  )
    throw new Error("Choose a JPG, PNG or WebP image up to 10 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Unable to open this image. Try another photo.");
  });
  try {
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image processing unavailable.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    bitmap.close();
  }
}
function DishEditor({ initial, close }: { initial: Item; close: () => void }) {
  const { allItems, categories, run, message, busy } = useStore();
  const [dish, set] = useState(initial),
    [reading, load] = useState(false),
    [error, warn] = useState("");
  const input = useRef<HTMLInputElement>(null),
    existing = allItems.some((i) => i.id === dish.id);
  const custom = !photos.some(([key]) => key === dish.photo);
  async function upload(file: File) {
    load(true);
    warn("");
    try {
      const photo = await devicePhoto(file);
      set((prev) => ({ ...prev, photo }));
    } catch (e) {
      warn(e instanceof Error ? e.message : "Could not load image.");
    } finally {
      load(false);
    }
  }
  return (
    <Modal title={existing ? "Edit dish" : "Add dish"} close={close} drawer>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!dish.student && !dish.staff) {
            message("Enter at least one price.");
            return;
          }
          run(
            () => api.save({ ...dish, am: dish.am.trim(), en: dish.en.trim() }),
            () => {
              close();
              message(existing ? "Dish updated." : "Dish added.");
            },
          );
        }}
      >
        <div className="photo-editor">
          <img src={image(dish)} alt="Dish preview" />
          <div>
            <input
              hidden
              type="file"
              aria-label="Food photo"
              ref={input}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) upload(f);
              }}
            />
            <button
              type="button"
              className="outline-button"
              disabled={reading}
              onClick={() => input.current?.click()}
            >
              {custom ? <Camera size={17} /> : <ImagePlus size={17} />}
              {reading ? "Preparing photo…" : custom ? "Replace photo" : "Upload photo"}
            </button>
            <p>JPG, PNG or WebP · Up to 10 MB</p>
          </div>
        </div>
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        <label>
          Photo library
          <select
            disabled={reading}
            value={custom ? "" : dish.photo}
            onChange={(e) => {
              warn("");
              set({ ...dish, photo: e.target.value });
            }}
          >
            {custom && (
              <option value="" disabled>
                Custom photo
              </option>
            )}
            {photos.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Amharic name · የምግብ ስም
          <input
            required
            maxLength={70}
            pattern=".*\S.*"
            value={dish.am}
            onChange={(e) => set({ ...dish, am: e.target.value })}
          />
        </label>
        <label>
          English name
          <input
            required
            maxLength={70}
            pattern=".*\S.*"
            value={dish.en}
            onChange={(e) => set({ ...dish, en: e.target.value })}
          />
        </label>
        <label>
          Category
          <select
            required
            value={dish.category}
            onChange={(e) => set({ ...dish, category: Number(e.target.value) })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.am} · {c.en}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {(["staff", "student"] as const).map((k) => (
            <label key={k} className="capitalize">
              {k} (ETB)
              <input
                type="number"
                min="1"
                max="99999"
                value={dish[k] ?? ""}
                onChange={(e) =>
                  set({ ...dish, [k]: e.target.value ? Number(e.target.value) : null })
                }
              />
            </label>
          ))}
        </div>
        <p className="text-sm">Leave a price empty to hide it on that menu.</p>
        <label>
          Description
          <input
            value={dish.description}
            maxLength={300}
            onChange={(e) => set({ ...dish, description: e.target.value })}
          />
        </label>
        <div className="flex flex-wrap gap-5">
          {(["popular", "available"] as const).map((k) => (
            <label key={k} className="check capitalize">
              <input
                type="checkbox"
                checked={dish[k]}
                onChange={() => set({ ...dish, [k]: !dish[k] })}
              />
              {k}
            </label>
          ))}
        </div>
        <div className="row gap-3">
          <button className="outline-button grow" type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary grow" disabled={reading || busy}>
            Save dish
          </button>
        </div>
      </form>
    </Modal>
  );
}
export default function Catalog() {
  const { allItems, categories, busy, run } = useStore();
  const [item, edit] = useState<Item | null>(null),
    [target, remove] = useState<Item | null>(null),
    [q, search] = useState(""),
    [category, filter] = useState(0);
  const menu = allItems.filter(
    (i) =>
      (!category || i.category === category) &&
      `${i.am} ${i.en}`.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <div className="stack">
      <div className="admin-tools">
        <div className="search">
          <Search size={18} />
          <input
            placeholder="Search dishes"
            aria-label="Search dishes"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter category"
          value={category}
          onChange={(e) => filter(Number(e.target.value))}
        >
          <option value={0}>All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.en}
            </option>
          ))}
        </select>
        <button
          className="primary"
          onClick={() =>
            edit({
              id: crypto.randomUUID(),
              en: "",
              am: "",
              category: category || categories[0].id,
              staff: null,
              student: null,
              description: "",
              available: true,
              popular: false,
              photo: "shiro",
            })
          }
        >
          <Plus size={18} />
          Add dish
        </button>
      </div>
      <section className="admin-list">
        <div className="dish-line list-heading">
          <span>Dish · {menu.length}</span>
          <span>Staff / Student</span>
          <span>Availability</span>
          <span>Actions</span>
        </div>
        {menu.map((i) => (
          <div key={i.id} className="dish-line">
            <div className="dish-id">
              <img src={image(i)} alt="" loading="lazy" />
              <div>
                <strong lang="am">{i.am}</strong>
                <p>{i.en}</p>
              </div>
            </div>
            <span className="rates">
              {i.staff ?? "–"} / {i.student ?? "–"} ETB
            </span>
            <button
              className={"availability " + (i.available ? "in-stock" : "")}
              aria-label={`Toggle availability of ${i.en}`}
              aria-pressed={i.available}
              disabled={busy}
              onClick={() => run(() => api.save({ ...i, available: !i.available }))}
            >
              {i.available ? "Available" : "Sold out"}
            </button>
            <div className="actions">
              <button aria-label={`Edit ${i.en}`} onClick={() => edit(i)}>
                <Pencil size={17} />
              </button>
              <button aria-label={`Delete ${i.en}`} onClick={() => remove(i)}>
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
        {!menu.length && <div className="empty">No matching dishes</div>}
      </section>
      {item && <DishEditor initial={item} close={() => edit(null)} />}
      {target && (
        <ConfirmDelete
          subject={target.en}
          detail="This dish will disappear from both menus, carts and favorites. Existing tickets will keep their original details."
          cancel={() => remove(null)}
          remove={() => api.deleteItem(target.id)}
        />
      )}
    </div>
  );
}
export function Categories() {
  const { allItems, categories, busy, run, message } = useStore();
  const [draft, edit] = useState<Category | null>(null),
    [target, remove] = useState<Category | null>(null);
  return (
    <div className="stack">
      <div className="row gap-2">
        <p>{categories.length} categories</p>
        <button className="primary" onClick={() => edit({ id: 0, en: "", am: "", drink: false })}>
          <Plus size={18} />
          Add category
        </button>
      </div>
      <div className="admin-list">
        {categories.map((c) => {
          const count = allItems.filter((i) => i.category === c.id).length;
          return (
            <div key={c.id} className="category-line">
              <div>
                <strong>
                  {c.am} · {c.en}
                </strong>
                <p>
                  {c.drink ? "Drinks" : "Food"} · {count} items
                </p>
              </div>
              <div className="actions">
                <button aria-label={`Edit ${c.en}`} onClick={() => edit(c)}>
                  <Pencil size={17} />
                </button>
                <button
                  aria-label={`Delete ${c.en}`}
                  onClick={() =>
                    count || categories.length === 1
                      ? message(
                          count
                            ? "Move the dishes to another category first."
                            : "Keep at least one category.",
                        )
                      : remove(c)
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {draft && (
        <Modal title={draft.id ? "Edit category" : "Add category"} close={() => edit(null)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                () => api.saveCategory({ ...draft, am: draft.am.trim(), en: draft.en.trim() }),
                () => edit(null),
              );
            }}
          >
            {(["am", "en"] as const).map((k) => (
              <label key={k}>
                {k === "am" ? "Amharic" : "English"} name
                <input
                  required
                  pattern=".*\S.*"
                  maxLength={32}
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                />
              </label>
            ))}
            <label className="check">
              <input
                type="checkbox"
                checked={draft.drink}
                onChange={() => edit({ ...draft, drink: !draft.drink })}
              />
              Include in drink suggestions
            </label>
            <button className="primary" disabled={busy}>
              Save category
            </button>
          </form>
        </Modal>
      )}
      {target && (
        <ConfirmDelete
          subject={target.en}
          detail="This category will be removed from the menu filters."
          cancel={() => remove(null)}
          remove={() => api.deleteCategory(target.id)}
        />
      )}
    </div>
  );
}
