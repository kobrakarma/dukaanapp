"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  isLowStock,
  isOutOfStock,
  lowStockThreshold,
  productQuantity,
} from "@/lib/stock";
import {
  Avatar,
  EmptyState,
  Icon,
  PaymentBadge,
  Skeleton,
  StatCard,
  StatusBadge,
  money,
} from "../components/ui";

const emptyData = {
  products: [],
  categories: [],
  customers: [],
  suppliers: [],
  purchases: [],
  sales: [],
};

async function loadCollection(url) {
  const res = await fetch(url, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to load data");
  }
  return data.data || [];
}

export default function Dashboard() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        loadCollection("/api/products"),
        loadCollection("/api/categories"),
        loadCollection("/api/customers"),
        loadCollection("/api/suppliers"),
        loadCollection("/api/purchases"),
        loadCollection("/api/sales"),
      ]);

      if (ignore) return;

      const keys = [
        "products",
        "categories",
        "customers",
        "suppliers",
        "purchases",
        "sales",
      ];
      const next = { ...emptyData };
      let failed = 0;

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          next[keys[index]] = result.value;
        } else {
          failed += 1;
        }
      });

      setData(next);
      if (failed > 0) {
        setError(
          "Some data could not be loaded right now. Try refreshing the dashboard.",
        );
      }
      setLoading(false);
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const {
    products = [],
    categories = [],
    customers = [],
    suppliers = [],
    purchases = [],
    sales = [],
  } = data;

  const activeProducts = products.filter((p) => p.status === "active").length;
  const activeCustomers = customers.filter((c) => c.status === "active").length;
  const activeSuppliers = suppliers.filter((s) => s.status === "active").length;
  const totalPurchaseValue = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.total || 0),
    0,
  );
  const pendingPayments = purchases.filter(
    (purchase) => purchase.paymentStatus !== "paid",
  ).length;
  const totalSalesValue = sales.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0,
  );
  const paidSalesValue = sales
    .filter((sale) => sale.paymentStatus === "paid")
    .reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const openSalesPayments = sales.filter(
    (sale) => sale.paymentStatus !== "paid",
  ).length;

  const recentSales = [...sales]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime(),
    )
    .slice(0, 3);

  const recentProducts = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime(),
    )
    .slice(0, 5);

  const lowStockProducts = products
    .filter((product) => product.status === "active" && isLowStock(product))
    .sort((a, b) => productQuantity(a) - productQuantity(b));
  const outOfStockCount = lowStockProducts.filter(isOutOfStock).length;

  const categoryTotals = categories
    .map((category) => ({
      ...category,
      count: products.filter((product) => product.cid === category.id).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const maxCategoryCount = Math.max(
    1,
    ...categoryTotals.map((category) => category.count),
  );

  function categoryName(cid) {
    return categories.find((category) => category.id === cid)?.name || cid;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2">
            <Icon name="alert" className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 sm:ml-auto"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && lowStockProducts.length > 0 && (
        <section className="animate-fade-up rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-amber-600 shadow-sm">
                <Icon name="alert" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-amber-900">
                  Low stock alert
                </h2>
                <p className="mt-0.5 text-xs text-amber-700">
                  {lowStockProducts.length} product
                  {lowStockProducts.length === 1 ? "" : "s"} need attention
                  {outOfStockCount > 0
                    ? ` · ${outOfStockCount} out of stock`
                    : ""}
                  .
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 transition hover:text-amber-950"
            >
              Manage inventory
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {lowStockProducts.slice(0, 6).map((product) => (
              <Link
                key={product._id}
                href={`/dashboard/products/${product._id}/edit`}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white/70 px-3 py-2.5 transition hover:border-amber-300 hover:bg-white"
              >
                <span className="min-w-0 truncate text-xs font-semibold text-slate-800">
                  {product.name}
                </span>
                <span
                  className={`shrink-0 text-[11px] font-bold ${
                    isOutOfStock(product) ? "text-rose-600" : "text-amber-700"
                  }`}
                >
                  {isOutOfStock(product)
                    ? "Out of stock"
                    : `${productQuantity(product)} left · alert ${lowStockThreshold(product)}`}
                </span>
              </Link>
            ))}
          </div>
          {lowStockProducts.length > 6 && (
            <p className="mt-3 text-[11px] text-amber-700">
              +{lowStockProducts.length - 6} more products below their alert
              level
            </p>
          )}
        </section>
      )}

      {/* Hero */}
      <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-indigo-200">
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              Welcome back, Admin
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Here is the pulse of{" "}
              <span className="bg-linear-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                your dukaan.
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300">
              Keep an eye on inventory, ring up sales, stay close to your people
              and never lose track of a purchase — all from one calm workspace.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard/sales/add"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-950/20 transition hover:bg-indigo-50 active:scale-[.98]"
              >
                <Icon name="plus" className="h-4 w-4" />
                New sale
              </Link>
              <Link
                href="/dashboard/products/add"
                className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-[.98]"
              >
                <Icon name="box" className="h-4 w-4" />
                Add product
              </Link>
              <Link
                href="/dashboard/purchases/add"
                className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-[.98]"
              >
                <Icon name="cart" className="h-4 w-4" />
                New purchase
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[330px]">
            <div className="glass rounded-2xl p-4">
              <p className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                <Icon name="box" className="h-3.5 w-3.5" />
                Active catalogue
              </p>
              <p className="mt-2 text-2xl font-bold">
                {loading ? "—" : activeProducts}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                of {loading ? "—" : products.length} products
              </p>
            </div>
            <div className="glass rounded-2xl p-4">
              <p className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                <Icon name="wallet" className="h-3.5 w-3.5" />
                Purchases
              </p>
              <p className="mt-2 text-2xl font-bold">
                {loading ? "—" : money(totalPurchaseValue)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {loading ? "—" : pendingPayments} pending payment
                {pendingPayments === 1 ? "" : "s"}
              </p>
            </div>
            <div className="glass col-span-2 flex items-center justify-between rounded-2xl p-4">
              <div>
                <p className="text-[11px] font-medium text-slate-400">
                  Your network
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {loading
                    ? "Loading…"
                    : `${customers.length} customers · ${suppliers.length} suppliers`}
                </p>
              </div>
              <div className="flex -space-x-2">
                {[...customers.slice(0, 3)].map((customer, index) => (
                  <Avatar
                    key={customer._id || index}
                    name={customer.name}
                    index={index}
                    className="h-8 w-8 border-2 border-slate-950 text-[10px]"
                  />
                ))}
                {customers.length === 0 && (
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-slate-950 bg-white/10 text-slate-400">
                    <Icon name="users" className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-3 h-8 w-16" />
                <Skeleton className="mt-2 h-3 w-20" />
              </div>
            ))
          : (
              <>
                <StatCard
                  label="Products"
                  value={products.length}
                  hint={`${activeProducts} active · ${lowStockProducts.length} low stock`}
                  icon="box"
                  tone="indigo"
                  delay={0}
                />
                <StatCard
                  label="Customers"
                  value={customers.length}
                  hint={`${activeCustomers} active accounts`}
                  icon="users"
                  tone="emerald"
                  delay={60}
                />
                <StatCard
                  label="Suppliers"
                  value={suppliers.length}
                  hint={`${activeSuppliers} active partners`}
                  icon="truck"
                  tone="amber"
                  delay={120}
                />
                <StatCard
                  label="Sales revenue"
                  value={money(totalSalesValue)}
                  hint={`${
                    loading ? "—" : money(paidSalesValue)
                  } paid · ${openSalesPayments} open`}
                  icon="trending-up"
                  tone="violet"
                  delay={180}
                />
              </>
            )}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent products */}
        <section className="card animate-fade-up overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent products
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Your latest additions to the catalogue
              </p>
            </div>
            <Link
              href="/dashboard/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
            >
              View all
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4 p-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-2/5" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : recentProducts.length === 0 ? (
            <EmptyState
              icon="box"
              title="No products yet"
              description="Add your first product and it will appear here with its price, category and status."
            >
              <Link
                href="/dashboard/products/add"
                className="btn-primary"
              >
                <Icon name="plus" className="h-4 w-4" />
                Add product
              </Link>
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProducts.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          {product.images && product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt=""
                              className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200"
                            />
                          ) : (
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-linear-to-br from-slate-100 to-slate-50 text-slate-400 ring-1 ring-slate-200 ring-inset">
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
                      <td className="text-sm text-slate-500">
                        {categoryName(product.cid)}
                      </td>
                      <td className="text-sm font-semibold text-slate-800">
                        {money(product.price)}
                      </td>
                      <td>
                        <StatusBadge status={product.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          {/* Quick actions */}
          <section className="card animate-fade-up p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Quick actions
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Jump straight into everyday tasks
            </p>
            <div className="mt-4 space-y-1.5">
              {[
                {
                  href: "/dashboard/sales/add",
                  label: "Record a sale",
                  icon: "receipt",
                  tone: "bg-emerald-50 text-emerald-600",
                },
                {
                  href: "/dashboard/products/add",
                  label: "Add a product",
                  icon: "box",
                  tone: "bg-indigo-50 text-indigo-600",
                },
                {
                  href: "/dashboard/purchases/add",
                  label: "Record a purchase",
                  icon: "cart",
                  tone: "bg-amber-50 text-amber-600",
                },
                {
                  href: "/dashboard/customers/add",
                  label: "Add a customer",
                  icon: "users",
                  tone: "bg-sky-50 text-sky-600",
                },
                {
                  href: "/dashboard/suppliers/add",
                  label: "Add a supplier",
                  icon: "truck",
                  tone: "bg-violet-50 text-violet-600",
                },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50"
                >
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${action.tone}`}
                  >
                    <Icon name={action.icon} className="h-4 w-4" />
                  </span>
                  <span className="flex-1 text-sm font-medium text-slate-700">
                    {action.label}
                  </span>
                  <Icon
                    name="chevron-right"
                    className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
                  />
                </Link>
              ))}
            </div>
          </section>

          {/* Recent sales */}
          <section className="card animate-fade-up p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recent sales
              </h2>
              <Link
                href="/dashboard/sales"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                ))}
              </div>
            ) : recentSales.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
                <p className="text-sm text-slate-400">No sales yet.</p>
                <Link
                  href="/dashboard/sales/add"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <Icon name="plus" className="h-3.5 w-3.5" />
                  Record your first sale
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-1">
                {recentSales.map((sale, index) => (
                  <Link
                    key={sale._id || index}
                    href="/dashboard/sales"
                    className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50"
                  >
                    <Avatar
                      name={sale.customer || "Walk-in"}
                      index={index}
                      className="h-9 w-9 text-[11px]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-700">
                        {sale.customer || "Walk-in customer"}
                      </p>
                      <p className="truncate font-mono text-[11px] text-slate-400">
                        {sale.saleNo}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-800">
                        {money(sale.total)}
                      </p>
                      <div className="mt-0.5 flex justify-end">
                        <PaymentBadge status={sale.paymentStatus} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Categories */}
          <section className="card animate-fade-up p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Categories
              </h2>
              <Link
                href="/dashboard/categories"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Manage
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                ))}
              </div>
            ) : categoryTotals.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
                No categories yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {categoryTotals.map((category, index) => (
                  <div key={category.id || index}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-slate-700">
                        {category.name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {category.count} item{category.count === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500"
                        style={{
                          width: `${Math.max(
                            6,
                            (category.count / maxCategoryCount) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
