import { ImageResponse } from "next/og";

export const alt = "AI Text Rewriter — Rewrite any text instantly using AI.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" />
            </svg>
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            AI Text Rewriter
          </div>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#0f172a",
              maxWidth: 960,
            }}
          >
            Rewrite any text instantly using AI.
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#475569",
              maxWidth: 880,
            }}
          >
            Paraphrase sentences, fix grammar, polish emails, and rewrite essays
            in one click - no login required.
          </div>
        </div>

        {/* Mode pills */}
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {[
            "Standard",
            "Fix Grammar",
            "Formal",
            "Casual",
            "Shorten",
            "Expand",
          ].map((label, i) => (
            <div
              key={label}
              style={{
                padding: "12px 22px",
                borderRadius: 12,
                fontSize: 22,
                fontWeight: 600,
                background: i === 0 ? "#4f46e5" : "#ffffff",
                color: i === 0 ? "#ffffff" : "#334155",
                border: i === 0 ? "none" : "1px solid #cbd5e1",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
