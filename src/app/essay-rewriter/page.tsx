import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";

export const metadata: Metadata = {
  title: "Free AI Essay Rewriter — Rewrite Essays & Academic Paragraphs",
  description:
    "Rewrite essays and academic paragraphs into polished, formal prose instantly using AI. Improve clarity, flow, and tone with no login.",
  alternates: { canonical: "/essay-rewriter" },
};

export default function EssayRewriterPage() {
  return (
    <ToolLandingPage
      defaultMode="formal"
      title="AI Essay Rewriter"
      subtitle="Rewrite essays and academic paragraphs into clear, polished, formal writing instantly."
      sectionHeading="Elevate rough essay drafts effortlessly"
      sectionIntro="Tighten arguments, remove casual slang, and improve paragraph flow before you submit."
      highlights={[
        {
          title: "Academic Formal Tone",
          desc: "Automatically replaces informal phrasing and contractions with clear academic language.",
        },
        {
          title: "Better Structure & Flow",
          desc: "Smooths transitions between ideas while keeping your thesis and evidence intact.",
        },
        {
          title: "Long-Form Ready",
          desc: "Rewrite up to 5,000 characters free per pass — or up to 25,000 characters with Pro.",
        },
      ]}
    />
  );
}
