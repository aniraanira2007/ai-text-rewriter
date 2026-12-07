import type { RewriteModeId } from "./modes";

type ReplacementRule = [RegExp, string | ((...args: string[]) => string)];

function preserveCase(original: string, replacement: string): string {
  if (!original || !replacement) return replacement;
  if (original === original.toUpperCase() && original.length > 1) {
    return replacement.toUpperCase();
  }
  if (original[0] === original[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function replaceWord(
  text: string,
  pattern: RegExp,
  replacement: string
): string {
  return text.replace(pattern, (match) => preserveCase(match, replacement));
}

const GRAMMAR_RULES: ReplacementRule[] = [
  [/\btheir going\b/gi, (m) => preserveCase(m, "they're going")],
  [/\bits going\b/gi, (m) => preserveCase(m, "it's going")],
  [/\bwe doesnt\b/gi, (m) => preserveCase(m, "we don't")],
  [/\bthey doesnt\b/gi, (m) => preserveCase(m, "they don't")],
  [/\bi doesnt\b/gi, (m) => preserveCase(m, "I don't")],
  [/\bdoesnt\b/gi, (m) => preserveCase(m, "doesn't")],
  [/\bdont\b/gi, (m) => preserveCase(m, "don't")],
  [/\bcant\b/gi, (m) => preserveCase(m, "can't")],
  [/\bwont\b/gi, (m) => preserveCase(m, "won't")],
  [/\bim\b/gi, (m) => (m === "IM" ? "IM" : "I'm")],
  [/\bive\b/gi, () => "I've"],
  [/\byoure\b/gi, (m) => preserveCase(m, "you're")],
  [/\bwill finished\b/gi, (m) => preserveCase(m, "will finish")],
  [/\bshould of\b/gi, (m) => preserveCase(m, "should have")],
  [/\bcould of\b/gi, (m) => preserveCase(m, "could have")],
  [/\bwould of\b/gi, (m) => preserveCase(m, "would have")],
  [/\balot\b/gi, (m) => preserveCase(m, "a lot")],
  [/\brecieve\b/gi, (m) => preserveCase(m, "receive")],
  [/\bseperate\b/gi, (m) => preserveCase(m, "separate")],
  [/\bdefinately\b/gi, (m) => preserveCase(m, "definitely")],
  [/\bbecuase\b/gi, (m) => preserveCase(m, "because")],
  [/\bthier\b/gi, (m) => preserveCase(m, "their")],
  [/\bteh\b/gi, (m) => preserveCase(m, "the")],
  [/\bfriday\b/g, "Friday"],
  [/\bmonday\b/g, "Monday"],
  [/\btuesday\b/g, "Tuesday"],
  [/\bwednesday\b/g, "Wednesday"],
  [/\bthursday\b/g, "Thursday"],
  [/\bsaturday\b/g, "Saturday"],
  [/\bsunday\b/g, "Sunday"],
  [/,\s*however\s+/gi, "; however, "],
  [/\bi\b/g, "I"],
  [/\s{2,}/g, " "],
];

const FORMAL_MAP: [RegExp, string][] = [
  [/\bhey team\b/gi, "Dear Team"],
  [/\bhey everyone\b/gi, "Dear Everyone"],
  [/\bhey\b/gi, "Hello"],
  [/\bjust wanted to let you know that\b/gi, "I am writing to inform you that"],
  [/\bjust wanted to\b/gi, "I would like to"],
  [/\bgonna\b/gi, "going to"],
  [/\bwanna\b/gi, "want to"],
  [/\ba bit late\b/gi, "slightly delayed"],
  [/\bran into\b/gi, "encountered"],
  [/\bsome unexpected bugs\b/gi, "unforeseen technical issues"],
  [/\bbugs\b/gi, "technical issues"],
  [/\breally hard\b/gi, "diligently"],
  [/\basap\b/gi, "as soon as possible"],
  [
    /\bthanks for understanding[.!]*/gi,
    "Thank you for your patience and understanding.",
  ],
  [/\bthanks\b/gi, "Thank you"],
  [/\bcan't\b/gi, "cannot"],
  [/\bwon't\b/gi, "will not"],
  [/\bdon't\b/gi, "do not"],
  [/\bdoesn't\b/gi, "does not"],
  [/\bwe're\b/gi, "we are"],
  [/\bit's\b/gi, "it is"],
  [/\bthey're\b/gi, "they are"],
  [/\bi'm\b/gi, "I am"],
  [/\breally big\b/gi, "significant"],
  [/\breally important\b/gi, "essential"],
  [/\bget\b/gi, "obtain"],
  [/\bfix\b/gi, "resolve"],
  [/\bhelp\b/gi, "assist"],
  [/\bmake sure\b/gi, "ensure"],
  [/\ba lot of\b/gi, "numerous"],
  [/\bpretty good\b/gi, "satisfactory"],
  [/!/g, "."],
];

const CASUAL_MAP: [RegExp, string][] = [
  [/\bdear team\b/gi, "Hey team"],
  [/\bi am writing to inform you that\b/gi, "Just a quick heads-up that"],
  [/\butilize\b/gi, "use"],
  [/\bapproximately\b/gi, "about"],
  [/\bhowever,\b/gi, "still,"],
  [/\btherefore,\b/gi, "so"],
  [/\bconsequently,\b/gi, "as a result,"],
  [/\bdo not\b/gi, "don't"],
  [/\bdoes not\b/gi, "doesn't"],
  [/\bcannot\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bwe are\b/gi, "we're"],
  [/\bit is\b/gi, "it's"],
  [/\bthey are\b/gi, "they're"],
  [/\bi am\b/gi, "I'm"],
  [/\bencountered\b/gi, "ran into"],
  [/\bsignificant\b/gi, "huge"],
  [/\bessential\b/gi, "super important"],
  [/\borganization\b/gi, "team"],
  [/\bcurrently\b/gi, "right now"],
  [/\bnumerous\b/gi, "tons of"],
];

const SHORTEN_MAP: [RegExp, string][] = [
  [/\bin order to\b/gi, "to"],
  [/\bactually\s+/gi, ""],
  [/\breally\s+/gi, ""],
  [/\bvery\s+/gi, ""],
  [/\bin the near future\b/gi, "soon"],
  [
    /\bit is important for our entire organization to take the time to carefully review\b/gi,
    "our organization should review",
  ],
  [/\bit is important for\b/gi, ""],
  [/\btake the time to\b/gi, ""],
  [/\ball of the existing\b/gi, "our"],
  [/\bthat we currently use on a day-to-day basis\b/gi, "used daily"],
  [/\bon a day-to-day basis\b/gi, "daily"],
  [/\bevery single day\b/gi, "daily"],
  [/\bjust wanted to let you know that\b/gi, "Quick update:"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bat this point in time\b/gi, "now"],
  [/\bfor the purpose of\b/gi, "for"],
  [/\ba large number of\b/gi, "many"],
  [/\bin spite of the fact that\b/gi, "although"],
  [/\bwith regard to\b/gi, "about"],
];

const STANDARD_SETS: [RegExp, string][][] = [
  [
    [/\bchanging the way\b/gi, "transforming how"],
    [/\bevery single day\b/gi, "each day"],
    [/\bsmart writing tools\b/gi, "intelligent writing assistants"],
    [/\bquickly rephrase sentences\b/gi, "rapidly rework phrasing"],
    [/\bfix mistakes\b/gi, "correct errors"],
    [/\bspend more time focusing on\b/gi, "dedicate more energy to"],
    [/\bclear ideas\b/gi, "strong concepts"],
    [/\bgetting stuck on wording\b/gi, "struggling with word choice"],
    [/\bimportant\b/gi, "essential"],
    [/\bquickly\b/gi, "rapidly"],
    [/\bhelp\b/gi, "enable"],
    [/\bmake\b/gi, "create"],
    [/\buse\b/gi, "leverage"],
    [/\bshow\b/gi, "demonstrate"],
    [/\bstart\b/gi, "begin"],
    [/\bgood\b/gi, "effective"],
    [/\bbig\b/gi, "major"],
    [/\bproblems\b/gi, "challenges"],
    [/\bwork\b/gi, "collaborate"],
  ],
  [
    [/\bchanging the way\b/gi, "reshaping how"],
    [/\bevery single day\b/gi, "day by day"],
    [/\bsmart writing tools\b/gi, "modern AI editors"],
    [/\bquickly rephrase sentences\b/gi, "effortlessly refine wording"],
    [/\bfix mistakes\b/gi, "polish grammar"],
    [/\bspend more time focusing on\b/gi, "focus their attention on"],
    [/\bclear ideas\b/gi, "compelling ideas"],
    [/\bgetting stuck on wording\b/gi, "worrying about exact phrasing"],
    [/\bimportant\b/gi, "vital"],
    [/\bquickly\b/gi, "instantly"],
    [/\bhelp\b/gi, "support"],
    [/\bmake\b/gi, "produce"],
    [/\buse\b/gi, "rely on"],
    [/\bshow\b/gi, "illustrate"],
    [/\bstart\b/gi, "kick off"],
    [/\bgood\b/gi, "solid"],
    [/\bbig\b/gi, "substantial"],
    [/\bproblems\b/gi, "obstacles"],
  ],
];

const EXPAND_MAP: [RegExp, string][] = [
  [/\bchanging\b/gi, "fundamentally reshaping"],
  [/\bquickly\b/gi, "efficiently and accurately"],
  [/\bfix\b/gi, "identify and resolve"],
  [/\bimportant\b/gi, "critically important"],
  [/\bresults\b/gi, "measurable outcomes"],
  [/\bideas\b/gi, "well-structured ideas"],
  [/\bteam\b/gi, "entire team"],
  [/\bupdate\b/gi, "detailed progress update"],
  [/\bopportunity\b/gi, "valuable strategic opportunity"],
];

function applyGrammar(text: string): string {
  let result = text;
  for (const [regex, replacement] of GRAMMAR_RULES) {
    if (typeof replacement === "function") {
      result = result.replace(regex, replacement);
    } else {
      result = result.replace(regex, replacement);
    }
  }
  return result;
}

function polishSentences(text: string): string {
  return text
    .split(/\n+/)
    .map((paragraph) => {
      const trimmed = paragraph
        .trim()
        .replace(/\s{2,}/g, " ")
        .replace(/\.{2,}/g, ".");
      if (!trimmed) return "";
      const capitalized = trimmed[0].toUpperCase() + trimmed.slice(1);
      if (!/[.!?]$/.test(capitalized)) {
        return `${capitalized}.`;
      }
      return capitalized;
    })
    .filter(Boolean)
    .join("\n\n");
}

function lowerFirst(str: string): string {
  if (!str) return "";
  return str[0].toLowerCase() + str.slice(1);
}

export function demoRewrite(
  input: string,
  mode: RewriteModeId,
  variation = 0
): string {
  const cleaned = input.trim();
  if (!cleaned) return "";

  let output = applyGrammar(cleaned);

  switch (mode) {
    case "fluency": {
      output = output.replace(/\s+([.,!?;:])/g, "$1");
      output = polishSentences(output);
      break;
    }

    case "formal": {
      for (const [pattern, replacement] of FORMAL_MAP) {
        output = replaceWord(output, pattern, replacement);
      }
      output = polishSentences(output);
      break;
    }

    case "casual": {
      for (const [pattern, replacement] of CASUAL_MAP) {
        output = replaceWord(output, pattern, replacement);
      }
      output = polishSentences(output);
      break;
    }

    case "shorten": {
      for (const [pattern, replacement] of SHORTEN_MAP) {
        output = replaceWord(output, pattern, replacement);
      }
      output = output.replace(/\s{2,}/g, " ").replace(/\s+([.,!?;:])/g, "$1");
      output = polishSentences(output);
      break;
    }

    case "expand": {
      for (const [pattern, replacement] of EXPAND_MAP) {
        output = replaceWord(output, pattern, replacement);
      }
      const polished = polishSentences(output);
      const sentences = polished.split(/(?<=[.!?])\s+/).filter(Boolean);

      if (sentences.length >= 2 && sentences[1].length > 1) {
        sentences[1] = `Furthermore, ${lowerFirst(sentences[1])}`;
        output = sentences.join(" ");
      } else if (polished) {
        output = `${polished} Taken together, this ensures greater clarity and stronger overall impact for the reader.`;
      }
      break;
    }

    case "standard":
    default: {
      const set = STANDARD_SETS[Math.abs(variation) % STANDARD_SETS.length];
      for (const [pattern, replacement] of set) {
        output = replaceWord(output, pattern, replacement);
      }
      output = polishSentences(output);
      break;
    }
  }

  // Ensure the output refreshes safely even on short unfamiliar inputs (and never crashes on punctuation-only strings)
  if (!output || output.toLowerCase() === cleaned.toLowerCase()) {
    const trimmedNoDot = cleaned.replace(/[.!?]+$/, "").trim();
    if (!trimmedNoDot) {
      return cleaned;
    }
    switch (mode) {
      case "formal":
        return `Please note that ${lowerFirst(trimmedNoDot)}.`;
      case "casual":
        return `Simply put, ${lowerFirst(trimmedNoDot)}.`;
      case "expand":
        return `${polishSentences(cleaned)} In practical terms, this highlights the core point with added clarity and context.`;
      case "shorten":
      case "fluency":
        return polishSentences(cleaned);
      default:
        return variation % 2 === 0
          ? `In other words, ${lowerFirst(trimmedNoDot)}.`
          : `Put differently, ${lowerFirst(trimmedNoDot)}.`;
    }
  }

  return output;
}
