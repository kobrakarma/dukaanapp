"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, Logo } from "./ui";

const features = [
  {
    icon: "box",
    title: "Inventory at a glance",
    text: "Products, categories, prices and photos in one tidy catalogue.",
  },
  {
    icon: "users",
    title: "Customers & suppliers",
    text: "Keep contacts, balances and relationships organized.",
  },
  {
    icon: "cart",
    title: "Purchases that add up",
    text: "Record orders, track payments and see totals instantly.",
  },
];

export default function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(data.message || "Login failed. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    setUsername("admin");
    setPassword("123");
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#f5f6fb] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <section className="auth-hero relative hidden overflow-hidden px-12 py-10 lg:flex lg:flex-col xl:px-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
        <div className="animate-float-slow pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative z-10">
          <Logo />
        </div>

        <div className="relative z-10 my-auto max-w-xl py-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            Built for everyday shopkeepers
          </span>

          <h1 className="mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-white xl:text-[3.25rem]">
            Run your dukaan
            <span className="block bg-linear-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              like clockwork.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300">
            One calm, beautiful workspace for your products, people and
            purchases — so you can spend less time on paperwork and more time
            selling.
          </p>

          <div className="mt-10 space-y-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="glass flex items-start gap-4 rounded-2xl p-4 transition hover:bg-white/10"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-linear-to-br from-indigo-500/80 to-violet-500/80 text-white shadow-lg shadow-indigo-950/40">
                  <Icon name={feature.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {feature.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                    {feature.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>© 2026 Dukaan</span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="shield" className="h-3.5 w-3.5" />
            Secure by design
          </span>
        </div>
      </section>

      {/* Form panel */}
      <section className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="pointer-events-none absolute top-0 right-0 h-64 w-64 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-violet-200/40 blur-3xl" />

        <div className="animate-fade-up relative w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Logo variant="light" />
          </div>

          <div className="card p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold tracking-wide text-indigo-600 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              Welcome back
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Sign in to your store
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your credentials to open the dashboard.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="label"
                >
                  Username
                </label>
                <div className="relative">
                  <Icon
                    name="user"
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    className="input pl-10"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="label"
                >
                  Password
                </label>
                <div className="relative">
                  <Icon
                    name="lock"
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="input pr-11 pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  >
                    <Icon
                      name={showPassword ? "eye-off" : "eye"}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 text-[15px]"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <Icon name="arrow-right" className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Demo access
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 py-3">
              <div className="text-xs text-slate-500">
                <p>
                  Username{" "}
                  <span className="font-semibold text-slate-700">admin</span>
                </p>
                <p className="mt-0.5">
                  Password <span className="font-semibold text-slate-700">123</span>
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Fill demo
              </button>
            </div>
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
            <Icon name="lock" className="h-3.5 w-3.5" />
            Your store data stays private and secure.
          </p>
        </div>
      </section>
    </div>
  );
}
