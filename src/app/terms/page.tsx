import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for using AI Text Rewriter.",
};

export default function TermsPage() {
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
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </p>

        <div className="mt-8 space-y-6 text-slate-700 leading-relaxed text-[15px]">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              1. Acceptable Use
            </h2>
            <p>
              AI Text Rewriter is provided as a fast writing assistant to help
              you paraphrase, clarify, and edit text. You agree not to abuse the
              service with automated scraping, denial-of-service requests, or
              unlawful content.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              2. Ownership & Accuracy
            </h2>
            <p>
              You retain ownership of the text you submit and the rewritten
              output you generate. Because AI models can occasionally make
              mistakes, you are responsible for reviewing rewritten text before
              publishing or submitting it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              3. Service Availability
            </h2>
            <p>
              The free tier is subject to daily usage limits and is provided
              &ldquo;as is&rdquo; without warranty. We may adjust daily limits
              or features at any time to keep the platform reliable.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
