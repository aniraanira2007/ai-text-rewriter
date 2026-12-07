"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Is AI Text Rewriter completely free to use?",
    a: "Yes. You can rewrite, paraphrase, and fix grammar instantly without creating an account or entering a credit card. Free daily limits reset automatically every day.",
  },
  {
    q: "What kinds of text can I rewrite?",
    a: "You can rewrite essays, blog articles, work emails, social posts, product descriptions, and individual sentences. Pick Formal for business or academic drafts, Fix Grammar for proofreading, or Shorten to tighten wordy paragraphs.",
  },
  {
    q: "Do you store or share the text I paste?",
    a: "No. Your text is sent securely to the rewrite API only to generate your rewritten output and is not saved to a public database or tied to an account.",
  },
  {
    q: "How is this faster than using an AI chatbot?",
    a: "You never have to write prompts, log in, or wade through conversational replies. Just paste your text, choose a mode, click Rewrite, and copy the clean result in one click.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-slate-600">
            Everything you need to know about rewriting text with AI.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-shadow hover:shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="font-semibold text-slate-900 text-sm sm:text-base">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
