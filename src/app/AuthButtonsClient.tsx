"use client";

import { useSession, signIn, signOut } from "next-auth/react";

export default function AuthButtonsClient() {
  const { data: session, status } = useSession();

  if (status === "loading") return <span className="opacity-70 text-sm">Checking…</span>;

  if (!session) {
    return (
      <button
        onClick={() => signIn()}
        className="rounded-lg border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
      >
        Sign in
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="opacity-80 text-sm">{session.user?.name ?? session.user?.email}</span>
      <button
        onClick={() => signOut()}
        className="rounded-lg border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-900"
      >
        Sign out
      </button>
    </div>
  );
}
