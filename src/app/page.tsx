import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  Scissors,
  Wand2,
} from "lucide-react";
import { RewriterApp } from "@/components/RewriterApp";
import { AdSlot } from "@/components/AdSlot";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";

const USE_CASES = [
  {
    icon: Wand2,
    title: "Paraphrase Text",
    description:
      "Refresh awkward wording into clear, original phrasing without changing what you mean.",
  },
  {
    icon: CheckCircle2,
    title: "Fix Grammar Instantly",
    description:
      "Clean up typos, punctuation slips, and clunky phrasing in a single click.",
  },
  {
    icon: BookOpen,
    title: "Rewrite Essays",
    description:
      "Elevate rough drafts into smooth, well-structured academic paragraphs.",
  },
  {
    icon: Briefcase,
    title: "Polish Work Emails",
    description:
      "Turn quick notes into clear, professional messages ready to send to clients or teammates.",
  },
  {
    icon: FileText,
    title: "Rewrite Articles",
    description:
      "Update blog posts, summaries, and web copy with better flow and readability.",
  },
  {
    icon: Scissors,
    title: "Shorten Long Drafts",
    description:
      "Strip away filler words so your point lands faster and hits harder.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Paste your text",
    desc: "Drop in a sentence, email, essay paragraph, or article — up to 5,000 characters at once.",
  },
  {
    num: "02",
    title: "Pick a rewrite mode",
    desc: "Choose Standard, Fix Grammar, Formal, Casual, Shorten, or Expand to match your goal.",
  },
  {
    num: "03",
    title: "Click Rewrite & copy",
    desc: "Review highlighted changes side-by-side and copy your polished text in one click.",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "AI Text Rewriter",
    description:
      "Rewrite any text instantly using AI. Paraphrase sentences, fix grammar, and polish essays with no login required.",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <main className="flex-1 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Navigation + Main Rewriter Tool */}
      <RewriterApp />

      {/* Optional Google AdSense Top Banner (renders only when client ID & slot ID are set, hidden for Pro) */}
      <div className="px-4 sm:px-6">
        <AdSlot slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP} />
      </div>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-16 sm:py-20 border-t border-slate-200/80 bg-white"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              A fast tool, not a complicated chat
            </h2>
            <p className="mt-2.5 text-slate-600">
              Skip the prompts and sign-up screens. Go from rough draft to
              polished writing in three seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                  {step.num}
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Use Cases (SEO-focused) */}
      <section className="py-16 sm:py-20 border-t border-slate-200/80 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for every kind of writing
            </h2>
            <p className="mt-2.5 text-slate-600">
              Whether you need to rephrase a single sentence or polish a full
              article, AI Text Rewriter keeps it effortless.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {USE_CASES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 hover:border-indigo-200 hover:shadow-sm transition-all"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Optional Google AdSense Bottom Banner */}
      <div className="px-4 sm:px-6 bg-slate-50">
        <AdSlot slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM} />
      </div>

      {/* FAQ Accordion */}
      <div className="border-t border-slate-200/80 bg-white">
        <FaqSection />
      </div>

      {/* Footer */}
      <Footer />
    </main>
  );
}
