"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Avatar,
  Icon,
  PageHeader,
  StatusBadge,
  money,
} from "../../../components/ui";

export default function AddSupplierPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    initialBalance: "",
    note: "",
    status: "active",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          initialBalance:
            form.initialBalance === "" ? 0 : Number(form.initialBalance),
        }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Supplier added successfully", "success");
        router.push("/dashboard/suppliers");
      } else {
        Swal.fire("Error", data.error || "Failed to add supplier", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to add supplier", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Add supplier"
        subtitle="Keep the businesses you buy from close — contacts, balances and history."
        actions={
          <Link href="/dashboard/suppliers" className="btn-secondary">
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to suppliers
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="card animate-fade-up p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-7">
            <section>
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-sky-50 text-sky-600">
                  <Icon name="truck" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Contact details
                  </h2>
                  <p className="text-xs text-slate-400">
                    How to reach this supplier
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="label">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="input"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="Supplier name"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="label">
                    Phone
                  </label>
                  <div className="relative">
                    <Icon
                      name="phone"
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="phone"
                      type="tel"
                      className="input pl-10"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      placeholder="+92 300 1234567"
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="email" className="label">
                    Email <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <Icon
                      name="mail"
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="email"
                      type="email"
                      className="input pl-10"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      placeholder="supplier@example.com"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="address" className="label">
                    Address <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    id="address"
                    className="input"
                    value={form.address}
                    onChange={(e) => setField("address", e.target.value)}
                    placeholder="Supplier address"
                    rows={2}
                  />
                </div>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon name="wallet" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Account settings
                  </h2>
                  <p className="text-xs text-slate-400">
                    Opening balance and availability
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="initialBalance" className="label">
                    Initial balance
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-slate-400">
                      $
                    </span>
                    <input
                      id="initialBalance"
                      type="number"
                      step="0.01"
                      className="input pl-8"
                      value={form.initialBalance}
                      onChange={(e) => setField("initialBalance", e.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>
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
                <div className="sm:col-span-2">
                  <label htmlFor="note" className="label">
                    Note <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    id="note"
                    className="input"
                    value={form.note}
                    onChange={(e) => setField("note", e.target.value)}
                    placeholder="Anything worth remembering about this supplier"
                    rows={2}
                  />
                </div>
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
                    Add supplier
                  </>
                )}
              </button>
              <Link href="/dashboard/suppliers" className="btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>

        <div className="animate-fade-up space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Contact preview
            </p>
            <div className="mt-4 flex flex-col items-center text-center">
              <Avatar
                name={form.name || "?"}
                index={2}
                className="h-16 w-16 text-xl"
              />
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {form.name || "Supplier name"}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {form.email || "email@example.com"}
              </p>
              <div className="mt-2.5">
                <StatusBadge status={form.status} />
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">Phone</span>
                <span className="font-medium text-slate-700">
                  {form.phone || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">Opening balance</span>
                <span className="font-semibold text-slate-800">
                  {money(form.initialBalance)}
                </span>
              </div>
            </div>
          </div>

          <div className="card flex items-start gap-3 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Icon name="sparkles" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">Good to know</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                The opening balance is what you already owe this supplier.
                Purchases recorded later build on top of it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
