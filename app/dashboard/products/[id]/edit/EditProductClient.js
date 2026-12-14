"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  EmptyState,
  Icon,
  PageHeader,
  Skeleton,
  StatusBadge,
  money,
} from "../../../../components/ui";
import ProductImageUploader from "../../../../components/ProductImageUploader";

export default function EditProductClient({ id }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    sku: "",
    name: "",
    price: "",
    quantity: "0",
    lowStockThreshold: "10",
    details: "",
    cid: "",
    status: "active",
    images: [""],
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      try {
        const categoriesRes = await fetch("/api/categories", {
          cache: "no-store",
        });
        const categoriesData = await categoriesRes.json();
        if (!ignore && categoriesData.success) {
          setCategories(categoriesData.data);
        }
      } catch (err) {
        // non-fatal
      }

      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          const p = data.data.find((x) => x._id === id) || null;
          setProduct(p);
          if (p) {
            setForm({
              sku: p.sku || "",
              name: p.name || "",
              price: p.price || "",
              quantity:
                p.quantity !== undefined && p.quantity !== null
                  ? String(p.quantity)
                  : "0",
              lowStockThreshold:
                p.lowStockThreshold !== undefined &&
                p.lowStockThreshold !== null
                  ? String(p.lowStockThreshold)
                  : "10",
              details: p.details || "",
              cid: p.cid || "",
              status: p.status || "active",
              images:
                Array.isArray(p.images) && p.images.length > 0
                  ? [...p.images]
                  : [""],
            });
          }
        } else {
          Swal.fire(
            "Error",
            data.error || "Failed to load product",
            "error",
          );
        }
      } catch (err) {
        if (!ignore) {
          Swal.fire("Error", err.message || "Failed to load product", "error");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [id]);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const images = form.images
        .map((url) => url.trim())
        .filter((url) => url.length > 0);

      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          sku: form.sku,
          name: form.name,
          price: Number(form.price),
          quantity: Number(form.quantity),
          lowStockThreshold: Number(form.lowStockThreshold || 10),
          details: form.details,
          images,
          cid: form.cid,
          status: form.status,
        }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Product updated successfully", "success");
        router.push("/dashboard/products");
        router.refresh();
      } else {
        Swal.fire("Error", data.error || "Failed to update product", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to update product", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this product?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch("/api/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Product deleted successfully", "success");
        router.push("/dashboard/products");
        router.refresh();
      } else {
        Swal.fire("Error", data.error || "Failed to delete product", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to delete product", "error");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Catalogue"
          title="Edit product"
          subtitle="Loading product details..."
        />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="card space-y-5 p-6">
            <Skeleton className="h-5 w-40" />
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              ))}
            </div>
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <div className="card p-4">
            <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
            <Skeleton className="mt-4 h-4 w-2/3" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Catalogue"
          title="Edit product"
          actions={
            <Link href="/dashboard/products" className="btn-secondary">
              <Icon name="arrow-left" className="h-4 w-4" />
              Back to products
            </Link>
          }
        />
        <div className="card">
          <EmptyState
            icon="alert"
            title="Product not found"
            description="This product may have been deleted or the link is out of date."
          >
            <Link href="/dashboard/products" className="btn-primary">
              Back to products
            </Link>
          </EmptyState>
        </div>
      </div>
    );
  }

  const firstImage = form.images.find((url) => url.trim().length > 0);
  const categoryLabel =
    categories.find((category) => category.id === form.cid)?.name ||
    "Uncategorized";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Edit product"
        subtitle={`Updating ${product.name}. Changes are saved when you hit update.`}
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
                <div>
                  <label htmlFor="quantity" className="label">
                    Quantity in stock
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    value={form.quantity}
                    onChange={(e) => setField("quantity", e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="lowStockThreshold" className="label">
                    Low stock alert at
                  </label>
                  <input
                    id="lowStockThreshold"
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    value={form.lowStockThreshold}
                    onChange={(e) =>
                      setField("lowStockThreshold", e.target.value)
                    }
                    placeholder="10"
                  />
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
                    Upload images or paste URLs — the first one becomes the cover
                  </p>
                </div>
              </div>

              <ProductImageUploader
                images={form.images}
                onChange={(images) => setField("images", images)}
                disabled={saving || deleting}
              />
            </section>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex-1"
              >
                {saving ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Icon name="check" className="h-4 w-4" />
                    Update product
                  </>
                )}
              </button>
              <Link href="/dashboard/products" className="btn-secondary">
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="btn-danger"
              >
                {deleting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-rose-200 border-t-rose-500" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Icon name="trash" className="h-4 w-4" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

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

                <p className="mt-2 text-xs font-semibold text-slate-500">
                  {Number(form.quantity) > 0
                    ? `${form.quantity} in stock`
                    : "Out of stock"}
                </p>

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
              <Icon name="alert" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">Careful</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Deleting a product removes it permanently. Consider marking it
                inactive if you may sell it again.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
