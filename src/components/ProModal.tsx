"use client";

import { useState } from "react";
import {
  Check,
  Crown,
  ExternalLink,
  KeyRound,
  Loader2,
  X,
} from "lucide-react";

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
  dailyLimit: number;
  isPro: boolean;
  onProStatusChange: (active: boolean, maxChars: number) => void;
}

export function ProModal({
  isOpen,
  onClose,
  dailyLimit,
  isPro,
  onProStatusChange,
}: ProModalProps) {
  const [licenseKey, setLicenseKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const checkoutUrl = process.env.NEXT_PUBLIC_PRO_CHECKOUT_URL?.trim();

  async function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    if (!licenseKey.trim()) return;

    setIsSubmitting(true);
    setStatusError(null);
    setStatusSuccess(null);

    try {
      const res = await fetch("/api/pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: licenseKey.trim() }),
      });
      const data = (await res.json()) as {
        active?: boolean;
        maxChars?: number;
        error?: string;
      };

      if (!res.ok || !data.active) {
        setStatusError(data.error || "Invalid license key.");
        return;
      }

      setStatusSuccess("Pro unlocked! Unlimited rewrites and 25,000-char limit active.");
      setLicenseKey("");
      onProStatusChange(true, data.maxChars ?? 25000);
    } catch {
      setStatusError("Network error while activating license key.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeactivate() {
    setIsSubmitting(true);
    setStatusError(null);
    setStatusSuccess(null);
    try {
      const res = await fetch("/api/pro", { method: "DELETE" });
      const data = (await res.json()) as { maxChars?: number };
      onProStatusChange(false, data.maxChars ?? 5000);
      setStatusSuccess("Pro session cleared on this browser.");
    } catch {
      setStatusError("Could not clear Pro session.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 mb-3">
          <Crown className="h-3.5 w-3.5" />
          {isPro ? "AI Text Rewriter Pro — Active" : "AI Text Rewriter Pro"}
        </div>

        <h2
          id="pro-modal-title"
          className="text-2xl font-bold tracking-tight text-slate-900"
        >
          {isPro ? "Your Pro plan is active" : "Upgrade for unlimited rewriting"}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {isPro
            ? "Enjoy unlimited daily rewrites, up to 25,000 characters per rewrite, and a 100% ad-free experience."
            : `Free users get ${dailyLimit} instant rewrites every day with zero sign-up. Go Pro when you write articles, essays, or emails all day.`}
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Free
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              $0<span className="text-sm font-normal text-slate-500">/mo</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                {dailyLimit} rewrites per day
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                Up to 5,000 characters
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                All 6 rewrite modes
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                No login required
              </li>
            </ul>
          </div>

          <div className="rounded-xl border-2 border-indigo-600 p-4 bg-indigo-50/30 relative">
            <span className="absolute -top-2.5 right-3 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {isPro ? "Active" : "Popular"}
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Pro
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              $9<span className="text-sm font-normal text-slate-500">/mo</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                Unlimited daily rewrites
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                Up to 25,000 characters
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                Faster priority AI models
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600 shrink-0" />
                100% ad-free experience
              </li>
            </ul>
          </div>
        </div>

        {/* License Key Activation / Management */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          {isPro ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-emerald-700 font-medium">
                Pro license verified on this browser.
              </p>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDeactivate}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Sign out of Pro
              </button>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-2.5">
              <label
                htmlFor="pro-license-key"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
                Already purchased? Enter your Pro license key:
              </label>
              <div className="flex gap-2">
                <input
                  id="pro-license-key"
                  type="text"
                  value={licenseKey}
                  onChange={(e) => {
                    setLicenseKey(e.target.value);
                    if (statusError) setStatusError(null);
                  }}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !licenseKey.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    "Unlock"
                  )}
                </button>
              </div>
            </form>
          )}

          {statusError && (
            <p className="mt-2 text-xs text-rose-600 font-medium">
              {statusError}
            </p>
          )}
          {statusSuccess && (
            <p className="mt-2 text-xs text-emerald-700 font-medium">
              {statusSuccess}
            </p>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
          {!isPro && checkoutUrl ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Maybe later
              </button>
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shrink-0"
              >
                Buy Pro Key — $9/mo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500">
                {isPro
                  ? "Thank you for supporting AI Text Rewriter."
                  : "Set NEXT_PUBLIC_PRO_CHECKOUT_URL to connect Stripe or Lemon Squeezy."}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer shrink-0"
              >
                {isPro ? "Done" : "Continue Free"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
