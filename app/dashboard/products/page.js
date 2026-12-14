"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Link from "next/link";
import {
  isLowStock,
  isOutOfStock,
  lowStockThreshold,
  productQuantity,
} from "@/lib/stock";
import {
  EmptyState,
  Icon,
  PageHeader,
  SearchInput,
  StatusBadge,
  TableSkeleton,
  money,
} from "../../components/ui";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rowLoading, setRowLoading] = useState({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      } else {
        Swal.fire("Error", data.error || "Failed to load products", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      // categories are optional for display
    }
  }

  function categoryName(cid) {
    const cat = categories.find((c) => c.id === cid);
    return cat ? cat.name : cid;
  }

  async function handleDelete(productId) {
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

    setRowLoading({ [productId]: true });

    try {
      const res = await fetch("/api/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Product deleted successfully", "success");
        fetchProducts();
      } else {
        Swal.fire("Error", data.error || "Failed to delete product", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to delete product", "error");
    } finally {
      setRowLoading({});
    }
  }

  const activeCount = products.filter((p) => p.status === "active").length;
  const lowStockCount = products.filter(
    (product) => product.status === "active" && isLowStock(product),
  ).length;
  const search = query.trim().toLowerCase();
  const filtered = products.filter((product) => {
    if (!search) return true;
    return (
      product.name?.toLowerCase().includes(search) ||
      product.sku?.toLowerCase().includes(search) ||
      categoryName(product.cid)?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        subtitle={`${products.length} products · ${activeCount} active · ${lowStockCount} low stock.`}
        actions={
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchProducts}
              disabled={loading}
              className="btn-secondary"
            >
              <Icon name="refresh" className="h-4 w-4" />
              Refresh
            </button>
            <Link href="/dashboard/products/add" className="btn-primary">
              <Icon name="plus" className="h-4 w-4" />
              Add product
            </Link>
          </div>
        }
      />

      <div className="card animate-fade-up overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              Product list
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
              {filtered.length}
            </span>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search name, SKU or category..."
          />
        </div>

        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          products.length === 0 ? (
            <EmptyState
              icon="box"
              title="Your catalogue is empty"
              description="Add your first product to start tracking prices, categories and stock details."
            >
              <Link href="/dashboard/products/add" className="btn-primary">
                <Icon name="plus" className="h-4 w-4" />
                Add product
              </Link>
            </EmptyState>
          ) : (
            <EmptyState
              icon="search"
              title="No products match your search"
              description={`Nothing found for “${query}”. Try a different name, SKU or category.`}
            >
              <button
                type="button"
                onClick={() => setQuery("")}
                className="btn-secondary"
              >
                Clear search
              </button>
            </EmptyState>
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {product.images && product.images[0] ? (
                          <div className="relative shrink-0">
                            <img
                              src={product.images[0]}
                              alt=""
                              className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200"
                            />
                            {product.images.length > 1 && (
                              <span className="absolute -right-1.5 -bottom-1.5 rounded-full bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                +{product.images.length - 1}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-slate-100 to-slate-50 text-slate-400 ring-1 ring-slate-200 ring-inset">
                            <Icon name="image" className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {product.name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {product.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {categoryName(product.cid) || "—"}
                      </span>
                    </td>
                    <td className="text-sm font-semibold text-slate-800">
                      {money(product.price)}
                    </td>
                    <td>
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          isOutOfStock(product)
                            ? "bg-rose-50 text-rose-600"
                            : isLowStock(product)
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isOutOfStock(product)
                          ? "Out of stock"
                          : `${productQuantity(product)} in stock`}
                      </span>
                      {isLowStock(product) && !isOutOfStock(product) && (
                        <p className="mt-1 text-[10px] text-slate-400">
                          Alerts at {lowStockThreshold(product)}
                        </p>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={product.status} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/products/${product._id}/edit`}
                          aria-label={`Edit ${product.name}`}
                          title="Edit"
                          className="icon-btn"
                        >
                          <Icon name="edit" className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          disabled={rowLoading[product._id]}
                          aria-label={`Delete ${product.name}`}
                          title="Delete"
                          className="icon-btn-danger"
                        >
                          {rowLoading[product._id] ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-rose-200 border-t-rose-500" />
                          ) : (
                            <Icon name="trash" className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
