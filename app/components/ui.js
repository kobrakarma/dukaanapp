const paths = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.6" />
      <rect x="14" y="3" width="7" height="7" rx="1.6" />
      <rect x="3" y="14" width="7" height="7" rx="1.6" />
      <rect x="14" y="14" width="7" height="7" rx="1.6" />
    </>
  ),
  box: (
    <>
      <path d="m21 8-9-5-9 5v8l9 5 9-5Z" />
      <path d="m3.3 7.1 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M2.5 3.5h2.2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20 8H6" />
    </>
  ),
  receipt: (
    <>
      <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z" />
      <path d="M9 8h6" />
      <path d="M9 12h6" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6.5h10.5v9H3z" />
      <path d="M13.5 9.5H18l3 3.2v2.8h-7.5z" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-1.8a3.7 3.7 0 0 0-3.7-3.7H6.7A3.7 3.7 0 0 0 3 19.2V21" />
      <circle cx="9.5" cy="7.5" r="3.5" />
      <path d="M21 21v-1.8a3.7 3.7 0 0 0-2.8-3.6" />
      <path d="M15.5 4.1a3.5 3.5 0 0 1 0 6.8" />
    </>
  ),
  tag: (
    <>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.3" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20.5 20.5-4.2-4.2" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  "arrow-left": (
    <>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  x: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16.4 16.4 0 0 1-2.7 3.5" />
      <path d="M6.3 6.9A16.6 16.6 0 0 0 2.5 12S6 18 12 18a9.6 9.6 0 0 0 4.1-.9" />
      <path d="M3 3l18 18" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
      <path d="M12 14.5v2" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.6 6.4 8.4 6.3 8.4-6.3" />
    </>
  ),
  phone: (
    <path d="M6.6 3h2.1a1.4 1.4 0 0 1 1.4 1.2l.4 2.9a1.4 1.4 0 0 1-.6 1.3l-1.3.9a13.4 13.4 0 0 0 5.1 5.1l.9-1.3a1.4 1.4 0 0 1 1.3-.6l2.9.4A1.4 1.4 0 0 1 21 14.3v2.1a3.4 3.4 0 0 1-3.7 3.4A17.2 17.2 0 0 1 3.2 6.7 3.4 3.4 0 0 1 6.6 3Z" />
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  trash: (
    <>
      <path d="M3.5 6h17" />
      <path d="M8.5 6V4.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5V6" />
      <path d="M18.5 6 18 19.5a1.5 1.5 0 0 1-1.5 1.4h-9A1.5 1.5 0 0 1 6 19.5L5.5 6" />
      <path d="M10 10.5v6" />
      <path d="M14 10.5v6" />
    </>
  ),
  wallet: (
    <>
      <rect x="2.5" y="5.5" width="19" height="14" rx="2.5" />
      <path d="M2.5 9.5h19" />
      <path d="M16 14.5h2.5" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.6 8l4.5 1.6-4.5 1.6L12 15.7l-1.6-4.5L5.9 9.6 10.4 8Z" />
      <path d="M19 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
      <path d="M5.5 3.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4L3.6 5.4l1.4-.5Z" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.2 2.4 2.4 4.6-4.9" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 21.5 20h-19Z" />
      <path d="M12 9.5v5" />
      <path d="M12 17.5h.01" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="3.5" width="18" height="17" rx="2.5" />
      <circle cx="8.5" cy="9" r="1.6" />
      <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v5.5c0 4.4-3.4 8.2-8 9.5-4.6-1.3-8-5.1-8-9.5V6Z" />
      <path d="m8.8 12.1 2.3 2.3 4.1-4.4" />
    </>
  ),
  "trending-up": (
    <>
      <path d="m3 16 6-6 4 4 8-8" />
      <path d="M15 6h6v6" />
    </>
  ),
  store: (
    <>
      <path d="M4 9.5V20h16V9.5" />
      <path d="M3 9.5 4.6 4h14.8L21 9.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" />
      <path d="M9 20v-5h6v5" />
    </>
  ),
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  minus: <path d="M5 12h14" />,
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
    </>
  ),
  pos: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M7 8h7" />
      <path d="M7 12h4" />
      <path d="M12 16v4" />
      <path d="M8 20h8" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.3-4.9L3 9" />
      <path d="M3 4v5h5" />
      <path d="M4 13a8 8 0 0 0 14.3 4.9L21 15" />
      <path d="M21 20v-5h-5" />
    </>
  ),
  printer: (
    <>
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" rx="1" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </>
  ),
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.7 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] ?? paths.grid}
    </svg>
  );
}

