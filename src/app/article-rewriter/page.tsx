import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";

export const metadata: Metadata = {
  title: "Free AI Article Rewriter — Rewrite Articles & Blog Posts",
  description:
    "Rewrite articles, blog drafts, and web copy instantly using AI. Improve readability, shorten fluff, or expand key points with zero login.",
  alternates: { canonical: "/article-rewriter" },
};

export default function ArticleRewriterPage() {
  return (
    <ToolLandingPage
      defaultMode="standard"
      title="AI Article Rewriter"
      subtitle="Rewrite articles, blog posts, and web copy for clearer flow and higher readability."
      sectionHeading="Refresh articles and web copy in seconds"
      sectionIntro="Perfect for bloggers, marketers, and editors who want faster rewrites without bloated chat prompts."
      highlights={[
        {
          title: "6 Editorial Modes",
          desc: "Switch between Standard, Formal, Casual, Shorten, and Expand to match your publication.",
        },
        {
          title: "Iterative Polishing",
          desc: "Use the Swap button to feed rewritten output back into the editor for a second pass.",
        },
        {
          title: "1-Click Export",
          desc: "Copy clean rewritten text directly to your CMS or download as a .txt file.",
        },
      ]}
    />
  );
}
