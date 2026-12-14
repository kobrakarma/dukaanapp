"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "../components/ui";

const sections = [
  {
    title: "Overview",
    links: [{ href: "/dashboard", label: "Dashboard", icon: "grid" }],
  },
  {
    title: "Store",
    links: [
      { href: "/pos", label: "POS", icon: "pos" },
      { href: "/dashboard/products", label: "Products", icon: "box" },
      { href: "/dashboard/sales", label: "Sales", icon: "receipt" },
      { href: "/dashboard/purchases", label: "Purchases", icon: "cart" },
    ],
  },
  {
    title: "People",
    links: [
      { href: "/dashboard/customers", label: "Customers", icon: "users" },
      { href: "/dashboard/suppliers", label: "Suppliers", icon: "truck" },
    ],
  },
  {
    title: "Organize",
    links: [{ href: "/dashboard/categories", label: "Categories", icon: "tag" }],
  },
];

export default function SidebarNav({ onNavigate }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-6">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
            {section.title}
          </p>
          <div className="space-y-1">
            {section.links.map(({ href, label, icon }) => {
              const active =
                href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-white/10 text-white ring-1 ring-white/10 ring-inset"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full bg-linear-to-b from-indigo-400 to-violet-500" />
                  )}
                  <Icon
                    name={icon}
                    className={`h-5 w-5 shrink-0 transition ${
                      active
                        ? "text-indigo-300"
                        : "text-slate-500 group-hover:text-slate-300"
                    }`}
                  />
                  <span className="flex-1">{label}</span>
                  <Icon
                    name="chevron-right"
                    className={`h-4 w-4 transition ${
                      active
                        ? "text-slate-300"
                        : "text-transparent group-hover:text-slate-500"
                    }`}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
