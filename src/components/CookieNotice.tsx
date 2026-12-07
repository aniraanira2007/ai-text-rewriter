"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "ai_rewriter_cookie_notice_v1";

/**
 * Only displays when Google AdSense or Google Analytics is enabled.
 */
export function CookieNotice() {
  const trackingEnabled = Boolean(
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ||
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()
  );

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!trackingEnabled) return;
    try {
      const accepted = window.localStorage.getItem(CONSENT_KEY);
      if (!accepted) setVisible(true);
    } catch {
      // Ignore storage access errors
    }
  }, [trackingEnabled]);

  if (!visible) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(CONSENT_KEY, "accepted");
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  }

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-40 max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
    >
      <p className="text-xs leading-relaxed text-slate-600">
        We use cookies for basic analytics and to support our free tier with
        ads. Read our{" "}
        <Link
          href="/privacy"
          className="font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Privacy Policy
        </Link>{" "}
        for details.
      </p>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={dismiss}
          className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
