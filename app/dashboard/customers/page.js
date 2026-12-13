"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Link from "next/link";
import {
  Avatar,
  EmptyState,
  Icon,
  PageHeader,
  SearchInput,
  StatusBadge,
  TableSkeleton,
  money,
} from "../../components/ui";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rowLoading, setRowLoading] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadCustomers() {
      try {
        const res = await fetch("/api/customers", { cache: "no-store" });
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          setCustomers(data.data);
        } else {
          Swal.fire("Error", data.error || "Failed to load customers", "error");
        }
      } catch (err) {
        if (!ignore) {
          Swal.fire(
            "Error",
            err.message || "Failed to load customers",
            "error",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadCustomers();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  async function handleDelete(customerId) {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this customer?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    setRowLoading({ [customerId]: true });

    try {
      const res = await fetch(`/api/customers/${customerId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Customer deleted successfully", "success");
        setLoading(true);
        setRefreshKey((key) => key + 1);
      } else {
        Swal.fire("Error", data.error || "Failed to delete customer", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to delete customer", "error");
    } finally {
      setRowLoading({});
    }
  }

  const search = query.trim().toLowerCase();
  const filtered = customers.filter((customer) => {
    if (!search) return true;
    return (
      customer.name?.toLowerCase().includes(search) ||
      customer.phone?.toLowerCase().includes(search) ||
      customer.email?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Customers"
        subtitle={`${customers.length} customers in your address book. Stay close to the people who keep you in business.`}
        actions={
          <Link href="/dashboard/customers/add" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" />
            Add customer
          </Link>
        }
      />

      <div className="card animate-fade-up overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              Customer list
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
              {filtered.length}
            </span>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search name, phone or email..."
          />
        </div>

        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          customers.length === 0 ? (
            <EmptyState
              icon="users"
              title="No customers yet"
              description="Add your first customer to keep their contact details and opening balance in one place."
            >
              <Link href="/dashboard/customers/add" className="btn-primary">
                <Icon name="plus" className="h-4 w-4" />
                Add customer
              </Link>
            </EmptyState>
          ) : (
            <EmptyState
              icon="search"
              title="No customers match your search"
              description={`Nothing found for “${query}”. Try a different name, phone number or email.`}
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
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Initial balance</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer, index) => (
                  <tr key={customer._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={customer.name} index={index} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {customer.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {customer.email || "No email added"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600">
                        <Icon
                          name="phone"
                          className="h-3.5 w-3.5 text-slate-400"
                        />
                        {customer.phone || "—"}
                      </span>
                    </td>
                    <td className="text-sm font-semibold text-slate-800">
                      {money(customer.initialBalance)}
                    </td>
                    <td>
                      <StatusBadge status={customer.status} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => handleDelete(customer._id)}
                          disabled={rowLoading[customer._id]}
                          aria-label={`Delete ${customer.name}`}
                          title="Delete"
                          className="icon-btn-danger"
                        >
                          {rowLoading[customer._id] ? (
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
