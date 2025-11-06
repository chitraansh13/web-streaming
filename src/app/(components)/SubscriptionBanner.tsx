"use client";

import { useEffect, useState } from "react";

export default function SubscriptionBanner() {
  const [info, setInfo] = useState<any>(null);

  useEffect(() => {
    fetch("/api/subscription/status")
      .then((r) => (r.ok ? r.json() : null))
      .then(setInfo)
      .catch(() => {});
  }, []);

  if (!info) return null;
  if (!info.active)
    return (
      <div className="bg-red-950 text-red-200 text-sm text-center py-2">
        ⚠️ Subscription expired. Please renew to continue watching.
      </div>
    );

  return (
    <div className="bg-green-950 text-green-200 text-sm text-center py-2">
      ✅ Active {info.plan} Plan — {info.resolution} • Valid till{" "}
      {new Date(info.endDate).toLocaleDateString()}
    </div>
  );
}
