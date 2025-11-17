"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();

  // Already signed in? Go home.
  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
      callbackUrl: "/",
    });

    setLoading(false);

    if (res?.error) {
      setErr("Invalid email or password.");
      return;
    }
    router.push(res?.url || "/");
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-black">
      {/* === Full-screen cinematic background (IDENTICAL to /register) === */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 via-black to-black opacity-95" />
        <div className="absolute inset-0 [background:radial-gradient(1200px_600px_at_20%_-10%,rgba(239,68,68,0.25),transparent_60%),radial-gradient(1000px_600px_at_80%_10%,rgba(37,99,235,0.25),transparent_60%),radial-gradient(800px_500px_at_50%_120%,rgba(16,185,129,0.18),transparent_60%)]" />
        <div className="absolute -top-24 -left-24 h-[450px] w-[450px] rounded-full bg-red-500/30 blur-3xl animate-pulse" />
        <div className="absolute top-10 right-0 h-[400px] w-[400px] rounded-full bg-sky-400/25 blur-3xl animate-[pulse_3s_ease-in-out_infinite]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-emerald-400/20 blur-3xl animate-[pulse_4s_ease-in-out_infinite]" />
      </div>

      {/* === Centered glass card (IDENTICAL sizing & padding) === */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-[520px] rounded-2xl border border-white/10 bg-neutral-900/60 p-10 shadow-[0_20px_120px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
          {/* Brand header (same scale as register) */}
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-extrabold text-red-500 tracking-wide">
              StreamIt
            </h1>
            <p className="mt-3 text-base text-neutral-300">
              Watch anywhere. Cancel anytime.
            </p>
          </div>

          {/* Error box */}
          {err && (
            <div className="mb-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {err}
            </div>
          )}

          {/* Form — field sizes match register */}
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="text-[15px] text-white/85">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-md border border-white/10 bg-white/10 px-3 py-2.5 text-[15px] text-white placeholder:text-white/40 focus:border-white/20 focus:ring-0"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-[15px] text-white/85">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-white/10 bg-white/10 px-3 py-2.5 pr-10 text-[15px] text-white placeholder:text-white/40 focus:border-white/20 focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/60 hover:text-white/90"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-white/70">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-white/20 bg-white/5 accent-red-500"
                />
                Remember me
              </label>
              <span className="cursor-pointer hover:text-white/90">
                Need help?
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-4 w-full rounded-lg bg-red-600 py-3 text-lg font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Signing in…
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  Sign in
                  <span className="ml-1 transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              )}
            </button>

            <div className="pt-1 text-center text-[15px] text-white/80">
              New to StreamIt?{" "}
              <a href="/register" className="text-white font-semibold hover:underline">
                Create an account
              </a>
            </div>
          </form>

          <div className="mt-8 border-t border-white/10 pt-4 text-[12px] leading-5 text-white/50 text-center">
            This site is protected by reCAPTCHA and the Google Privacy Policy
            and Terms of Service apply (placeholder).
          </div>
        </div>
      </div>
    </div>
  );
}
