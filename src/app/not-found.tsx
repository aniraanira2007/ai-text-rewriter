import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-slate-50">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm mb-5">
        <Sparkles className="h-6 w-6" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-md">
        The link you followed may be broken or moved. Head back to the homepage
        to rewrite text instantly.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to AI Text Rewriter
      </Link>
    </div>
  );
}
