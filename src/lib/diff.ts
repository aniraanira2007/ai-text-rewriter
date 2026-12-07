export interface DiffSegment {
  text: string;
  changed: boolean;
}

function tokenize(text: string): string[] {
  return text.match(/\S+|\s+/g) ?? [];
}

/**
 * Highlights words in `rewritten` that do not appear in the LCS with `original`.
 * Unicode-aware so non-English scripts (Spanish, Thai, Vietnamese, Arabic, etc.) diff accurately.
 */
export function computeHighlightDiff(
  original: string,
  rewritten: string
): DiffSegment[] {
  const origWords = original.trim().split(/\s+/).filter(Boolean);
  const tokens = tokenize(rewritten);

  // Guard for very long texts so diff stays instant
  if (origWords.length > 400 || tokens.length > 900) {
    return [{ text: rewritten, changed: false }];
  }

  const rewrWords: string[] = [];
  const tokenToWordIdx: number[] = [];

  for (const tok of tokens) {
    if (/^\s+$/.test(tok)) {
      tokenToWordIdx.push(-1);
    } else {
      tokenToWordIdx.push(rewrWords.length);
      rewrWords.push(tok);
    }
  }

  const m = origWords.length;
  const n = rewrWords.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  const normalize = (w: string) =>
    w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

  for (let i = m - 1; i >= 0; i--) {
    const ow = normalize(origWords[i]);
    for (let j = n - 1; j >= 0; j--) {
      if (ow && ow === normalize(rewrWords[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const matchedRewr = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    const ow = normalize(origWords[i]);
    if (ow && ow === normalize(rewrWords[j])) {
      matchedRewr.add(j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const segments: DiffSegment[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const wIdx = tokenToWordIdx[idx];
    const changed = wIdx !== -1 && !matchedRewr.has(wIdx);
    const prev = segments[segments.length - 1];
    if (prev && prev.changed === changed) {
      prev.text += tokens[idx];
    } else {
      segments.push({ text: tokens[idx], changed });
    }
  }

  return segments;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
