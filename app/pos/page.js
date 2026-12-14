"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon, Logo, money } from "../components/ui";
import { isLowStock, productQuantity } from "@/lib/stock";
import ThermalReceipt from "./ThermalReceipt";

const WALK_IN = "Walk-in Customer";

function ProductCard({ product, category, onAdd }) {
  const available = productQuantity(product);
  const outOfStock = available <= 0;
  const low = !outOfStock && isLowStock(product);

  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      disabled={outOfStock}
      className={`group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none ${
        outOfStock
          ? "cursor-not-allowed opacity-60"
          : "hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon name="box" className="h-4 w-4" />
        </span>
        <span className="max-w-[60%] truncate rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
          {category}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm font-semibold text-slate-900">
        {product.name}
      </p>
      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
        {product.sku || "NO SKU"}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={`inline-flex rounded-full px-2 py-1 text-[10px] font-bold ${
            outOfStock
              ? "bg-rose-50 text-rose-600"
              : low
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {outOfStock ? "Out of stock" : `${available} available`}
        </span>
        {low && <span className="text-[10px] font-semibold text-amber-600">Low</span>}
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="text-lg font-bold tracking-tight text-slate-900">
          {money(product.price)}
        </span>
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
            outOfStock ? "text-slate-400" : "text-indigo-600 opacity-0 group-hover:opacity-100"
          }`}
        >
          <Icon name={outOfStock ? "x" : "plus"} className="h-4 w-4" />
          {outOfStock ? "Unavailable" : "Add"}
        </span>
      </div>
    </button>
  );
}

function CartItem({ item, index, onQtyChange, onRemove }) {
  const atLimit = item.qty >= item.available;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {item.name}
          </p>
          <p className="text-[11px] text-slate-400">
            {money(item.price)} each
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="icon-btn-danger"
          aria-label={`Remove ${item.name}`}
          title="Remove item"
        >
          <Icon name="x" className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onQtyChange(index, -1)}
            disabled={item.qty <= 1}
            className="icon-btn"
            aria-label={`Decrease quantity of ${item.name}`}
            title="Decrease quantity"
          >
            <Icon name="minus" className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-bold text-slate-800">
            {item.qty}
          </span>
          <button
            type="button"
            onClick={() => onQtyChange(index, 1)}
            disabled={atLimit}
            className="icon-btn"
            aria-label={`Increase quantity of ${item.name}`}
            title={atLimit ? "No more stock" : "Increase quantity"}
          >
            <Icon name="plus" className="h-4 w-4" />
          </button>
        </div>
        <div className="text-right">
          <span className="block text-sm font-bold text-slate-900">
            {money(item.qty * item.price)}
          </span>
          {atLimit && (
            <span className="text-[10px] font-semibold text-amber-600">
              Max {item.available}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfirmPaymentModal({
  customer,
  itemCount,
  total,
  amount,
  change,
  processing,
  error,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="pos-modal-overlay fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-payment-title"
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Icon name="receipt" className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="confirm-payment-title"
              className="text-lg font-bold text-slate-900"
            >
              Confirm payment
            </h2>
            <p className="text-xs text-slate-400">
              Review this sale before recording it.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">Customer</span>
            <span className="font-semibold text-slate-800">{customer}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">Items</span>
            <span className="font-semibold text-slate-800">{itemCount}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">Total</span>
            <span className="font-semibold text-slate-800">{money(total)}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">Amount received</span>
            <span className="font-semibold text-slate-800">{money(amount)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-2.5">
            <span className="text-slate-400">Change</span>
            <span className="font-bold text-emerald-600">{money(change)}</span>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary flex-1"
            disabled={processing}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={processing}
            className="btn-primary flex-1"
          >
            {processing ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Saving...
              </>
            ) : (
              <>
                <Icon name="check" className="h-4 w-4" />
                Confirm payment
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReceiptModal({ onPrint, onDone }) {
  return (
    <div className="pos-modal-overlay fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <Icon name="check" className="h-5 w-5" />
          </span>
          <div>
            <h2 id="receipt-title" className="text-lg font-bold text-slate-900">
              Payment complete
            </h2>
            <p className="text-xs text-slate-400">
              Print an 80 mm slip for the customer.
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onPrint} className="btn-primary flex-1">
            <Icon name="printer" className="h-4 w-4" />
            Print slip
          </button>
          <button type="button" onClick={onDone} className="btn-secondary">
            New sale
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PosPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryId, setCategoryId] = useState("");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [productsRes, categoriesRes, customersRes] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/customers", { cache: "no-store" }),
        ]);

        const [productsData, categoriesData, customersData] = await Promise.all([
          productsRes.json(),
          categoriesRes.json(),
          customersRes.json(),
        ]);

        if (ignore) return;

        if (productsData.success) {
          const freshProducts = productsData.data;
          setProducts(freshProducts);
          setCart((previous) =>
            previous.map((item) => {
              const fresh = freshProducts.find(
                (product) => product._id === item.productId,
              );
              return fresh
                ? { ...item, available: productQuantity(fresh) }
                : item;
            }),
          );
        }
        if (categoriesData.success) setCategories(categoriesData.data);
        if (customersData.success) setCustomers(customersData.data);

        if (!productsData.success) {
          setError(productsData.error || "Failed to load products");
        }
      } catch (err) {
        if (!ignore) setError(err.message || "Failed to load POS data");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  const categoryName = (cid) => categoryNames.get(cid) || "Uncategorized";

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      if (product.status === "inactive") return false;
      if (categoryId && product.cid !== categoryId) return false;
      if (!query) return true;

      return [product.name, product.sku, categoryNames.get(product.cid)]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [products, categoryNames, categoryId, search]);

  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const amountValue = Number.parseFloat(amount) || 0;
  const short = Math.max(total - amountValue, 0);
  const change = Math.max(amountValue - total, 0);
  const canPay =
    cart.length > 0 &&
    cart.every((item) => item.qty <= item.available) &&
    amount.trim() !== "" &&
    amountValue >= total &&
    !processing;

  const selectedCustomer = customers.find((customer) => customer._id === customerId);
  const customerLabel = selectedCustomer?.name || WALK_IN;

  function addToCart(product) {
    const available = productQuantity(product);
    if (available <= 0) return;

    setCart((previous) => {
      const existing = previous.find((item) => item.productId === product._id);
      if (existing) {
        return previous.map((item) =>
          item.productId === product._id
            ? {
                ...item,
                available,
                qty: Math.min(item.qty + 1, available),
              }
            : item,
        );
      }

      return [
        ...previous,
        {
          productId: product._id,
          name: product.name,
          price: Number(product.price || 0),
          available,
          qty: 1,
        },
      ];
    });
  }

  function changeQty(index, delta) {
    setCart((previous) =>
      previous
        .map((item, i) =>
          i === index
            ? {
                ...item,
                qty: Math.max(1, Math.min(item.available, item.qty + delta)),
              }
            : item,
        )
        .filter((item) => item.qty > 0),
    );
  }

  function removeFromCart(index) {
    setCart((previous) => previous.filter((_, i) => i !== index));
  }

  function clearFilters() {
    setCategoryId("");
    setSearch("");
  }

  function resetSale() {
    setCart([]);
    setAmount("");
    setCustomerId("");
    setError("");
  }

  function openConfirm() {
    if (!canPay) return;
    setError("");
    setConfirming(true);
  }

  async function confirmPayment() {
    setProcessing(true);
    setError("");

    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: customerLabel,
          customerId: customerId || null,
          items: cart.map((item) => ({
            productId: item.productId,
            name: item.name,
            qty: item.qty,
            price: item.price,
          })),
          total,
          paymentStatus: "paid",
          status: "active",
          note: "POS counter sale",
        }),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to record payment");
      }

      setReceipt({
        saleNo: data.data.saleNo,
        customer: customerLabel,
        items: cart.map((item) => ({ ...item })),
        total,
        amount: amountValue,
        change,
        createdAt: data.data.createdAt,
      });

      setProducts((previous) =>
        previous.map((product) => {
          const sold = cart.find((item) => item.productId === product._id);
          if (!sold) return product;
          return {
            ...product,
            quantity: Math.max(productQuantity(product) - sold.qty, 0),
          };
        }),
      );

      setConfirming(false);
      resetSale();
    } catch (err) {
      setError(err.message || "Failed to record payment");
    } finally {
      setProcessing(false);
    }
  }

  function printReceipt() {
    window.print();
  }

  return (
    <>
      <div className="pos-screen flex h-dvh min-h-screen flex-col overflow-hidden bg-[#f5f6fb]">
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6">
          <Link href="/dashboard" className="btn-secondary px-3 py-2.5">
            <Icon name="arrow-left" className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </Link>

          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="btn-secondary px-3 py-2.5"
            title="Refresh products"
          >
            <Icon name="refresh" className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <Logo />

          <span className="ml-2 hidden rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 md:inline-flex">
            Point of sale
          </span>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Store online
            </span>
            <form action="/api/logout" method="POST">
              <button type="submit" className="btn-secondary px-3 py-2.5">
                <Icon name="logout" className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </form>
          </div>
        </header>

        <main className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_380px] lg:overflow-hidden">
          <section className="flex min-h-[60vh] flex-col p-4 sm:p-5 lg:min-h-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Icon
                  name="search"
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  className="input pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products or SKU..."
                />
              </div>

              <select
                className="input sm:w-56"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="">All categories</option>
                {categories
                  .filter((category) => category.status !== "inactive")
                  .map((category) => (
                    <option key={category._id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="btn-secondary"
              >
                <Icon name="x" className="h-4 w-4" />
                Clear filter
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Products
              </p>
              <p className="text-[11px] text-slate-400">
                {filteredProducts.length} products · tap a card to add
              </p>
            </div>

            {error && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            <div className="mt-3 min-h-0 flex-1 lg:overflow-y-auto">
              {loading ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
                    />
                  ))}
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      category={categoryName(product.cid)}
                      onAdd={addToCart}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid h-full min-h-48 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white/60">
                  <div className="text-center">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-400">
                      <Icon name="search" className="h-5 w-5" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No products found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try another search or clear the filter.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <aside className="flex min-h-[70vh] flex-col border-t border-slate-200 bg-white lg:min-h-0 lg:border-t-0 lg:border-l">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Current cart
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {totalQty} item{totalQty === 1 ? "" : "s"} selected
                </p>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs font-semibold text-rose-500 transition hover:text-rose-700"
                >
                  Clear cart
                </button>
              )}
            </div>

            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="grid h-full min-h-40 place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 text-center">
                  <div>
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-white text-slate-400 shadow-sm">
                      <Icon name="cart" className="h-5 w-5" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      Cart is empty
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Tap a product card to start a sale.
                    </p>
                  </div>
                </div>
              ) : (
                cart.map((item, index) => (
                  <CartItem
                    key={item.productId}
                    item={item}
                    index={index}
                    onQtyChange={changeQty}
                    onRemove={removeFromCart}
                  />
                ))
              )}
            </div>

            <div className="shrink-0 space-y-3 border-t border-slate-100 bg-white p-4">
              <div>
                <label htmlFor="pos-customer" className="label">
                  Customer
                </label>
                <div className="relative">
                  <Icon
                    name="user"
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    id="pos-customer"
                    className="input pl-10"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                  >
                    <option value="">{WALK_IN}</option>
                    {customers.map((customer) => (
                      <option key={customer._id} value={customer._id}>
                        {customer.name}
                        {customer.phone ? ` — ${customer.phone}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end justify-between gap-3">
                <span className="text-sm text-slate-500">Total</span>
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  {money(total)}
                </span>
              </div>

              <div>
                <label htmlFor="pos-amount" className="label">
                  Amount received
                </label>
                <input
                  id="pos-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  className="input text-base font-semibold"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Change</span>
                {amount.trim() === "" ? (
                  <span className="font-semibold text-slate-400">Enter amount</span>
                ) : short > 0 ? (
                  <span className="font-semibold text-rose-600">
                    Short by {money(short)}
                  </span>
                ) : change > 0 ? (
                  <span className="font-semibold text-emerald-600">
                    {money(change)}
                  </span>
                ) : (
                  <span className="font-semibold text-emerald-600">
                    Exact amount
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={openConfirm}
                disabled={!canPay}
                className="btn-primary w-full"
              >
                <Icon name="check" className="h-4 w-4" />
                Pay now
              </button>
            </div>
          </aside>
        </main>
      </div>

      {confirming && (
        <ConfirmPaymentModal
          customer={customerLabel}
          itemCount={totalQty}
          total={total}
          amount={amountValue}
          change={change}
          processing={processing}
          error={error}
          onCancel={() => {
            setConfirming(false);
            setError("");
          }}
          onConfirm={confirmPayment}
        />
      )}

      {receipt && (
        <>
          <ReceiptModal onPrint={printReceipt} onDone={() => setReceipt(null)} />
          <ThermalReceipt receipt={receipt} />
        </>
      )}
    </>
  );
}
