import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";

export const metadata: Metadata = {
  title: "Free AI Grammar Fixer — Fix Grammar, Spelling & Punctuation",
  description:
    "Fix grammar mistakes, typos, and awkward sentence flow instantly with AI. Clean proofreading with zero sign-up required.",
  alternates: { canonical: "/grammar-fixer" },
};

export default function GrammarFixerPage() {
  return (
    <ToolLandingPage
      defaultMode="fluency"
      title="AI Grammar Fixer"
      subtitle="Fix grammar, spelling, and punctuation mistakes instantly without changing your voice."
      sectionHeading="Clean, error-free writing in seconds"
      sectionIntro="Paste rough notes, emails, or essays to catch errors and smooth out clunky phrasing automatically."
      highlights={[
        {
          title: "Spelling & Grammar Fixes",
          desc: "Catches tricky homophones (their/they're, its/it's), tense mismatches, and missing commas.",
        },
        {
          title: "Keeps Your Voice",
          desc: "Fixes mistakes cleanly without rewriting your personal style into robotic text.",
        },
        {
          title: "Highlighted Corrections",
          desc: "Review every corrected word at a glance with built-in diff highlighting.",
        },
      ]}
    />
  );
}
