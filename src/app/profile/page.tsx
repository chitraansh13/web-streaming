"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [info, setInfo] = useState<any>(null);

  useEffect(() => {
    fetch("/api/subscription/status")
      .then((r) => (r.ok ? r.json() : null))
      .then(setInfo)
      .catch(() => {});
  }, []);

  if (status === "loading") return <div>Loading…</div>;
  if (!session?.user) return <div>Please sign in to view your profile.</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My Profile</h1>

      <section className="border border-neutral-800 rounded-xl p-4">
        <h2 className="text-lg font-medium mb-2">Account Details</h2>
        <p><b>Name:</b> {session.user.name}</p>
        <p><b>Email:</b> {session.user.email}</p>
      </section>

      {info && (
        <section className="border border-neutral-800 rounded-xl p-4">
          <h2 className="text-lg font-medium mb-2">Subscription</h2>
          {info.active ? (
            <>
              <p><b>Plan:</b> {info.plan}</p>
              <p><b>Resolution:</b> {info.resolution}</p>
              <p><b>Cost:</b> ${info.cost}</p>
              <p>
                <b>Valid till:</b>{" "}
                {new Date(info.endDate).toLocaleDateString()}
              </p>
            </>
          ) : (
            <p className="text-red-400">No active subscription.</p>
          )}
        </section>
      )}
    </div>
  );
}
