# AI Text Rewriter

A production-ready, zero-login **AI Text Rewriter** built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, ready to deploy on **Vercel** or **Netlify**.

## What’s Included

- **Instant Dual-Pane Rewriter**: Paste text, pick from 6 modes (`Standard`, `Fix Grammar`, `Formal`, `Casual`, `Shorten`, `Expand`), press `Ctrl + Enter` or click **Rewrite**, and copy or download the result.
- **Real-World UX Polish**: Word-level diff highlighting, **Use output as input** swap button, browser-only recent rewrite history (`localStorage`), and instant example chips.
- **Flexible AI Backend (`/api/rewrite`)**:
  - **Google Gemini** (`GEMINI_API_KEY`, default `gemini-2.5-flash`)
  - **OpenAI / Groq / OpenRouter** (`OPENAI_API_KEY` + optional `OPENAI_BASE_URL`)
  - **Built-in Demo Engine** fallback when no key is set yet
  - Built-in daily per-IP rate limiting, 25s upstream timeouts, `maxDuration = 30s`, and `/api/health` uptime endpoint
- **Production SEO & AdSense Readiness**:
  - Dynamic favicon (`/icon`), Apple Touch Icon (`/apple-icon`), 1200×630 social share preview (`/opengraph-image`), and PWA `manifest.webmanifest`
  - Automatic `/robots.txt`, `/sitemap.xml`, and `/ads.txt`
  - Complete trust pages required for AdSense approval: `/about`, `/contact`, `/privacy`, `/terms`, plus custom `404` and Error pages
  - Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`)
  - Drop-in Google AdSense (`NEXT_PUBLIC_ADSENSE_CLIENT_ID`), Google Analytics 4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`), Cookie Notice, and Stripe/Lemon Squeezy Pro checkout (`NEXT_PUBLIC_PRO_CHECKOUT_URL`)

## Launch Checklist

1. **Add an AI API key** in `.env.local` (for local testing) and in your hosting dashboard:
   - Recommended: Create a free/low-cost key at [Google AI Studio](https://aistudio.google.com/apikey) and set `GEMINI_API_KEY=...`
   - Or use OpenAI (`OPENAI_API_KEY=...`)
2. **Push to GitHub & Deploy**:
   - **Vercel (recommended)**: Import repo at [vercel.com](https://vercel.com), add env vars from `.env.example`, and click **Deploy**. (`vercel.json` is preconfigured.)
   - **Netlify**: Import repo at [netlify.com](https://netlify.com). (`netlify.toml` is preconfigured.)
3. **Connect Your Domain & Submit Sitemap**:
   - Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`
   - Submit `https://yourdomain.com/sitemap.xml` in Google Search Console
4. **Turn On Monetization**:
   - **Google AdSense**: Set `NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXX` (automatically activates ad slots, `/ads.txt`, and the cookie notice)
   - **Pro Subscriptions**: Create a Stripe Payment Link or Lemon Squeezy checkout URL and set `NEXT_PUBLIC_PRO_CHECKOUT_URL`
   - **Analytics**: Set `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX`
