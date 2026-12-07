import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn why we built AI Text Rewriter — a fast, zero-login AI paraphrasing and grammar tool.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-bold text-slate-900"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>AI Text Rewriter</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Rewriter
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          About AI Text Rewriter
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600">
          AI Text Rewriter was created with one simple goal: give anyone a fast,
          focused place to rewrite, paraphrase, and polish text without logging
          into a complicated chatbot or writing complex prompts.
        </p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Zap className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 font-semibold text-slate-900">Instant Speed</h2>
            <p className="mt-1 text-sm text-slate-600">
              Paste your draft, pick one of 6 modes, and get clean text in
              seconds.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <CheckCircle2 className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 font-semibold text-slate-900">Zero Friction</h2>
            <p className="mt-1 text-sm text-slate-600">
              No sign-up wall, no credit card prompt, and no distracting menus.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 font-semibold text-slate-900">Privacy-First</h2>
            <p className="mt-1 text-sm text-slate-600">
              Recent history stays only in your own browser and can be cleared
              anytime.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              Have feedback or a feature request?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              We read every message and constantly improve our rewrite modes.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shrink-0"
          >
            Contact Us
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
