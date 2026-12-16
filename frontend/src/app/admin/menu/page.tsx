"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Category, MenuItem, MenuItemInput, MenuItemWithCategory, Paginated } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import Guard from "@/components/Guard";
import { Button, ErrorBox, Field, Spinner } from "@/components/ui";

export default function AdminMenuPage() {
  return (
    <Guard role="ADMIN">
      <AdminMenuContent />
    </Guard>
  );
}

function AdminMenuContent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<MenuItemWithCategory> | null>(null);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState(""); // success feedback
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null); // row currently being changed
  // null = form closed, "new" = add form, MenuItem = editing that item
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);

  useEffect(() => {
    api<Category[]>("/menu/categories")
      .then((c) => setCategories([...c].sort((a, b) => a.sort_order - b.sort_order)))
      .catch(() => setCategories([]));
  }, []);

  // The public list includes unavailable items too, which is exactly what the admin needs.
  const load = useCallback(() => {
    api<Paginated<MenuItemWithCategory>>(`/menu/items?page=${page}&limit=50`)
      .then(setData)
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : "Could not load menu"));
  }, [page]);

  useEffect(load, [load]);

  // Shared wrapper for row actions: lock the row, run, show result, reload.
  async function runRowAction(id: number, action: () => Promise<string>) {
    setBusyId(id);
    setActionError("");
    setNotice("");
    try {
      setNotice(await action());
      load();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  function toggleAvailability(item: MenuItem) {
    runRowAction(item.id, async () => {
      // PATCH = change one field only
      await api(`/admin/menu/items/${item.id}/availability`, {
        method: "PATCH",
        body: { isAvailable: !item.is_available },
      });
      return `${item.name} is now ${item.is_available ? "sold out" : "available"}.`;
    });
  }

  function deleteItem(item: MenuItem) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    runRowAction(item.id, async () => {
      // Backend: soft delete (data = item) if it appears in past orders, else hard delete (data = null).
      const result = await api<MenuItem | null>(`/admin/menu/items/${item.id}`, { method: "DELETE" });
      return result === null
        ? `${item.name} was deleted.`
        : `${item.name} appears in past orders, so it was kept and marked unavailable instead.`;
    });
  }

  // Shared by the phone cards and the desktop table, so both always behave the same.
  function availabilitySwitch(item: MenuItem) {
    return (
      <button
        role="switch"
        aria-checked={item.is_available}
        aria-label={`Toggle availability of ${item.name}`}
        disabled={busyId === item.id}
        onClick={() => toggleAvailability(item)}
        // The ::after adds an invisible 44px-tall touch area around the 24px switch.
        className={`relative h-6 w-11 shrink-0 rounded-full transition after:absolute after:-inset-y-2.5 after:inset-x-0 disabled:opacity-50 ${item.is_available ? "bg-green-500" : "bg-stone-300"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${item.is_available ? "left-5" : "left-0.5"}`} />
      </button>
    );
  }

  function rowButtons(item: MenuItem) {
    return (
      <>
        <Button variant="secondary" disabled={busyId === item.id} onClick={() => setEditing(item)}>Edit</Button>
        <Button variant="danger" disabled={busyId === item.id} onClick={() => deleteItem(item)}>Delete</Button>
      </>
    );
  }

  if (loadError) return <ErrorBox message={loadError} />;
  if (!data) return <Spinner />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl">Manage Menu</h1>
        {editing === null && <Button onClick={() => setEditing("new")}>+ Add New Item</Button>}
      </div>

      {notice && <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>}
      <ErrorBox message={actionError} />

      {editing !== null && (
        <MenuItemForm
          key={editing === "new" ? "new" : editing.id} // fresh form state per item
          item={editing === "new" ? null : editing}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSaved={(msg) => {
            setEditing(null);
            setNotice(msg);
            setActionError("");
            load();
          }}
        />
      )}

      {/* Phones: one card per item. A six-column table would need sideways scrolling. */}
      <ul className="flex flex-col gap-3 md:hidden">
        {data.items.map((item) => (
          <li key={item.id} className="flex flex-col gap-3 rounded-3xl bg-white p-4 text-sm shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words text-base font-semibold">{item.name}</p>
                <p className="text-stone-500">{item.categories.name} · {item.is_veg ? "Veg" : "Non-veg"}</p>
              </div>
              <span className="text-base font-bold">{formatPrice(item.price)}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                {availabilitySwitch(item)}
                {item.is_available ? "Available" : "Sold out"}
              </span>
              <span className="flex gap-2">{rowButtons(item)}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-3xl bg-white shadow-soft md:block">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id} className="border-b border-stone-100 last:border-0">
                <td className="px-4 py-3 font-medium">{item.name}</td>
                <td className="px-4 py-3">{item.categories.name}</td>
                <td className="px-4 py-3">{formatPrice(item.price)}</td>
                <td className="px-4 py-3">{item.is_veg ? "Veg" : "Non-veg"}</td>
                <td className="px-4 py-3">
                  {availabilitySwitch(item)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">{rowButtons(item)}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm text-stone-600">Page {page} of {data.pagination.totalPages}</span>
          <Button variant="secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}

// ---------- Add / Edit form ----------

type FormProps = {
  item: MenuItem | null; // null = creating
  categories: Category[];
  onCancel: () => void;
  onSaved: (message: string) => void;
};

function MenuItemForm({ item, categories, onCancel, onSaved }: FormProps) {
  const [form, setForm] = useState({
    name: item?.name ?? "",
    description: item?.description ?? "",
    price: item ? String(Number(item.price)) : "",
    categoryId: item ? String(item.category_id) : categories[0] ? String(categories[0].id) : "",
    imageUrl: item?.image_url ?? "",
    isVeg: item?.is_veg ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // The form renders above the table. When Edit is clicked on a row far down the page, the form
  // would open off-screen and the button would look broken, so bring it into view and focus it.
  // Runs on mount; the parent's `key` remounts the form for each item.
  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    formRef.current?.querySelector<HTMLInputElement>("input[name='name']")?.focus({ preventScroll: true });
  }, []);

  function update(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Mirrors backend menuItemSchema: name ≥ 3, price > 0 with ≤ 2 decimals, URL or empty.
  function validate() {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 3) e.name = "Name must be at least 3 characters";
    if (!/^\d+(\.\d{1,2})?$/.test(form.price) || Number(form.price) <= 0) e.price = "Enter a price above 0 (max 2 decimals)";
    if (!form.categoryId) e.categoryId = "Choose a category";
    if (form.imageUrl.trim()) {
      try {
        const u = new URL(form.imageUrl.trim());
        if (!["http:", "https:"].includes(u.protocol)) e.imageUrl = "URL must start with http or https";
      } catch {
        e.imageUrl = "Enter a valid URL, or leave it empty";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    // Backend requires ALL keys on both POST and PUT (PUT = full replacement). Empty -> null.
    const body: MenuItemInput = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      categoryId: Number(form.categoryId),
      imageUrl: form.imageUrl.trim() || null,
      isVeg: form.isVeg,
    };

    setSaving(true);
    try {
      if (item) {
        await api(`/admin/menu/items/${item.id}`, { method: "PUT", body });
        onSaved(`${body.name} updated.`);
      } else {
        await api("/admin/menu/items", { method: "POST", body });
        onSaved(`${body.name} added to the menu.`);
      }
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not save item");
      setSaving(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate
      className="grid scroll-mt-20 gap-3 rounded-3xl border border-mustard bg-white p-5 sm:grid-cols-2">
      <h2 className="font-bold sm:col-span-2">{item ? `Edit: ${item.name}` : "Add new item"}</h2>
      <div className="sm:col-span-2"><ErrorBox message={serverError} /></div>

      <Field label="Name" name="name" value={form.name} onChange={update} error={errors.name} />
      <Field label="Price (₹)" name="price" inputMode="decimal" value={form.price} onChange={update} error={errors.price} />

      <div className="flex flex-col gap-1">
        <label htmlFor="categoryId" className="text-sm font-medium text-stone-700">Category</label>
        <select id="categoryId" name="categoryId" value={form.categoryId} onChange={update}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm">
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {errors.categoryId && <p className="text-xs text-red-600">{errors.categoryId}</p>}
      </div>
      <Field label="Image URL (optional)" name="imageUrl" value={form.imageUrl} onChange={update} error={errors.imageUrl} />

      <div className="flex flex-col gap-1 sm:col-span-2">
        <label htmlFor="description" className="text-sm font-medium text-stone-700">Description (optional)</label>
        <textarea id="description" name="description" rows={2} value={form.description} onChange={update}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-mustard" />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.isVeg} onChange={(e) => setForm({ ...form, isVeg: e.target.checked })} />
        Vegetarian
      </label>

      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : item ? "Save changes" : "Add item"}</Button>
      </div>
    </form>
  );
}
