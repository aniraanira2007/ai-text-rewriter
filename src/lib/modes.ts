export type RewriteModeId =
  | "standard"
  | "fluency"
  | "formal"
  | "casual"
  | "shorten"
  | "expand";

export interface RewriteMode {
  id: RewriteModeId;
  label: string;
  shortDesc: string;
  badge?: string;
  systemPrompt: string;
}

export const MAX_INPUT_CHARS = 5000;
export const PRO_MAX_INPUT_CHARS = 25000;

export const REWRITE_MODES: RewriteMode[] = [
  {
    id: "standard",
    label: "Standard",
    shortDesc: "Clear, natural rewrite that keeps your exact meaning",
    systemPrompt:
      "Rewrite the user's text so it reads freshly, clearly, and naturally while preserving the exact original meaning, language, facts, and paragraph structure. Return ONLY the rewritten text with no preamble, quotes, or explanations.",
  },
  {
    id: "fluency",
    label: "Fix Grammar",
    shortDesc: "Correct spelling, punctuation, and awkward phrasing",
    systemPrompt:
      "You are a professional proofreader. Correct ALL errors in the user's text so it reads as natural, fluent, correct writing in the same language: spelling, typos, capitalization, punctuation, verb tense, subject-verb agreement, word order, chat abbreviations (e.g. 'u' -> 'you', 'r' -> 'are'), and unnatural phrasing a native speaker would not use. For example, 'i tell u already' becomes 'I already told you.' Keep the original meaning and tone, and do not add new ideas. Return ONLY the corrected text with no preamble, quotes, or explanations.",
  },
  {
    id: "formal",
    label: "Formal",
    shortDesc: "Polished, professional tone for work or essays",
    systemPrompt:
      "Rewrite the user's text in a polished, formal, and professional tone suitable for business communication or academic writing. Keep the original language, avoid slang and contractions, and preserve all key points. Return ONLY the rewritten text with no preamble or explanations.",
  },
  {
    id: "casual",
    label: "Casual",
    shortDesc: "Warm, conversational, and easy to read",
    systemPrompt:
      "Rewrite the user's text in a friendly, natural, conversational tone that feels approachable and easy to read while keeping the original language and core message intact. Return ONLY the rewritten text with no preamble or explanations.",
  },
  {
    id: "shorten",
    label: "Shorten",
    shortDesc: "Cut fluff and make every sentence punchier",
    systemPrompt:
      "Rewrite the user's text to be noticeably more concise, direct, and impactful by removing filler words and repetition without losing essential information. Keep the original language. Return ONLY the shortened text with no preamble or explanations.",
  },
  {
    id: "expand",
    label: "Expand",
    shortDesc: "Add clarity, nuance, and richer detail",
    systemPrompt:
      "Rewrite and thoughtfully expand the user's text with clearer transitions, richer vocabulary, and helpful elaboration while staying faithful to the original ideas and language. Do not invent fake statistics or citations. Return ONLY the expanded text with no preamble or explanations.",
  },
];

export const MODE_MAP: Record<RewriteModeId, RewriteMode> = REWRITE_MODES.reduce(
  (acc, mode) => {
    acc[mode.id] = mode;
    return acc;
  },
  {} as Record<RewriteModeId, RewriteMode>
);

export function isValidMode(value: unknown): value is RewriteModeId {
  return typeof value === "string" && value in MODE_MAP;
}

export interface SampleText {
  label: string;
  mode: RewriteModeId;
  text: string;
}

export const SAMPLE_TEXTS: SampleText[] = [
  {
    label: "Work Email",
    mode: "formal",
    text: "Hey team, just wanted to let you know that the project is gonna be a bit late because we ran into some unexpected bugs. We are working really hard to fix it asap and will send an update tomorrow morning. Thanks for understanding!",
  },
  {
    label: "Fix Grammar",
    mode: "fluency",
    text: "Their going to the conference next week, and its going to be a really big opportunity for our startup. We doesnt have all the slides ready yet, however we will finished them by friday afternoon.",
  },
  {
    label: "Essay Paragraph",
    mode: "standard",
    text: "Artificial intelligence is changing the way people write every single day. Because smart writing tools can quickly rephrase sentences and fix mistakes, writers can spend more time focusing on clear ideas instead of getting stuck on wording.",
  },
  {
    label: "Make Shorter",
    mode: "shorten",
    text: "In order to actually achieve better results in the very near future, it is really important for our entire organization to take the time to carefully review all of the existing processes that we currently use on a day-to-day basis.",
  },
];
