"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function DevicesPage() {
  const { data: session, status } = useSession();
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    if (status !== "authenticated") return;
    (async () => {
      const res = await fetch("/api/devices");
      if (res.ok) {
        const json = await res.json();
        setDevices(json);
      }
    })();
  }, [status]);

  if (status === "loading") return <div>Loading session…</div>;
  if (!session?.user) return <div>Please sign in to view your devices.</div>;

  if (!devices.length) return <div>No devices registered yet.</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Devices</h1>
      <ul className="space-y-3">
        {devices.map((d) => (
          <li key={d.DeviceID} className="border border-neutral-800 rounded-xl p-4">
            <div className="font-medium">{d.DeviceType ?? "Unknown Device"}</div>
            <div className="text-sm opacity-70">OS: {d.OS ?? "N/A"}</div>
            <div className="text-sm opacity-70">
              Last Login:{" "}
              {d.LastLogin
                ? new Date(d.LastLogin).toLocaleString()
                : "Never"}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
