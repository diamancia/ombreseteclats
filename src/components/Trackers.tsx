"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { COOKIE_KEY, CONSENT_EVENT } from "@/lib/storage";
import { startTrackers, stopTrackers, track } from "@/lib/track";

// Charge les traceurs publicitaires, seulement après « Accepter » et jamais dans l'admin.
export default function Trackers() {
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");

  useEffect(() => {
    if (admin) return;
    const apply = () => {
      let choice: string | null = null;
      try {
        choice = localStorage.getItem(COOKIE_KEY);
      } catch {}
      if (choice === "refused") stopTrackers();
      else if (choice === "accepted")
        fetch("/api/marketing")
          .then((r) => (r.ok ? r.json() : {}))
          .then(startTrackers)
          .catch(stopTrackers);
    };
    apply();
    window.addEventListener(CONSENT_EVENT, apply);
    return () => window.removeEventListener(CONSENT_EVENT, apply);
  }, [admin]);

  useEffect(() => {
    if (!admin) track("PageView");
  }, [pathname, admin]);

  return null;
}
