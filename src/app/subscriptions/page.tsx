"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function SubscriptionsPage() {
  const { data: session, status } = useSession();
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/subscriptions")
      .then((r) => r.json())
      .then(setPlans)
      .catch(() => setPlans([]));
  }, []);

  async function subscribe(planId: number) {
    setLoading(true);
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    setLoading(false);
    if (res.ok) alert("Subscription added!");
    else alert("Error updating subscription");
  }

  if (status === "loading") return <div>Loading…</div>;
  if (status !== "authenticated") return <div>Please sign in to subscribe.</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Available Plans</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div
            key={p.PlanID}
            className="border border-neutral-800 rounded-xl p-6 hover:bg-neutral-900 transition"
          >
            <h2 className="text-xl font-medium mb-2">{p.PlanName}</h2>
            <p className="opacity-80 text-sm mb-2">{p.MaxResolution}</p>
            <p className="font-semibold text-lg mb-3">${p.Cost}</p>
            <button
              onClick={() => subscribe(p.PlanID)}
              disabled={loading}
              className="rounded-md border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
            >
              Subscribe
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
