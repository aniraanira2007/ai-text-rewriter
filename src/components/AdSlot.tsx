"use client";

import { useEffect, useState } from "react";

interface AdSlotProps {
  slotId?: string;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Drop-in Google AdSense container.
 * Renders only when both NEXT_PUBLIC_ADSENSE_CLIENT_ID and a real slotId are configured,
 * and automatically hides for active Pro subscribers.
 */
export function AdSlot({ slotId, label = "Advertisement" }: AdSlotProps) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
  const cleanSlot = slotId?.trim();
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    if (!clientId || !cleanSlot) return;
    let active = true;

    fetch("/api/pro")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { active?: boolean } | null) => {
        if (active && data?.active) setIsPro(true);
      })
      .catch(() => {});

    const onProChange = (e: Event) => {
      const custom = e as CustomEvent<{ active?: boolean }>;
      setIsPro(Boolean(custom.detail?.active));
    };
    window.addEventListener("atr-pro-change", onProChange);
    return () => {
      active = false;
      window.removeEventListener("atr-pro-change", onProChange);
    };
  }, [clientId, cleanSlot]);

  useEffect(() => {
    if (!clientId || !cleanSlot || isPro) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate ad push in dev strict mode
    }
  }, [clientId, cleanSlot, isPro]);

  if (!clientId || !cleanSlot || isPro) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto my-6">
      <p className="text-[11px] uppercase tracking-wider text-slate-400 text-center mb-1.5">
        {label}
      </p>
      <div className="min-h-[90px] rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center">
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={clientId}
          data-ad-slot={cleanSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