export function Logo({ variant = "dark", className = "" }) {
  const title = variant === "light" ? "text-slate-900" : "text-white";
  const subtitle = variant === "light" ? "text-slate-500" : "text-slate-400";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/30">
        <Icon name="store" className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span className="leading-tight">
        <span className={`block text-lg font-bold tracking-tight ${title}`}>
          Dukaan
        </span>
        <span className={`block text-[11px] font-medium ${subtitle}`}>
          Shop management
        </span>
      </span>
    </div>
  );
}

const badgeTones = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  red: "bg-rose-50 text-rose-700 ring-rose-600/15",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/15",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/15",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/15",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/15",
};

const dotTones = {
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-rose-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  sky: "bg-sky-500",
  slate: "bg-slate-400",
};

export function Badge({ tone = "slate", dot = true, children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset ${
        badgeTones[tone] ?? badgeTones.slate
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotTones[tone] ?? dotTones.slate}`}
        />
      )}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const value = status || "unknown";
  const tone =
    value === "active" ? "green" : value === "inactive" ? "slate" : "amber";
  return <Badge tone={tone}>{value}</Badge>;
}

export function PaymentBadge({ status }) {
  const tone =
    status === "paid" ? "green" : status === "partial" ? "amber" : "red";
  return <Badge tone={tone}>{status || "unpaid"}</Badge>;
}

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] text-indigo-600 uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

const statTones = {
  indigo: {
    chip: "bg-indigo-50 text-indigo-600 ring-indigo-600/10",
    blob: "bg-indigo-200",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-600 ring-emerald-600/10",
    blob: "bg-emerald-200",
  },
  amber: {
    chip: "bg-amber-50 text-amber-600 ring-amber-600/10",
    blob: "bg-amber-200",
  },
  violet: {
    chip: "bg-violet-50 text-violet-600 ring-violet-600/10",
    blob: "bg-violet-200",
  },
  sky: {
    chip: "bg-sky-50 text-sky-600 ring-sky-600/10",
    blob: "bg-sky-200",
  },
  rose: {
    chip: "bg-rose-50 text-rose-600 ring-rose-600/10",
    blob: "bg-rose-200",
  },
};

export function StatCard({
  label,
  value,
  hint,
  icon = "chart",
  tone = "indigo",
  delay = 0,
}) {
  const palette = statTones[tone] ?? statTones.indigo;

  return (
    <div
      className="card card-hover animate-fade-up relative overflow-hidden p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`pointer-events-none absolute -top-8 -right-6 h-24 w-24 rounded-full opacity-40 blur-2xl ${palette.blob}`}
      />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 truncate text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset ${palette.chip}`}
        >
          <Icon name={icon} className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
      />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="input py-2.5 pl-9"
      />
    </div>
  );
}

export function EmptyState({ icon = "box", title, description, children }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-indigo-50 to-violet-50 text-indigo-500 ring-1 ring-indigo-600/10 ring-inset">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

const avatarTones = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
  "from-rose-500 to-pink-600",
  "from-violet-500 to-fuchsia-600",
];

export function Avatar({ name = "", index = 0, className = "h-10 w-10 text-sm" }) {
  const label = name.trim() || "?";
  const tone = avatarTones[index % avatarTones.length];

  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br font-bold text-white shadow-sm ${tone} ${className}`}
    >
      {label.charAt(0).toUpperCase()}
    </span>
  );
}

export function Skeleton({ className = "" }) {
  return (
    <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-1 p-4">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-xl px-2 py-3">
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="hidden h-3 w-20 sm:block" />
          <Skeleton className="hidden h-6 w-16 rounded-full sm:block" />
          <Skeleton className="h-9 w-16 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function money(value) {
  return `$${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}
