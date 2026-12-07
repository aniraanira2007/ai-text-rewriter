import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";

export const metadata: Metadata = {
  title: "Free AI Paraphrase Tool — Paraphrase Text & Rephrase Sentences",
  description:
    "Paraphrase any text or rephrase sentences instantly with AI. Keep your original meaning with fresh, clear wording and zero sign-up required.",
  alternates: { canonical: "/paraphrase-tool" },
};

export default function ParaphraseToolPage() {
  return (
    <ToolLandingPage
      defaultMode="standard"
      title="AI Paraphrase Tool"
      subtitle="Paraphrase text and rephrase sentences instantly while keeping your exact meaning."
      sectionHeading="Paraphrase smarter in one click"
      sectionIntro="Turn repetitive drafts into clear, original phrasing without losing facts or context."
      highlights={[
        {
          title: "Meaning Preserved",
          desc: "Reworks vocabulary and sentence structure while staying faithful to your original message.",
        },
        {
          title: "Side-by-Side Diff",
          desc: "See every changed word highlighted immediately so you stay in full control of your edits.",
        },
        {
          title: "Instant Variations",
          desc: "Click Regenerate anytime to explore fresh ways to phrase tricky sentences.",
        },
      ]}
    />
  );
}
