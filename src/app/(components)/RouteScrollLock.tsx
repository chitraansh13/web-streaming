"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Locks page scroll on /login and /register */
export default function RouteScrollLock() {
  const pathname = usePathname();

  useEffect(() => {
    const lock = pathname === "/login" || pathname === "/register";
    const html = document.documentElement; // or use document.body
    const prevOverflow = html.style.overflow;

    if (lock) html.style.overflow = "hidden";
    else html.style.overflow = prevOverflow || "";

    return () => {
      html.style.overflow = prevOverflow || "";
    };
  }, [pathname]);

  return null;
}
