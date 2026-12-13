"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Link from "next/link";
import {
  EmptyState,
  Icon,
  PageHeader,
  PaymentBadge,
  SearchInput,
  StatCard,
  StatusBadge,
  TableSkeleton,
  money,
} from "../../components/ui";

export default function SalesPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rowLoading, setRowLoading] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadSales() {
      try {
        const res = await fetch("/api/sales", { cache: "no-store" });
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          setSales(data.data);
        } else {
          Swal.fire("Error", data.error || "Failed to load sales", "error");
        }
      } catch (err) {
        if (!ignore) {
          Swal.fire("Error", err.message || "Failed to load sales", "error");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadSales();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  async function handleDelete(saleId) {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this sale?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    setRowLoading({ [saleId]: true });

    try {
      const res = await fetch(`/api/sales/${saleId}`, { method: "DELETE" });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Sale deleted successfully", "success");
        setLoading(true);
        setRefreshKey((key) => key + 1);
      } else {
        Swal.fire("Error", data.error || "Failed to delete sale", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to delete sale", "error");
    } finally {
      setRowLoading({});
    }
  }

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0,
  );
  const paidRevenue = sales
    .filter((sale) => sale.paymentStatus === "paid")
    .reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const pendingPayments = sales.filter(
    (sale) => sale.paymentStatus !== "paid",
  );
  const pendingValue = pendingPayments.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0,
  );
  const unitsSold = sales.reduce(
    (sum, sale) =>
      sum + (sale.items || []).reduce((qty, item) => qty + Number(item.qty || 0), 0),
    0,
  );

  const search = query.trim().toLowerCase();
  const filtered = sales.filter((sale) => {
    if (!search) return true;
    return (
      sale.saleNo?.toLowerCase().includes(search) ||
      sale.customer?.toLowerCase().includes(search) ||
      (sale.items || []).some((item) =>
        (item.name || item.productId?.name || "").toLowerCase().includes(search),
      )
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store"
        title="Sales"
        subtitle="Every counter sale in one clear ledger — revenue, customers and payments at a glance."
        actions={
          <Link href="/dashboard/sales/add" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            New sale
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total revenue"
          value={money(totalRevenue)}
          hint={`${money(paidRevenue)} already collected`}
          icon="trending-up"
          tone="emerald"
        />
        <StatCard
          label="Open payments"
          value={pendingPayments.length}
          hint={`${money(pendingValue)} still outstanding`}
          icon="clock"
          tone="amber"
          delay={60}
        />
        <StatCard
          label="Units sold"
          value={unitsSold}
          hint={`Across ${sales.length} sale${sales.length === 1 ? "" : "s"}`}
          icon="receipt"
          tone="indigo"
          delay={120}
        />
      </div>

      <div className="card animate-fade-up overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              Sale list
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
              {filtered.length}
            </span>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search sale no, customer or item..."
          />
        </div>

        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          sales.length === 0 ? (
            <EmptyState
              icon="receipt"
              title="No sales recorded"
              description="Record your first sale to start tracking revenue, customers and payments."
            >
              <Link href="/dashboard/sales/add" className="btn-primary">
                <Icon name="plus" className="h-4 w-4" />
                New sale
              </Link>
            </EmptyState>
          ) : (
            <EmptyState
              icon="search"
              title="No sales match your search"
              description={`Nothing found for “${query}”. Try a different sale number, customer or product.`}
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
                  <th>Sale</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sale) => {
                  const itemCount = (sale.items || []).reduce(
                    (qty, item) => qty + Number(item.qty || 0),
                    0,
                  );

                  return (
                    <tr key={sale._id}>
                      <td>
                        <p className="font-mono text-xs font-semibold text-slate-800">
                          {sale.saleNo}
                        </p>
                        {sale.createdAt && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {new Date(sale.createdAt).toLocaleDateString(
                              undefined,
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </p>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-emerald-500 to-teal-600 text-[11px] font-bold text-white">
                            {(sale.customer || "W").charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-700">
                              {sale.customer || "Walk-in customer"}
                            </p>
                            {sale.customerId?.phone && (
                              <p className="truncate text-[11px] text-slate-400">
                                {sale.customerId.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-sm text-slate-700">
                          {itemCount} unit{itemCount === 1 ? "" : "s"}
                        </p>
                        {(sale.items || []).length > 0 && (
                          <p className="mt-0.5 max-w-[12rem] truncate text-[11px] text-slate-400">
                            {sale.items
                              .map(
                                (item) => item.name || item.productId?.name,
                              )
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}
                      </td>
                      <td className="text-sm font-semibold text-slate-800">
                        {money(sale.total)}
                      </td>
                      <td>
                        <PaymentBadge status={sale.paymentStatus} />
                      </td>
                      <td>
                        <StatusBadge status={sale.status} />
                      </td>
                      <td>
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => handleDelete(sale._id)}
                            disabled={rowLoading[sale._id]}
                            aria-label={`Delete sale ${sale.saleNo}`}
                            title="Delete"
                            className="icon-btn-danger"
                          >
                            {rowLoading[sale._id] ? (
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-rose-200 border-t-rose-500" />
                            ) : (
                              <Icon name="trash" className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
