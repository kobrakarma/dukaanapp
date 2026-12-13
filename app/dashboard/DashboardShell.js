"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon, Logo } from "../components/ui";
import SidebarNav from "./SidebarNav";

function getTitle(pathname) {
  if (pathname === "/dashboard") return "Overview";
  if (pathname.startsWith("/dashboard/products/add")) return "Add product";
  if (pathname.startsWith("/dashboard/products") && pathname.includes("/edit"))
    return "Edit product";
  if (pathname.startsWith("/dashboard/products")) return "Products";
  if (pathname.startsWith("/dashboard/purchases/add")) return "Add purchase";
  if (pathname.startsWith("/dashboard/purchases")) return "Purchases";
  if (pathname.startsWith("/dashboard/customers/add")) return "Add customer";
  if (pathname.startsWith("/dashboard/customers")) return "Customers";
  if (pathname.startsWith("/dashboard/suppliers/add")) return "Add supplier";
  if (pathname.startsWith("/dashboard/suppliers")) return "Suppliers";
  if (pathname.startsWith("/dashboard/categories")) return "Categories";
  if (pathname.startsWith("/dashboard/sales/add")) return "New sale";
  if (pathname.startsWith("/dashboard/sales")) return "Sales";
  return "Dashboard";
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState({ open: false, path: pathname });

  // The drawer closes itself whenever the route changes.
  const open = menuState.open && menuState.path === pathname;

  function openMenu() {
    setMenuState({ open: true, path: pathname });
  }

  function closeMenu() {
    setMenuState((state) => ({ ...state, open: false }));
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event) {
      if (event.key === "Escape") closeMenu();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const title = getTitle(pathname);

  return (
    <div className="min-h-screen">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar-surface fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/5 transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-5">
          <Logo />
          <button
            type="button"
            onClick={closeMenu}
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pb-5">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
              D
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">My Dukaan</p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Store workspace
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <SidebarNav onNavigate={closeMenu} />
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-2xl bg-linear-to-br from-indigo-500/15 to-violet-500/10 p-4 ring-1 ring-white/10 ring-inset">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Icon name="sparkles" className="h-4 w-4 text-indigo-300" />
              Pro tip
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Keep your catalogue fresh — new products show up instantly on the
              dashboard.
            </p>
          </div>
          <div className="mt-3 flex items-center gap-2 px-2 py-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
              A
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold text-white">Admin</p>
              <p className="text-[11px] text-slate-400">Store owner</p>
            </div>
            <form action="/api/logout" method="POST">
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-rose-300"
              >
                <Icon name="logout" className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={openMenu}
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm lg:hidden"
              aria-label="Open menu"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase sm:block">
                Dukaan workspace
              </p>
              <p className="truncate text-sm font-semibold text-slate-900">
                {title}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Store online
              </span>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-3 pl-1 shadow-sm">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
                  A
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="text-xs font-semibold text-slate-800">Admin</p>
                  <p className="text-[10px] text-slate-400">Store owner</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>

        <footer className="border-t border-slate-200/70 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 Dukaan · Shop management made simple.</p>
            <p className="inline-flex items-center gap-1.5">
              <Icon name="shield" className="h-3.5 w-3.5" />
              Private by default
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
