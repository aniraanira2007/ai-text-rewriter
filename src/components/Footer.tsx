import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  const creatorName =
    process.env.NEXT_PUBLIC_CREATOR_NAME?.trim() || "AI Text Rewriter";
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
            <p className="mt-2.5 text-sm text-slate-500 max-w-xs leading-relaxed">
              Rewrite, paraphrase, and polish any text in seconds — fast, clean,
              and free with no login required.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Free AI Tools
            </p>
            <nav
              aria-label="Tools navigation"
              className="flex flex-col gap-2 text-sm text-slate-600"
            >
              <Link href="/" className="hover:text-indigo-600 transition-colors">
                AI Text Rewriter
              </Link>
              <Link
                href="/paraphrase-tool"
                className="hover:text-indigo-600 transition-colors"
              >
                AI Paraphrase Tool
              </Link>
              <Link
                href="/grammar-fixer"
                className="hover:text-indigo-600 transition-colors"
              >
                AI Grammar Fixer
              </Link>
              <Link
                href="/essay-rewriter"
                className="hover:text-indigo-600 transition-colors"
              >
                AI Essay Rewriter
              </Link>
              <Link
                href="/article-rewriter"
                className="hover:text-indigo-600 transition-colors"
              >
                AI Article Rewriter
              </Link>
            </nav>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Company & Legal
            </p>
            <nav
              aria-label="Footer navigation"
              className="flex flex-col gap-2 text-sm text-slate-600"
            >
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
