import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import type { RewriteModeId } from "@/lib/modes";
import { RewriterApp } from "./RewriterApp";
import { AdSlot } from "./AdSlot";
import { FaqSection } from "./FaqSection";
import { Footer } from "./Footer";

interface ToolLandingPageProps {
  defaultMode: RewriteModeId;
  title: string;
  subtitle: string;
  sectionHeading: string;
  sectionIntro: string;
  highlights: Array<{ title: string; desc: string }>;
}

const RELATED_TOOLS = [
  { href: "/", label: "AI Text Rewriter" },
  { href: "/paraphrase-tool", label: "Paraphrase Tool" },
  { href: "/grammar-fixer", label: "Grammar Fixer" },
  { href: "/essay-rewriter", label: "Essay Rewriter" },
  { href: "/article-rewriter", label: "Article Rewriter" },
];

export function ToolLandingPage({
  defaultMode,
  title,
  subtitle,
  sectionHeading,
  sectionIntro,
  highlights,
}: ToolLandingPageProps) {
  return (
    <main className="flex-1 flex flex-col">
      <RewriterApp
        defaultMode={defaultMode}
        title={title}
        subtitle={subtitle}
      />

      <div className="px-4 sm:px-6">
        <AdSlot slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP} />
      </div>

      <section
        id="how-it-works"
        className="py-16 sm:py-20 border-t border-slate-200/80 bg-white"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {sectionHeading}
            </h2>
            <p className="mt-2.5 text-slate-600">{sectionIntro}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
              >
                <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-slate-100 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Explore More Free AI Writing Tools
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {RELATED_TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
                >
                  {tool.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 sm:px-6 bg-slate-50">
        <AdSlot slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM} />
      </div>

      <div className="border-t border-slate-200/80 bg-white">
        <FaqSection />
      </div>

      <Footer />
    </main>
  );
}
