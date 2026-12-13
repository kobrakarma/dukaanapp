"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Icon,
  PageHeader,
  StatusBadge,
  money,
} from "../../../components/ui";

export default function AddProductPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    sku: "",
    name: "",
    price: "",
    details: "",
    cid: "",
    status: "active",
    images: [""],
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const res = await fetch("/api/categories", { cache: "no-store" });
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          setCategories(data.data);
        } else {
          Swal.fire("Error", data.error || "Failed to load categories", "error");
        }
      } catch (err) {
        if (!ignore) {
          Swal.fire(
            "Error",
            err.message || "Failed to load categories",
            "error",
          );
        }
      }
    }

    loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleImageChange(index, e) {
    const images = [...form.images];
    images[index] = e.target.value;
    setForm({ ...form, images });
  }

  function addImage() {
    setForm({ ...form, images: [...form.images, ""] });
  }

  function removeImage(index) {
    if (form.images.length <= 1) return;
    setForm({
      ...form,
      images: form.images.filter((_, i) => i !== index),
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const images = form.images
        .map((url) => url.trim())
        .filter((url) => url.length > 0);

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: form.sku,
          name: form.name,
          price: Number(form.price),
          details: form.details,
          images,
          cid: form.cid,
          status: form.status,
        }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Product added successfully", "success");
        router.push("/dashboard/products");
      } else {
        Swal.fire("Error", data.error || "Failed to add product", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to add product", "error");
    } finally {
      setLoading(false);
    }
  }

  const firstImage = form.images.find((url) => url.trim().length > 0);
  const categoryLabel =
    categories.find((category) => category.id === form.cid)?.name || "Uncategorized";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Add product"
        subtitle="Create a new item for your shop catalogue. You can always fine-tune the details later."
        actions={
          <Link href="/dashboard/products" className="btn-secondary">
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to products
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="card animate-fade-up p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-7">
            <section>
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon name="box" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Basic information
                  </h2>
                  <p className="text-xs text-slate-400">
                    The essentials customers and staff will see
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sku" className="label">
                    SKU
                  </label>
                  <input
                    id="sku"
                    type="text"
                    className="input"
                    value={form.sku}
                    onChange={(e) => setField("sku", e.target.value)}
                    placeholder="e.g. PROD-001"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="name" className="label">
                    Product name
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="input"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="e.g. Cotton kurta"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="price" className="label">
                    Price
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-slate-400">
                      $
                    </span>
                    <input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      className="input pl-8"
                      value={form.price}
                      onChange={(e) => setField("price", e.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="category" className="label">
                    Category
                  </label>
                  <select
                    id="category"
                    className="input"
                    value={form.cid}
                    onChange={(e) => setField("cid", e.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="status" className="label">
                    Status
                  </label>
                  <select
                    id="status"
                    className="input"
                    value={form.status}
                    onChange={(e) => setField("status", e.target.value)}
                  >
                    <option value="active">Active — visible in the catalogue</option>
                    <option value="inactive">Inactive — hidden from sale</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-600">
                  <Icon name="edit" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Description
                  </h2>
                  <p className="text-xs text-slate-400">
                    Optional details like size, colour or material
                  </p>
                </div>
              </div>
              <textarea
                id="details"
                className="input mt-4"
                rows={4}
                value={form.details}
                onChange={(e) => setField("details", e.target.value)}
                placeholder="Write a short description of the product..."
              />
            </section>

            <section className="border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Icon name="image" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Product images
                  </h2>
                  <p className="text-xs text-slate-400">
                    Paste image URLs — the first one becomes the cover
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {form.images.map((url, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Icon
                        name="image"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="url"
                        className="input pl-10"
                        value={url}
                        onChange={(e) => handleImageChange(index, e)}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                    {form.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="icon-btn-danger"
                        aria-label="Remove image"
                        title="Remove"
                      >
                        <Icon name="x" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addImage}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-600"
                >
                  <Icon name="plus" className="h-4 w-4" />
                  Add another image
                </button>
              </div>
            </section>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Icon name="plus" className="h-4 w-4" />
                    Add product
                  </>
                )}
              </button>
              <Link href="/dashboard/products" className="btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Live preview */}
        <div className="animate-fade-up space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Live preview
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Updating
              </span>
            </div>

            <div className="p-4">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-linear-to-br from-slate-100 to-slate-50 ring-1 ring-slate-200 ring-inset">
                {firstImage ? (
                  <img
                    src={firstImage}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                    <Icon name="image" className="h-8 w-8" />
                    <p className="text-xs">Your cover image appears here</p>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {form.name || "Product name"}
                  </p>
                  <StatusBadge status={form.status} />
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {form.sku || "SKU-000"}
                </p>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xl font-bold tracking-tight text-slate-900">
                    {money(form.price)}
                  </span>
                  <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {categoryLabel}
                  </span>
                </div>

                {form.details && (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-500">
                    {form.details}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="card flex items-start gap-3 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Icon name="sparkles" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">Quick tip</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Use a square image with a plain background for the cleanest look
                across your catalogue.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
