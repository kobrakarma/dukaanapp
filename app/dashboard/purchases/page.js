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

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rowLoading, setRowLoading] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadPurchases() {
      try {
        const res = await fetch("/api/purchases", { cache: "no-store" });
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          setPurchases(data.data);
        } else {
          Swal.fire("Error", data.error || "Failed to load purchases", "error");
        }
      } catch (err) {
        if (!ignore) {
          Swal.fire(
            "Error",
            err.message || "Failed to load purchases",
            "error",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPurchases();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  async function handleDelete(purchaseId) {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this purchase?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    setRowLoading({ [purchaseId]: true });

    try {
      const res = await fetch(`/api/purchases/${purchaseId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Purchase deleted successfully", "success");
        setLoading(true);
        setRefreshKey((key) => key + 1);
      } else {
        Swal.fire("Error", data.error || "Failed to delete purchase", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to delete purchase", "error");
    } finally {
      setRowLoading({});
    }
  }

  const totalValue = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.total || 0),
    0,
  );
  const pendingPayments = purchases.filter(
    (purchase) => purchase.paymentStatus !== "paid",
  );
  const pendingValue = pendingPayments.reduce(
    (sum, purchase) => sum + Number(purchase.total || 0),
    0,
  );

  const search = query.trim().toLowerCase();
  const filtered = purchases.filter((purchase) => {
    if (!search) return true;
    return (
      purchase.purchaseNo?.toLowerCase().includes(search) ||
      purchase.supplier?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store"
        title="Purchases"
        subtitle="Every order you place with a supplier, in one running ledger."
        actions={
          <Link href="/dashboard/purchases/add" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Add purchase
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total spend"
          value={money(totalValue)}
          hint={`${purchases.length} orders recorded`}
          icon="wallet"
          tone="indigo"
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
          label="Items purchased"
          value={purchases.reduce(
            (sum, purchase) => sum + (purchase.items || []).length,
            0,
          )}
          hint="Across all orders"
          icon="box"
          tone="emerald"
          delay={120}
        />
      </div>

      <div className="card animate-fade-up overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              Purchase list
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
              {filtered.length}
            </span>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search purchase no or supplier..."
          />
        </div>

        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          purchases.length === 0 ? (
            <EmptyState
              icon="cart"
              title="No purchases recorded"
              description="Record your first supplier purchase to keep an eye on spend and outstanding payments."
            >
              <Link href="/dashboard/purchases/add" className="btn-primary">
                <Icon name="plus" className="h-4 w-4" />
                Add purchase
              </Link>
            </EmptyState>
          ) : (
            <EmptyState
              icon="search"
              title="No purchases match your search"
              description={`Nothing found for “${query}”. Try a different purchase number or supplier.`}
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
                  <th>Purchase</th>
                  <th>Supplier</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((purchase) => (
                  <tr key={purchase._id}>
                    <td>
                      <p className="font-mono text-xs font-semibold text-slate-800">
                        {purchase.purchaseNo}
                      </p>
                      {purchase.createdAt && (
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {new Date(purchase.createdAt).toLocaleDateString(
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
                      <p className="text-sm font-medium text-slate-700">
                        {purchase.supplier || "—"}
                      </p>
                    </td>
                    <td>
                      <p className="text-sm text-slate-700">
                        {(purchase.items || []).length} item
                        {(purchase.items || []).length === 1 ? "" : "s"}
                      </p>
                      {(purchase.items || []).length > 0 && (
                        <p className="mt-0.5 max-w-[10rem] truncate text-[11px] text-slate-400">
                          {purchase.items
                            .map((item) => item.name)
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </td>
                    <td className="text-sm font-semibold text-slate-800">
                      {money(purchase.total)}
                    </td>
                    <td>
                      <PaymentBadge status={purchase.paymentStatus} />
                    </td>
                    <td>
                      <StatusBadge status={purchase.status} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => handleDelete(purchase._id)}
                          disabled={rowLoading[purchase._id]}
                          aria-label={`Delete purchase ${purchase.purchaseNo}`}
                          title="Delete"
                          className="icon-btn-danger"
                        >
                          {rowLoading[purchase._id] ? (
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
