"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, Send } from "lucide-react";

export function ContactForm({ contactEmail }: { contactEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deliveryState, setDeliveryState] = useState<
    "idle" | "sent" | "mailto"
  >("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setIsSending(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
      });
      const data = (await res.json()) as {
        delivered?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Could not submit your message.");
        return;
      }

      setDeliveryState(data.delivered ? "sent" : "mailto");
    } catch {
      setDeliveryState("mailto");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Mail className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Direct Email
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
            >
              {contactEmail}
            </a>
          </div>
        </div>
        <a
          href={`mailto:${contactEmail}?subject=AI%20Text%20Rewriter%20Inquiry`}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Open Mail App
        </a>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        {deliveryState !== "idle" ? (
          <div className="text-center py-6">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              {deliveryState === "sent"
                ? "Message sent!"
                : "Message ready to send!"}
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              {deliveryState === "sent"
                ? `Thanks${name ? `, ${name}` : ""}. Your message has been delivered and we will reply to ${email} soon.`
                : `Thanks${name ? `, ${name}` : ""}. Click below to open your email app with your message pre-filled.`}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              {deliveryState === "mailto" && (
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    `Message from ${name || "AI Text Rewriter Visitor"}`
                  )}&body=${encodeURIComponent(
                    `${message}\n\nReply to: ${email || "N/A"}`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  <Send className="h-4 w-4" />
                  Send via Email
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setDeliveryState("idle");
                  setMessage("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Write Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden anti-spam honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Message
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
