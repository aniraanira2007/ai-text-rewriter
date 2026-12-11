# AI Text Rewriter

A production-ready, zero-login **AI Text Rewriter** built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, ready to deploy on **Vercel** or **Netlify**.

## Whatâ€™s Included

- **5 SEO-Targeted Writing Tool Pages**:
  - `/` â€” **AI Text Rewriter** (`Standard` mode)
  - `/paraphrase-tool` â€” **AI Paraphrase Tool** (`Standard` mode)
  - `/grammar-fixer` â€” **AI Grammar Fixer** (`Fix Grammar` mode)
  - `/essay-rewriter` â€” **AI Essay Rewriter** (`Formal` mode)
  - `/article-rewriter` â€” **AI Article Rewriter** (`Standard` mode)
- **Fast Dual-Pane Editor**: 6 modes (`Standard`, `Fix Grammar`, `Formal`, `Casual`, `Shorten`, `Expand`), `Ctrl + Enter` shortcut, Unicode-aware word diff highlighting, swap output-to-input, copy/download `.txt`, and browser-only recent history.
- **Flexible AI Backend (`/api/rewrite`)**:
  - **Google Gemini** (`GEMINI_API_KEY`, default `gemini-3.5-flash-lite`)
  - **OpenAI / Groq / OpenRouter** (`OPENAI_API_KEY` + optional `OPENAI_BASE_URL`)
  - **Local Ollama** (`OLLAMA_BASE_URL` + `OLLAMA_MODEL`)
  - **Built-in Demo Engine** fallback when no key is set yet
  - Hybrid daily rate limiter: automatically uses **Upstash Redis** (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) when configured, or in-memory fallback for zero-config launch.
- **Monetization Ready**:
  - **Paid Pro Subscriptions (`/api/pro`)**: Supports **Lemon Squeezy License API** or **Stripe/Gumroad access keys** (`PRO_ACCESS_KEYS`) with signed `HttpOnly` cookies unlocking unlimited rewrites, 25,000 characters, and an ad-free UI.
  - **Google AdSense**: Top & bottom ad slots (`NEXT_PUBLIC_ADSENSE_CLIENT_ID`, `NEXT_PUBLIC_ADSENSE_SLOT_TOP`, `NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM`), automatic `/ads.txt`, and GDPR Cookie Notice.
- **Trust, SEO & Ops**:
  - `/about`, `/contact` (with `/api/contact` + optional Resend email delivery + honeypot anti-spam), `/privacy`, `/terms`, custom `404` & `error` pages
  - Dynamic `/icon`, `/apple-icon`, `/opengraph-image`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/api/health`
  - Production HTTP security headers + `vercel.json` + `netlify.toml`

## Deploy Live Today (Vercel â€” 5 Minutes)

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repository.
2. Add your Environment Variables (see `.env.example`):
   - **Required for Live AI**: `GEMINI_API_KEY` (get one at [Google AI Studio](https://aistudio.google.com/apikey)) or `OPENAI_API_KEY`
   - **Recommended**: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CREATOR_NAME`, `NEXT_PUBLIC_CONTACT_EMAIL`
   - **Optional Scale & Monetization**: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_PRO_CHECKOUT_URL` + `LEMONSQUEEZY_ENABLED=true`, `NEXT_PUBLIC_ADSENSE_CLIENT_ID` + slot IDs, `RESEND_API_KEY`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`
3. Click **Deploy**.
4. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.
