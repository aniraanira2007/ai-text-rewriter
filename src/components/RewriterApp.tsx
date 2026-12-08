"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  ClipboardPaste,
  Clock,
  Copy,
  Crown,
  Download,
  Highlighter,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  MAX_INPUT_CHARS,
  MODE_MAP,
  REWRITE_MODES,
  SAMPLE_TEXTS,
  type RewriteModeId,
} from "@/lib/modes";
import { computeHighlightDiff, countWords } from "@/lib/diff";
import { ProModal } from "./ProModal";

type EngineName = "gemini" | "openai" | "ollama" | "demo";

interface RewriteResponse {
  rewrittenText: string;
  mode: RewriteModeId;
  engine: EngineName;
  model: string;
  isPro?: boolean;
  maxChars?: number;
  stats: {
    originalWords: number;
    rewrittenWords: number;
  };
  usage: {
    usedToday: number;
    dailyLimit: number;
    remainingToday: number | null;
  };
  error?: string;
  code?: string;
}

interface HistoryEntry {
  id: string;
  originalText: string;
  rewrittenText: string;
  mode: RewriteModeId;
  createdAt: number;
}

const HISTORY_STORAGE_KEY = "ai_text_rewriter_history_v1";
const MAX_HISTORY_ITEMS = 6;

interface RewriterAppProps {
  defaultMode?: RewriteModeId;
  title?: string;
  subtitle?: string;
}

