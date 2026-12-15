# kolorb

**English** | [한국어](README.ko.md)

[![CI](https://github.com/eitur/kolorb/actions/workflows/ci.yml/badge.svg)](https://github.com/eitur/kolorb/actions/workflows/ci.yml)

A three-language (Traditional Chinese / Simplified Chinese / Korean) personal color quiz. Answer 10 questions and get one of four seasonal types (spring, summer, autumn, winter), plus an "also close to..." second type when the result is a near tie, a small color palette for the result, and a share link for each result. Each language has its own page title, description and hreflang links for search engines.

**Live demo:** https://kolorb.vercel.app

> The result is a quick, preliminary reference based on simple vote counting. It is **not** a professional color analysis, and the result page says so.

## How the result is calculated

1. Every question has four options, and each option gives 1 point to one season.
2. The season with the most points is the primary type.
3. If the runner-up is within 2 points of the winner, it is shown as "also close to...". The threshold lives in [`src/data/config.ts`](src/data/config.ts).
4. Exact ties are broken by a fixed order (spring, summer, autumn, winter), so the same answers always produce the same result.

The scoring is a pure function ([`src/lib/scoring.ts`](src/lib/scoring.ts)): answers in, scores and result out. It knows nothing about screens or languages.

## Design choices

The code is split into three layers that only meet through shared ids (`q3`, `spring`, ...):

| Layer | Where | What it knows |
| --- | --- | --- |
| Text | `messages/*.json` | What each question and result says, per language |
| Data | `src/data/` | Which option gives points to which season |
| Logic | `src/lib/scoring.ts` | How to turn answers into a result |

Why this way:

- Adding a language means adding one JSON file. Scoring and question data are untouched.
- Changing the weights or the "close to" threshold does not touch any UI or translation.
- The scoring function is easy to test because it has no dependencies on React, routing, or text.
- A test ([`src/i18n/messages.test.ts`](src/i18n/messages.test.ts)) checks that all three language files have exactly the same keys, so a missing translation fails the test suite instead of showing up as a blank on the page.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) with React 19 and TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4
- [next-intl](https://next-intl.dev) for locale routing (`/zh-TW`, `/zh-CN`, `/ko`) and translations
- [Vitest](https://vitest.dev) for tests
- [GitHub Actions](https://docs.github.com/actions) CI: lint, type check, tests and a production build on every push and pull request
- Deployed on [Vercel](https://vercel.com), auto-deployed from `main`

## Run it locally

Requires Node.js 20.9 or newer (developed on Node 24).

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run lint
npm run typecheck
npm run build
```

## Project structure

```
messages/            Translations (zh-TW, zh-CN, ko)
src/
  app/[locale]/      Pages: home, quiz, and shared result
  components/        QuizFlow (one question at a time) and QuizResult
  data/              Question ids, option weights, thresholds, season palettes, types
  i18n/              Locale routing and request config, translation key test
  lib/               Scoring logic, SEO link helper, saved-answer restore (zod-checked), and their tests
  proxy.ts           Adds the locale prefix to URLs that lack one
```

## Privacy

The app sends nothing to any server and has no database. Your answers are kept only in your own browser's `sessionStorage`, so they survive a page refresh but disappear when you close the tab. It never uses the camera or asks for photos or personal details.

## Known limitations and roadmap

- There is no Open Graph preview image yet, so shared links show text only.
- There is no language switcher: a shared link opens in the language it was shared in.
- After a refresh the quiz restarts at question 1 with your earlier answers still selected (only answers are saved, not the current position). Closing the tab clears them.
- Planned: an optional, anonymous feedback form stored in Supabase (no names, emails, or other identifying data), with input validated using zod on the server.
- Possible later: AI-written explanation text for the result page. AI would only write wording; the type itself will always come from the deterministic scoring function.
