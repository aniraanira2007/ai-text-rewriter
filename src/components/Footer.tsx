import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  const creatorName =
    process.env.NEXT_PUBLIC_CREATOR_NAME?.trim() || "AI Text Rewriter";
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-bold text-slate-900"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <span>AI Text Rewriter</span>
            </Link>
            <p className="mt-2 text-sm text-slate-500 max-w-sm">
              Rewrite, paraphrase, and polish any text in seconds — fast, clean,
              and free with no login required.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600"
          >
            <Link
              href="/#how-it-works"
              className="hover:text-indigo-600 transition-colors"
            >
              How it works
            </Link>
            <Link
              href="/#faq"
              className="hover:text-indigo-600 transition-colors"
            >
              FAQ
            </Link>
            <Link
              href="/about"
              className="hover:text-indigo-600 transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="hover:text-indigo-600 transition-colors"
            >
              Contact
            </Link>
            <Link
              href="/privacy"
              className="hover:text-indigo-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-indigo-600 transition-colors"
            >
              Terms of Service
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>
            © {year} {creatorName}. All rights reserved.
          </p>
          <p>Built for instant rewriting — no login, no clutter.</p>
        </div>
      </div>
    </footer>
  );
}