export function RewriterApp({
  defaultMode = "standard",
  title = "AI Text Rewriter",
  subtitle = "Rewrite any text instantly using AI.",
}: RewriterAppProps = {}) {
  const [inputText, setInputText] = useState("");
  const [lastSubmittedText, setLastSubmittedText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [mode, setMode] = useState<RewriteModeId>(defaultMode);
  const [variation, setVariation] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [highlightChanges, setHighlightChanges] = useState(true);
  const [engine, setEngine] = useState<EngineName | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [maxChars, setMaxChars] = useState(MAX_INPUT_CHARS);
  const [dailyLimit, setDailyLimit] = useState(20);
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/rewrite")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            engine?: EngineName;
            dailyLimit?: number;
            remainingToday?: number | null;
            isPro?: boolean;
            maxChars?: number;
          } | null
        ) => {
          if (!active || !data) return;
          if (data.engine) setEngine(data.engine);
          if (typeof data.isPro === "boolean") setIsPro(data.isPro);
          if (typeof data.maxChars === "number") setMaxChars(data.maxChars);
          if (typeof data.dailyLimit === "number") {
            setDailyLimit(data.dailyLimit);
          }
          if (typeof data.remainingToday === "number") {
            setRemainingToday(data.remainingToday);
          } else if (data.isPro) {
            setRemainingToday(null);
          }
        }
      )
      .catch(() => {
        // Non-fatal; defaults work gracefully
      });

    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as HistoryEntry[];
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, MAX_HISTORY_ITEMS));
        }
      }
    } catch {
      // Ignore storage read errors
    }

    return () => {
      active = false;
    };
  }, []);

  function handleProStatusChange(active: boolean, nextMaxChars: number) {
    setIsPro(active);
    setMaxChars(nextMaxChars);
    setIsRateLimited(false);
    setError(null);
    if (active) {
      setRemainingToday(null);
    } else {
      fetch("/api/rewrite")
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { remainingToday?: number | null } | null) => {
          if (typeof d?.remainingToday === "number") {
            setRemainingToday(d.remainingToday);
          }
        })
        .catch(() => {});
    }
    window.dispatchEvent(
      new CustomEvent("atr-pro-change", { detail: { active } })
    );
  }

  function saveToHistory(
    originalText: string,
    rewrittenText: string,
    usedMode: RewriteModeId
  ) {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      originalText,
      rewrittenText,
      mode: usedMode,
      createdAt: Date.now(),
    };
    setHistory((prev) => {
      const deduped = prev.filter(
        (item) =>
          !(item.originalText === originalText && item.mode === usedMode)
      );
      const next = [entry, ...deduped].slice(0, MAX_HISTORY_ITEMS);
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }

  function clearHistory() {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  function restoreHistoryEntry(entry: HistoryEntry) {
    setInputText(entry.originalText);
    setLastSubmittedText(entry.originalText);
    setOutputText(entry.rewrittenText);
    setMode(entry.mode);
    setError(null);
    setCopied(false);
  }

  const inputWords = useMemo(() => countWords(inputText), [inputText]);
  const outputWords = useMemo(() => countWords(outputText), [outputText]);

  const wordDeltaLabel = useMemo(() => {
    if (!outputText || !lastSubmittedText) return null;
    const orig = countWords(lastSubmittedText);
    const rewr = countWords(outputText);
    if (orig === 0) return null;
    const pct = Math.round(((rewr - orig) / orig) * 100);
    if (pct === 0) return "Same length";
    if (pct < 0) return `${Math.abs(pct)}% shorter`;
    return `${pct}% longer`;
  }, [lastSubmittedText, outputText]);

  const diffSegments = useMemo(() => {
    if (!outputText) return [];
    if (!highlightChanges || !lastSubmittedText) {
      return [{ text: outputText, changed: false }];
    }
    return computeHighlightDiff(lastSubmittedText, outputText);
  }, [highlightChanges, lastSubmittedText, outputText]);

  async function runRewrite(
    overrideText?: string,
    overrideMode?: RewriteModeId,
    nextVariation = 0
  ) {
    const textToRewrite = (overrideText ?? inputText).trim();
    const targetMode = overrideMode ?? mode;

    if (!textToRewrite) {
      setError("Paste or type some text first.");
      textareaRef.current?.focus();
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsRateLimited(false);
    setCopied(false);

    try {
      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToRewrite,
          mode: targetMode,
          variation: nextVariation,
        }),
      });

      const data = (await response.json()) as RewriteResponse;

      if (!response.ok) {
        setError(data.error || "Failed to rewrite text. Please try again.");
        if (response.status === 429 || data.code === "RATE_LIMIT_EXCEEDED") {
          setIsRateLimited(true);
          setRemainingToday(0);
        }
        return;
      }

      setOutputText(data.rewrittenText);
      setLastSubmittedText(textToRewrite);
      setVariation(nextVariation);
      saveToHistory(textToRewrite, data.rewrittenText, targetMode);
      if (data.engine) setEngine(data.engine);
      if (typeof data.isPro === "boolean") setIsPro(data.isPro);
      if (typeof data.maxChars === "number") setMaxChars(data.maxChars);
      if (data.usage) {
        setDailyLimit(data.usage.dailyLimit);
        setRemainingToday(data.usage.remainingToday);
      }
    } catch {
      setError("Network error while contacting the rewriter. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handlePaste() {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setInputText(clip.slice(0, maxChars));
        setError(null);
      }
    } catch {
      textareaRef.current?.focus();
    }
  }

  function handleClear() {
    setInputText("");
    setOutputText("");
    setLastSubmittedText("");
    setError(null);
    setIsRateLimited(false);
    setVariation(0);
    textareaRef.current?.focus();
  }

  function handleUseOutputAsInput() {
    if (!outputText) return;
    setInputText(outputText.slice(0, maxChars));
    setOutputText("");
    setLastSubmittedText("");
    setVariation(0);
    setError(null);
    textareaRef.current?.focus();
  }

  async function handleCopy() {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement("textarea");
      el.value = outputText;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleDownload() {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rewritten-${mode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleSampleClick(sampleText: string, sampleMode: RewriteModeId) {
    setInputText(sampleText);
    setMode(sampleMode);
    setError(null);
    void runRewrite(sampleText, sampleMode, 0);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isLoading && inputText.trim()) {
        void runRewrite(undefined, undefined, 0);
      }
    }
  }

  const activeMode = MODE_MAP[mode];

  return (
    <>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-bold text-slate-900 tracking-tight shrink-0"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-base sm:text-lg">AI Text Rewriter</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors"
            >
              How it works
            </a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">
              FAQ
            </a>
            <Link
              href="/about"
              className="hover:text-slate-900 transition-colors"
            >
              About
            </Link>
            <Link
              href="/privacy"
              className="hover:text-slate-900 transition-colors"
            >
              Privacy
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {isPro ? (
              <span className="hidden sm:inline-flex items-center whitespace-nowrap rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mr-1.5" />
                Pro · Unlimited
              </span>
            ) : (
              remainingToday !== null && (
                <span
                  title="Free daily rewrites remaining"
                  className="hidden sm:inline-flex items-center whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5" />
                  {remainingToday} / {dailyLimit} free today
                </span>
              )
            )}
            <button
              type="button"
              onClick={() => setIsProModalOpen(true)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isPro
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              <Crown className="h-3.5 w-3.5 text-amber-400" />
              {isPro ? "Pro Plan" : "Go Pro"}
            </button>
          </div>
        </div>
      </header>

      {/* Hero + Rewriter Workspace */}
      <section className="pt-8 sm:pt-12 pb-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          {/* Compact Hero Header */}
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              {subtitle}
            </p>
          </div>

          {/* Main Tool Card */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60 overflow-hidden">
            {/* Mode Selector Bar */}
            <div className="border-b border-slate-200 bg-slate-50/70 px-4 sm:px-5 py-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Rewrite modes"
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
                >
                  {REWRITE_MODES.map((m) => {
                    const isActive = m.id === mode;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setMode(m.id);
                          setVariation(0);
                        }}
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:bg-white hover:text-slate-900"
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 hidden lg:block truncate">
                  {activeMode.shortDesc}
                </p>
              </div>
            </div>

            {/* Dual-Pane Editor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {/* Left Pane: Input */}
              <div className="flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-white">
                  <label
                    htmlFor="source-text"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Original Text
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePaste}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      Paste
                    </button>
                    {inputText && (
                      <button
                        type="button"
                        onClick={handleClear}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative flex-1 flex flex-col">
                  <textarea
                    ref={textareaRef}
                    id="source-text"
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value.slice(0, maxChars));
                      if (error) setError(null);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Paste or type your text here to rewrite it instantly..."
                    rows={10}
                    className="w-full flex-1 min-h-[240px] sm:min-h-[280px] resize-none border-0 bg-transparent p-4 sm:p-5 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />

                  {/* Quick Samples Bar when input is empty */}
                  {!inputText && (
                    <div className="px-4 sm:px-5 pb-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">
                        Or try an instant example:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {SAMPLE_TEXTS.map((sample) => (
                          <button
                            key={sample.label}
                            type="button"
                            onClick={() =>
                              handleSampleClick(sample.text, sample.mode)
                            }
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
                          >
                            {sample.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 border-t border-slate-100 bg-slate-50/40 text-xs text-slate-500">
                  <span>
                    {inputWords} {inputWords === 1 ? "word" : "words"}
                  </span>
                  <span
                    className={
                      inputText.length > maxChars * 0.9
                        ? "text-amber-600 font-medium"
                        : ""
                    }
                  >
                    {inputText.length.toLocaleString()} /{" "}
                    {maxChars.toLocaleString()} chars
                  </span>
                </div>
              </div>

              {/* Right Pane: Output */}
              <div className="flex flex-col bg-slate-50/35">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-white/70">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Rewritten Text
                  </span>

                  <div className="flex flex-wrap items-center gap-1">
                    {outputText && (
                      <>
                        <button
                          type="button"
                          onClick={() => setHighlightChanges((v) => !v)}
                          title="Highlight changed words"
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            highlightChanges
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          }`}
                        >
                          <Highlighter className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Diff</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleUseOutputAsInput}
                          title="Move rewritten text to input for another pass"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void runRewrite(undefined, undefined, variation + 1)
                          }
                          disabled={isLoading}
                          title="Generate another variation"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${
                              isLoading ? "animate-spin" : ""
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={handleDownload}
                          title="Download as .txt"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            copied
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-900 text-white hover:bg-slate-800"
                          }`}
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div
                  aria-live="polite"
                  className="flex-1 min-h-[240px] sm:min-h-[280px] p-4 sm:p-5 text-[15px] leading-relaxed text-slate-900"
                >
                  {isLoading ? (
                    <div className="space-y-3 pt-1">
                      <div className="h-4 w-11/12 rounded-md skeleton-line" />
                      <div className="h-4 w-full rounded-md skeleton-line" />
                      <div className="h-4 w-4/5 rounded-md skeleton-line" />
                      <div className="h-4 w-9/12 rounded-md skeleton-line" />
                      <p className="pt-3 text-xs text-indigo-600 font-medium flex items-center gap-1.5">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Rewriting with {activeMode.label} mode...
                      </p>
                    </div>
                  ) : outputText ? (
                    <div className="whitespace-pre-wrap select-text">
                      {diffSegments.map((seg, idx) =>
                        seg.changed ? (
                          <mark
                            key={idx}
                            className="rounded-xs bg-indigo-100/80 text-indigo-950 px-0.5"
                          >
                            {seg.text}
                          </mark>
                        ) : (
                          <span key={idx}>{seg.text}</span>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4">
                      <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mb-3">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-medium text-slate-600">
                        Your rewritten text will appear here
                      </p>
                      <p className="mt-1 text-xs text-slate-400 max-w-xs">
                        Paste text on the left, pick a mode, and click{" "}
                        <strong className="text-slate-500">Rewrite</strong>.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 border-t border-slate-100 bg-slate-50/40 text-xs text-slate-500">
                  <span>
                    {outputWords} {outputWords === 1 ? "word" : "words"}
                  </span>
                  {wordDeltaLabel ? (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                      {wordDeltaLabel}
                    </span>
                  ) : (
                    <span className="text-slate-400">Ready</span>
                  )}
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-rose-50 border-t border-rose-200 text-sm text-rose-800"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {isRateLimited && (
                  <button
                    type="button"
                    onClick={() => setIsProModalOpen(true)}
                    className="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer"
                  >
                    Upgrade to Pro
                  </button>
                )}
              </div>
            )}

            {/* Primary Action Footer Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-200 bg-white">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                {engine === "gemini" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Live AI · Gemini
                  </span>
                )}
                {engine === "openai" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Live AI · OpenAI
                  </span>
                )}
                {engine === "ollama" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Live AI · Local Ollama
                  </span>
                )}
                {engine === "demo" && (
                  <span
                    title="Add GEMINI_API_KEY, OPENAI_API_KEY, or OLLAMA_BASE_URL in .env.local to switch to live LLM rewriting"
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/70 px-2.5 py-1 font-medium text-amber-800"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Demo Engine · Add API key for Live AI
                  </span>
                )}
                <span className="hidden md:inline text-slate-400">
                  Press{" "}
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-sans text-slate-600">
                    Ctrl
                  </kbd>{" "}
                  +{" "}
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-sans text-slate-600">
                    Enter
                  </kbd>
                </span>
              </div>

              <button
                type="button"
                onClick={() => void runRewrite(undefined, undefined, 0)}
                disabled={isLoading || !inputText.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Rewriting...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Rewrite
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Trust Micro-Badges */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span>✓ Instant rewrite</span>
            <span>✓ No login required</span>
            <span>✓ 6 tone & grammar modes</span>
            <span>✓ Free daily usage</span>
          </div>

          {/* Browser-only Recent History (only shown once user has rewrites) */}
          {history.length > 0 && (
            <div className="mt-7 rounded-2xl border border-slate-200/90 bg-white/90 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-indigo-500" />
                  Recent Rewrites (saved only in this browser)
                </div>
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-xs font-medium text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Clear history
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => restoreHistoryEntry(item)}
                    className="group text-left rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {MODE_MAP[item.mode]?.label ?? item.mode}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {countWords(item.rewrittenText)} words
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed group-hover:text-slate-900">
                      {item.rewrittenText}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <ProModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
        dailyLimit={dailyLimit}
        isPro={isPro}
        onProStatusChange={handleProStatusChange}
      />
    </>
  );
}
