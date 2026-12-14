"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { productQuantity } from "@/lib/stock";
import {
  Icon,
  PageHeader,
  PaymentBadge,
  money,
} from "../../../components/ui";

const emptyItem = { productId: "", qty: 1, price: "" };

export default function AddSalePage() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    saleNo: "",
    customerId: "",
    paymentStatus: "paid",
    status: "active",
    note: "",
  });
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [productsRes, customersRes] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/customers", { cache: "no-store" }),
        ]);

        const productsData = await productsRes.json();
        const customersData = await customersRes.json();

        if (ignore) return;

        if (productsData.success) {
          setProducts(productsData.data);
        } else {
          Swal.fire(
            "Error",
            productsData.error || "Failed to load products",
            "error",
          );
        }

        if (customersData.success) {
          setCustomers(customersData.data);
        }
      } catch (err) {
        if (!ignore) {
          Swal.fire("Error", err.message || "Failed to load data", "error");
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function setItem(index, field, value) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function handleProductChange(index, productId) {
    const product = products.find((p) => p._id === productId);
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              productId,
              price: product ? String(product.price ?? "") : item.price,
            }
          : item,
      ),
    );
  }

  function addItem() {
    setItems((prev) => [...prev, { ...emptyItem }]);
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const total = items.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0),
    0,
  );
  const totalQty = items.reduce(
    (sum, item) => sum + Number(item.qty || 0),
    0,
  );
  const selectedCustomer = customers.find((c) => c._id === form.customerId);
  const customerLabel = selectedCustomer ? selectedCustomer.name : "Walk-in customer";

  async function handleSubmit(e) {
    e.preventDefault();

    const cleanItems = items
      .filter((item) => item.productId)
      .map((item) => ({
        productId: item.productId,
        name: products.find((p) => p._id === item.productId)?.name || "",
        qty: Number(item.qty),
        price: Number(item.price),
      }));

    if (cleanItems.length === 0) {
      Swal.fire("Error", "Select at least one product", "error");
      return;
    }

    const overStock = cleanItems.find((item) => {
      const product = products.find((p) => p._id === item.productId);
      return Number(item.qty) > productQuantity(product);
    });
    if (overStock) {
      Swal.fire(
        "Error",
        `Not enough stock for ${overStock.name || "the selected product"}`,
        "error",
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          saleNo: form.saleNo,
          customer: customerLabel,
          customerId: form.customerId || null,
          items: cleanItems,
          total,
          paymentStatus: form.paymentStatus,
          status: form.status,
          note: form.note,
        }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Sale recorded successfully", "success");
        router.push("/dashboard/sales");
      } else {
        Swal.fire("Error", data.error || "Failed to record sale", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to record sale", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store"
        title="New sale"
        subtitle="Ring up a counter sale, pick the customer and keep your revenue up to date."
        actions={
          <Link href="/dashboard/sales" className="btn-secondary">
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to sales
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="card animate-fade-up p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-7">
            <section>
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon name="receipt" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Sale details
                  </h2>
                  <p className="text-xs text-slate-400">
                    Identify the sale and who it is for
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="saleNo" className="label">
                    Sale number
                  </label>
                  <input
                    id="saleNo"
                    type="text"
                    className="input"
                    value={form.saleNo}
                    onChange={(e) => setField("saleNo", e.target.value)}
                    placeholder="Auto-generated if left empty"
                  />
                </div>
                <div>
                  <label htmlFor="customer" className="label">
                    Customer
                  </label>
                  <div className="relative">
                    <Icon
                      name="user"
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      id="customer"
                      className="input pl-10"
                      value={form.customerId}
                      onChange={(e) => setField("customerId", e.target.value)}
                    >
                      <option value="">Walk-in customer</option>
                      {customers.map((customer) => (
                        <option key={customer._id} value={customer._id}>
                          {customer.name}
                          {customer.phone ? ` — ${customer.phone}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="paymentStatus" className="label">
                    Payment status
                  </label>
                  <select
                    id="paymentStatus"
                    className="input"
                    value={form.paymentStatus}
                    onChange={(e) => setField("paymentStatus", e.target.value)}
                  >
                    <option value="paid">Paid</option>
                    <option value="partial">Partial</option>
                    <option value="unpaid">Unpaid</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="status" className="label">
                    Status
                  </label>
                  <select
                    id="status"
                    className="input"
                    value={form.status}
                    onChange={(e) => setField("status", e.target.value)}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Icon name="box" className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Line items
                    </h2>
                    <p className="text-xs text-slate-400">
                      Pick the products in this sale
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                  {items.length} item{items.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {items.map((item, index) => {
                  const lineTotal =
                    Number(item.qty || 0) * Number(item.price || 0);
                  const selectedProduct = products.find(
                    (product) => product._id === item.productId,
                  );
                  const available = productQuantity(selectedProduct);

                  return (
                    <div
                      key={index}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between px-1">
                        <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          Item {index + 1}
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                          {money(lineTotal)}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                        <div className="md:col-span-5">
                          <label className="mb-1 block text-xs font-medium text-slate-500">
                            Product
                          </label>
                          <select
                            className="input py-2"
                            value={item.productId}
                            onChange={(e) =>
                              handleProductChange(index, e.target.value)
                            }
                            required
                          >
                            <option value="">Select product</option>
                            {products.map((product) => (
                              <option key={product._id} value={product._id}>
                                {product.name} ({product.sku}) —{" "}
                                {productQuantity(product)} in stock
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="mb-1 block text-xs font-medium text-slate-500">
                            Qty
                          </label>
                          <input
                            type="number"
                            min="1"
                            max={item.productId ? available : undefined}
                            className="input py-2"
                            value={item.qty}
                            onChange={(e) =>
                              setItem(index, "qty", e.target.value)
                            }
                            required
                          />
                          {item.productId && (
                            <p className="mt-1 text-[10px] text-slate-400">
                              {available} available
                            </p>
                          )}
                        </div>
                        <div className="md:col-span-3">
                          <label className="mb-1 block text-xs font-medium text-slate-500">
                            Unit price
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="input py-2"
                            value={item.price}
                            onChange={(e) =>
                              setItem(index, "price", e.target.value)
                            }
                            placeholder="0.00"
                            required
                          />
                        </div>
                        <div className="flex items-end md:col-span-2">
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            disabled={items.length <= 1}
                            aria-label={`Remove item ${index + 1}`}
                            title="Remove item"
                            className="flex h-[42px] w-full items-center justify-center rounded-xl border border-rose-200 bg-white text-rose-500 transition hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={addItem}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-600"
                >
                  <Icon name="plus" className="h-4 w-4" />
                  Add another item
                </button>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-6">
              <label htmlFor="note" className="label">
                Note <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="note"
                className="input"
                value={form.note}
                onChange={(e) => setField("note", e.target.value)}
                placeholder="Anything worth remembering about this sale"
                rows={2}
              />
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
                    Recording...
                  </>
                ) : (
                  <>
                    <Icon name="check" className="h-4 w-4" />
                    Record sale
                  </>
                )}
              </button>
              <Link href="/dashboard/sales" className="btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Summary */}
        <div className="animate-fade-up space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="card overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Sale summary
              </p>
            </div>
            <div className="p-5">
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400">Items</span>
                  <span className="font-medium text-slate-700">
                    {items.filter((item) => item.productId).length}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400">Total quantity</span>
                  <span className="font-medium text-slate-700">{totalQty}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400">Customer</span>
                  <span className="max-w-[10rem] truncate font-medium text-slate-700">
                    {customerLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400">Payment</span>
                  <PaymentBadge status={form.paymentStatus} />
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
                <span className="text-sm text-slate-500">Total</span>
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  {money(total)}
                </span>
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
                Unit prices are filled from your catalogue automatically. Leave
                the sale number empty and Dukaan will generate one for you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
