"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  EmptyState,
  Icon,
  PageHeader,
  SearchInput,
  StatusBadge,
  TableSkeleton,
} from "../../components/ui";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("active");
  const [id, setId] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editStatus, setEditStatus] = useState("active");
  const [editLoading, setEditLoading] = useState({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories", {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      } else {
        Swal.fire("Error", data.error || "Failed to load categories", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to load categories", "error");
    } finally {
      setFetching(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, status }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Category added successfully", "success");
        setName("");
        setId("");
        setStatus("active");
        fetchCategories();
      } else {
        Swal.fire("Error", data.error || "Failed to add category", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to add category", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setEditLoading({ [editingId]: true });

    try {
      const res = await fetch("/api/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name: editName,
          status: editStatus,
        }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Category updated successfully", "success");
        setEditingId(null);
        fetchCategories();
      } else {
        Swal.fire("Error", data.error || "Failed to update category", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to update category", "error");
    } finally {
      setEditLoading({});
    }
  }

  async function handleDelete(categoryId) {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to deactivate this category?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, deactivate",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    setEditLoading({ [categoryId]: true });

    try {
      const res = await fetch("/api/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: categoryId }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire("Success", "Category deactivated successfully", "success");
        fetchCategories();
      } else {
        Swal.fire("Error", data.error || "Failed to deactivate category", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to deactivate category", "error");
    } finally {
      setEditLoading({});
    }
  }

  function startEdit(cat) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditStatus(cat.status);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditStatus("active");
  }

  const search = query.trim().toLowerCase();
  const filtered = categories.filter((category) => {
    if (!search) return true;
    return (
      category.id?.toLowerCase().includes(search) ||
      category.name?.toLowerCase().includes(search) ||
      category.status?.toLowerCase().includes(search)
    );
  });

  const activeCount = categories.filter((c) => c.status === "active").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Organize"
        title="Categories"
        subtitle={`${categories.length} categories · ${activeCount} active. Group products so the catalogue stays easy to browse.`}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        {/* Create form */}
        <div className="card animate-fade-up h-fit p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/25">
              <Icon name="tag" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                New category
              </h2>
              <p className="text-xs text-slate-400">
                Give your products a tidy home
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="category-id" className="label">
                Category ID
              </label>
              <input
                id="category-id"
                type="text"
                className="input"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g. electronics"
                required
              />
            </div>
            <div>
              <label htmlFor="category-name" className="label">
                Category name
              </label>
              <input
                id="category-name"
                type="text"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Electronics"
                required
              />
            </div>
            <div>
              <label htmlFor="category-status" className="label">
                Status
              </label>
              <select
                id="category-status"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Adding...
                </>
              ) : (
                <>
                  <Icon name="plus" className="h-4 w-4" />
                  Add category
                </>
              )}
            </button>
          </form>

          <p className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-500">
            <Icon
              name="sparkles"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500"
            />
            Categories appear in product forms and help you filter the catalogue.
          </p>
        </div>

        {/* List */}
        <div className="card animate-fade-up overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                Category list
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                {filtered.length}
              </span>
            </div>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search categories..."
            />
          </div>

          {fetching ? (
            <TableSkeleton rows={4} />
          ) : filtered.length === 0 ? (
            categories.length === 0 ? (
              <EmptyState
                icon="tag"
                title="No categories yet"
                description="Create your first category using the form and your products will have a place to belong."
              />
            ) : (
              <EmptyState
                icon="search"
                title="No categories match your search"
                description={`Nothing found for “${query}”. Try a different name or status.`}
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
                    <th>ID</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((cat) => {
                    const isEditing = editingId === cat.id;

                    if (isEditing) {
                      return (
                        <tr key={cat.id} className="bg-indigo-50/40">
                          <td>
                            <span className="font-mono text-xs text-slate-500">
                              {cat.id}
                            </span>
                          </td>
                          <td>
                            <input
                              type="text"
                              className="input px-2.5 py-1.5 text-sm"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                          </td>
                          <td>
                            <select
                              className="input px-2.5 py-1.5 text-sm"
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value)}
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>
                          </td>
                          <td>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={handleUpdate}
                                disabled={editLoading[cat.id]}
                                className="grid h-9 w-9 place-items-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 disabled:opacity-50"
                                aria-label="Save category"
                                title="Save"
                              >
                                {editLoading[cat.id] ? (
                                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-500" />
                                ) : (
                                  <Icon name="check" className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="icon-btn"
                                aria-label="Cancel editing"
                                title="Cancel"
                              >
                                <Icon name="x" className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={cat.id}>
                        <td>
                          <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-600">
                            {cat.id}
                          </span>
                        </td>
                        <td className="text-sm font-semibold text-slate-800">
                          {cat.name}
                        </td>
                        <td>
                          <StatusBadge status={cat.status} />
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(cat)}
                              aria-label={`Edit ${cat.name}`}
                              title="Edit"
                              className="icon-btn"
                            >
                              <Icon name="edit" className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(cat.id)}
                              disabled={editLoading[cat.id]}
                              aria-label={`Deactivate ${cat.name}`}
                              title="Deactivate"
                              className="icon-btn-danger"
                            >
                              {editLoading[cat.id] ? (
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
    </div>
  );
}
