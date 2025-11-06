"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const json = await res.json();
    if (!res.ok || !json?.ok) {
      setErr(json?.error ?? "Registration failed");
      return;
    }
    // auto sign-in after register
    const s = await signIn("credentials", { email, password, redirect: false });
    if (s?.ok) router.push("/");
    else router.push("/login");
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create account</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2"
               placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2"
               placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2"
               type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        {err && <div className="text-red-400 text-sm">{err}</div>}
        <button className="rounded-lg border border-neutral-700 px-4 py-2 hover:bg-neutral-900">Register</button>
      </form>
      <p className="text-sm opacity-70 mt-3">
        Already have an account? <a href="/login" className="underline">Sign in</a>
      </p>
    </div>
  );
}
