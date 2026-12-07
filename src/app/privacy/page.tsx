import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How AI Text Rewriter handles your pasted text, usage limits, cookies, and privacy.",
};

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </p>

        <div className="mt-8 space-y-6 text-slate-700 leading-relaxed text-[15px]">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              1. Text You Submit
            </h2>
            <p>
              When you paste text into AI Text Rewriter and click{" "}
              <strong>Rewrite</strong>, your text is transmitted over HTTPS to
              our server and forwarded to the configured AI provider solely to
              generate your rewritten output. We do not require an account, and
              we do not permanently store or sell the content you rewrite.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              2. Daily Usage Limits & Abuse Prevention
            </h2>
            <p>
              To keep the service fast and free for everyone, we temporarily
              count requests per IP address in memory to enforce daily usage
              limits. These counters reset daily and are not linked to personal
              profiles.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              3. Advertising & Cookies
            </h2>
            <p>
              We may display third-party advertisements (such as Google AdSense)
              to support the free tier. Third-party ad networks may use cookies
              to serve relevant ads. You can manage or opt out of personalized
              advertising through your browser or Google Ad Settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              4. Sensitive Information
            </h2>
            <p>
              Please avoid pasting passwords, financial account numbers, or
              highly confidential personal records into online writing tools.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
