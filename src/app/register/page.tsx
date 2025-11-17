"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { status } = useSession();

  // If already signed in, bounce
  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [show2, setShow2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const pwMatch = pw === pw2 && pw.length >= 6;
  const pwStrength = useMemo(() => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[a-z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s; // 0..5
  }, [pw]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (!pwMatch) {
      setErr("Passwords must match and be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password: pw }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to register");
      }

      // Auto sign-in after successful registration
      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password: pw,
        callbackUrl: "/",
      });

      if (signInRes?.error) {
        // Registered but could not sign in immediately
        router.push("/login");
        return;
      }
      router.push(signInRes?.url || "/");
    } catch (e: any) {
      setErr(e?.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-black">
      {/* === Cinematic background (full screen) === */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 via-black to-black opacity-95" />
        <div className="absolute inset-0 [background:radial-gradient(1200px_600px_at_20%_-10%,rgba(239,68,68,0.25),transparent_60%),radial-gradient(1000px_600px_at_80%_10%,rgba(37,99,235,0.25),transparent_60%),radial-gradient(800px_500px_at_50%_120%,rgba(16,185,129,0.18),transparent_60%)]" />
        <div className="absolute -top-24 -left-24 h-[450px] w-[450px] rounded-full bg-red-500/30 blur-3xl animate-pulse" />
        <div className="absolute top-10 right-0 h-[400px] w-[400px] rounded-full bg-sky-400/25 blur-3xl animate-[pulse_3s_ease-in-out_infinite]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-emerald-400/20 blur-3xl animate-[pulse_4s_ease-in-out_infinite]" />
      </div>

      {/* === Glass card === */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-[520px] rounded-2xl border border-white/10 bg-neutral-900/60 p-10 shadow-[0_20px_120px_-20px_rgba(0,0,0,.7)] backdrop-blur-2xl">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-extrabold text-red-500 tracking-wide">
              StreamIt
            </h1>
            <p className="mt-3 text-base text-neutral-300">Create your account</p>
          </div>

          {err && (
            <div className="mb-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {err}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="name" className="text-[15px] text-white/85">
                Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-md border border-white/10 bg-white/10 px-3 py-2.5 text-[15px] text-white placeholder:text-white/40 focus:border-white/20 focus:ring-0"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-[15px] text-white/85">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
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
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  placeholder="At least 6 characters"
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

              {/* Strength meter */}
              <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    pwStrength <= 1
                      ? "bg-red-500"
                      : pwStrength <= 3
                      ? "bg-yellow-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${(pwStrength / 5) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password2" className="text-[15px] text-white/85">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="password2"
                  type={show2 ? "text" : "password"}
                  required
                  value={pw2}
                  onChange={(e) => setPw2(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-md border border-white/10 bg-white/10 px-3 py-2.5 pr-10 text-[15px] text-white placeholder:text-white/40 focus:border-white/20 focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => setShow2((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/60 hover:text-white/90"
                  aria-label={show2 ? "Hide password" : "Show password"}
                >
                  {show2 ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {!pwMatch && pw2.length > 0 && (
                <p className="text-xs text-red-300 mt-1">
                  Passwords do not match (min 6 chars).
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-4 w-full rounded-lg bg-red-600 py-3 text-lg font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Creating account…
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  Create account
                  <span className="ml-1 transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              )}
            </button>

            <div className="pt-1 text-center text-[15px] text-white/80">
              Already have an account?{" "}
              <a href="/login" className="text-white font-semibold hover:underline">
                Sign in
              </a>
            </div>
          </form>

          <div className="mt-8 border-t border-white/10 pt-4 text-[12px] leading-5 text-white/50 text-center">
            By creating an account, you agree to StreamIt’s Terms of Service and Privacy Policy.
          </div>
        </div>
      </div>
    </div>
  );
}
