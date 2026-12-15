# Design notes

Why kolorb is built the way it is: each decision, the alternatives I considered, and what I gave up.

## 1. Four seasons, not twelve

**Decision:** Four types (spring, summer, autumn, winter).
**Alternative:** The 12-tone system used by many Korean personal color services.
**Trade-off:** Four types keep the question set, the scoring, and the translated result text small enough to get right and test properly. Twelve types would roughly triple the content to write in three languages. The data model does not prevent adding more later.

## 2. Simple vote counting

**Decision:** Each option gives 1 point to one season. The highest total wins.
**Alternative:** Weighted scoring where one option can split points across several seasons.
**Trade-off:** Plain counting is easy to explain, easy to reason about, and easy to test with exact expected numbers. It is also less nuanced. The `weights` field on an option already allows split votes (`{ spring: 1, autumn: 0.5 }`), so moving to weighted scoring is a data change, not a code change.
**Honest limitation:** The questions are common, generic heuristics. I verified that the code scores them correctly; I did not validate them as a color-analysis method. That is why the UI calls the result a preliminary reference.

## 3. Scoring is a pure function

**Decision:** `scoreQuiz(answers)` takes answers and returns scores plus a primary and optional secondary type. No React, no routing, no text, no I/O.
**Why:** The same input always gives the same output, so it can be unit-tested without a browser. It also means AI (planned, optional) can only ever write wording around a result; it can never decide the type.
**Related:** `scoring.ts` skips unanswered or unknown ids instead of throwing. Checking input belongs at the boundary, not inside the scoring maths: restored answers are already validated with zod (see section 7), and the same approach will be used for feedback sent to a server.

## 4. Text, data, and logic are separate, joined by ids

**Decision:**

- `messages/*.json` holds all display text.
- `src/data/questions.ts` holds only question ids and option weights.
- `src/lib/scoring.ts` holds the logic.

They meet only through shared ids such as `q3`, option `b`, or `spring`. The quiz component looks up `Quiz.q3.text` for the words and `questions.ts` for the points.
**Alternative:** Put question text and weights in one object per question.
**Trade-off:** One object per question is easier to read at a glance, but then every translation edit touches scoring data, and a typo in one language could silently change scoring. With separate layers, adding a language is one new JSON file.
**Safety net:** `src/i18n/messages.test.ts` flattens each language file into a sorted list of key paths and asserts all three are identical, so a missing or misspelled key fails the tests.

## 5. The "also close to" rule

**Decision:** Show the runner-up when its score is within `SECONDARY_TYPE_MAX_GAP` (2 points) of the winner and is above zero. The threshold is in `src/data/config.ts`.
**Why a config value:** Tuning how generous the "close" rule is should not require touching logic.
**Testing:** There are tests at exactly the threshold (gap of 2, shown) and just past it (gap of 3, hidden), to pin down `<=` versus `<`. Those boundary tests pass the threshold as a literal argument instead of importing the config constant, so that changing the config later cannot silently move the boundary the test is checking. A separate end-to-end test uses the real default.

## 6. Deterministic tie-breaking

**Decision:** When scores tie, the earlier season in `SEASONS` wins (spring, summer, autumn, winter).
**Alternative:** Random choice, or showing both.
**Trade-off:** A fixed order is arbitrary but reproducible: the same answers always give the same result, which makes the behaviour testable. In an exact tie the runner-up is within the gap, so the user still sees both types.

## 7. Quiz state lives in the browser, on one route

**Decision:** `QuizFlow` is a client component. The current question and the answers so far are React state; there is one `/quiz` URL, and the result is shown by the same component once the last question is answered. The answers (not the current position) are also copied to `sessionStorage`, so a refresh keeps them.
**Alternatives:**

| Option | Gain | Cost |
| --- | --- | --- |
| One URL per question | Browser back button and deep links work | More routing and state-sharing code |
| Persist to `sessionStorage` (chosen, answers only) | Survives refresh, nothing leaves the browser | Extra code, edge cases (below) |
| Store on a server | Survives device changes | Needs a database, which phase 1 deliberately avoids |

**Why only answers, and why `sessionStorage`:** After a refresh the user restarts at question 1 with their choices still selected. That is enough to avoid redoing the quiz, and it avoids the extra edge cases of restoring a position. `sessionStorage` clears when the tab closes, which suits an anonymous quiz better than `localStorage`, which would keep data indefinitely.
**Edge cases handled:**

- Storage is read in a `useEffect` after the first render, not in the `useState` initial value. The server has no `sessionStorage`, and rendering different content on the server and in the browser causes a hydration mismatch.
- Saving is blocked until the restore has finished, otherwise the initial empty answers would overwrite the saved ones.
- Saved data is never trusted: `parseSavedAnswers` (`src/lib/savedAnswers.ts`) parses the JSON safely, checks the shape with zod, then keeps only entries whose question exists and whose option id belongs to that question. This covers hand-edited storage and data left by an older version of the quiz.
- Storage itself can fail: some browser settings make even reading `window.sessionStorage` throw, and a write can fail when storage is full. `loadSavedAnswers` and `saveAnswers` catch this, so the quiz still works and only forgets answers on refresh. (An earlier version had no `try/catch` and the quiz page crashed with "This page couldn't load" when storage was blocked; the claim in this document was wrong until that was fixed.) Both functions take the storage as an argument, so tests pass fakes that throw.
- ESLint's `react-hooks/set-state-in-effect` rule flags the restore effect. I disabled it for that one effect with a comment, because syncing from an external system once after mount is the intended use of an effect here.

**Trade-off:** Still a client-side convenience, not a guarantee: if the browser blocks storage, the quiz works but forgets answers on refresh.

**Answering flow (fewer taps, visible progress):** Picking an option on questions 1-9 moves on by itself after 250 ms (`AUTO_ADVANCE_DELAY_MS` in `config.ts`), so each question takes one tap instead of two. The short delay lets the user see their choice highlight before the screen changes. A progress bar sits under the "3 / 10" text.

- The last question is excluded (`shouldAutoAdvance` in `src/lib/quizProgress.ts`): the result page has no back button, so an accidental tap there must not jump straight to the result. "Next" and "Back" stay, for revisiting answered questions.
- A timer introduces two classic bugs: two quick taps would fire two timers and skip a question, and tapping "Back" right after picking an option would let the old timer push the user forward again. Every way of changing question (picking, Back, Next, leaving the page) cancels the pending timer first. The timer handle lives in a `useRef`, because changing it must not cause a re-render.
- The progress percentage is a pure function (`progressPercent`) with boundary tests (first, middle, last, out of range, zero questions). The bar has `role="progressbar"` and reuses the translated "3 / 10" text as its accessible value text.
- I checked the timer cases in a real browser (single tap, two quick taps, tap then Back, tap then Next, last question); there is no component test for them yet.
- Not changed: the number of questions. Fewer questions would make the result coarser, and the "also close to" threshold is tuned for 10 questions, so that is a product decision to take separately.

## 8. i18n through the URL

**Decision:** The locale is the first URL segment (`/zh-TW`, `/zh-CN`, `/ko`), handled by next-intl. A proxy adds the default locale when it is missing.
**Why:** Every page is statically generated per language and each language has its own shareable URL, so the URL is the single source of truth for which language is showing.

## 9. Per-language SEO metadata

**Decision:** Title, description and Open Graph text come from a `Metadata` namespace in `messages/*.json`, so each language has its own. Canonical and hreflang links are built per page by a pure function, `buildAlternates` (`src/lib/seo.ts`).
**Why per page, not in the layout:** Metadata set in a layout is inherited by every page below it. A layout-level canonical of `/zh-TW` would make `/zh-TW/quiz` claim the home page is its original. Each page declares its own address instead, and each language's canonical points at itself (the three languages are translations, not duplicates); hreflang links them to each other.
**Alternatives:** Keep one fixed title (the earlier state: Korean visitors saw a Chinese/English title in search results), or generate a sitemap with language alternates (not done).
**Why it works without JavaScript:** Pages are rendered on the server, so the HTML a crawler receives already contains the text. I checked this by fetching the live pages with `curl` (no JavaScript) and finding the headings and the first question in the response.
**Limits:** `SITE_URL` is a constant in `src/data/config.ts` (one production domain for now); there is no Open Graph preview image yet; search ranking depends on factors outside the code and is not guaranteed.

## 10. Result palette

**Decision:** Each season has five representative colors in `src/data/seasonPalettes.ts`, shown as decorative swatches under the result text. Only the primary season's palette is shown.
**Why data, not messages:** Colors need no translation, so they sit in the data layer next to the questions.
**Accessibility:** The swatches are `aria-hidden`. The result is still stated in words, so nothing depends on seeing color.
**Honest limitation:** The colors are illustrative impressions of each season (warm and bright, cool and soft, warm and deep, cool and high-contrast), not a professional palette. This matches the "preliminary reference" disclaimer on the page.
**Testing:** A test checks that every season has a palette, the same number of swatches, valid `#RRGGBB` codes and no duplicates, because a typo in a color code would fail silently in the browser.

## 11. Privacy

**Decision:** Send nothing to a server for now. Answers stay in the user's own browser (`sessionStorage`) and disappear when the tab closes. When feedback is added it will be anonymous free text: no names, emails, IPs, photos, or camera access.
**Why:** The quiz does not need identity, so storing none removes a whole class of risk.

## 12. Testing approach

- **Scoring:** typical answer set, exact tie, and both sides of the secondary-type threshold.
- **Translations:** key parity across all languages (this also covers the SEO text).
- **SEO helper:** canonical and hreflang paths for the home page and a sub-page.
- **Palettes:** valid color codes, equal counts, no duplicates.
- **Quiz progress:** the progress percentage and the auto-advance rule, including the first, last and out-of-range cases.
- **Share links:** season validation (valid, wrong case, non-text input), path building, and the exact list of 12 pre-built pages.
- **Saved answers:** `parseSavedAnswers` is tested for nothing saved, valid data, broken JSON, wrong shapes, unknown questions, and unknown options; `loadSavedAnswers` and `saveAnswers` for a round trip, empty storage, blocked storage and a failing read or write.
- **Not covered yet:** UI behaviour of `QuizFlow`, including the restore-on-refresh effect (I click through it by hand); there is no component test setup.

## 13. Continuous integration

**Decision:** A GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request: `npm ci`, lint, type check, tests, production build, in that order. It has read-only access to the repository.
**Why:** The checks used to run only on my machine. A clean machine proves the project works from nothing but the repository, and a red or green badge on the README shows it at a glance.
**Why `npm ci`, not `npm install`:** It installs exactly what `package-lock.json` says and fails if `package.json` and the lock file disagree, so CI and local installs match.
**What it caught on its first run:** `PageProps` and `LayoutProps` are types that Next.js generates, not types in my code. They existed on my machine because I had run the dev server many times, but not on a fresh checkout, so `tsc` failed. I reproduced it in a fresh clone, then changed the `typecheck` script to `next typegen && tsc --noEmit`. This is the kind of "works on my machine" gap CI is for.
**Not done:** Vercel deploys on every push as currently configured and does not wait for CI, so a red CI does not block a deployment. There is no test coverage report and no component tests (see section 12).

## 14. Shareable result pages

**Decision:** Each season has its own result page at `/[locale]/result/[type]` (for example `/ko/result/spring`). That is 4 seasons x 3 languages = 12 pages, all generated at build time. A "share" button on the quiz result page shares the link to that page. Only the primary season is shared, so people with the same result and language share the same address.
**Why path segments and not `?type=spring`:** A page that reads `searchParams` has to be computed for every request, because that value is only known when the request arrives. The 12 combinations are known in advance, so `generateStaticParams` lets Next.js build them all once: faster, cacheable, and fully readable by crawlers and link-preview bots. The build output confirms it: all three kinds of page are marked `●` (static), and the only `ƒ` (dynamic) entry is the proxy, not a page. I also checked that a query string on a static page is simply ignored: `/ko?type=spring&x=1` returns the normal home page.
**Untrusted input:** Anyone can type anything into the address bar. `dynamicParams = false` makes every address outside the 12 a 404, and the page still validates `type` with `parseSeason` (zod, built from the same `SEASONS` list as the scoring code), because route params are typed as plain strings and TypeScript cannot know they are valid. Unknown languages never reach the page: the proxy redirects `/xx/...` to the default language prefix, which then 404s.
**Privacy:** The address contains only the season, never answers or any identifier, so nobody can tell who shared a link. Anyone can also type a result address by hand; that is harmless because the page claims nothing about a person.
**Share button:** If the browser has the Web Share API it opens the device share sheet; otherwise the link is copied to the clipboard (feature detection with a fallback). The share sheet gets only `title` and `url`, deliberately no `text`: in real use one share target glued the text onto the end of the link with no separator (`.../result/autumn<text>`), which made the address a 404. My first browser test replaced `navigator.share` and only checked the arguments, so it could not see how a real target combines them; this was found by trying it on a real device. Closing the share sheet throws `AbortError`, which is treated as the user changing their mind, not as an error. The "copied" and "could not copy" messages use `role="status"` so screen readers announce them, and the timer that hides them is cancelled on unmount (same pattern as the quiz auto-advance).
**Metadata:** Each result page has its own translated title and description plus canonical and hreflang links built by `buildAlternates`. A page's `openGraph` replaces the layout's as a whole, so the page sets all of it again.
**Testing:** `parseSeason`, `buildResultPath` and `getResultStaticParams` are pure functions with tests (valid and invalid values, non-text input, the exact 12 combinations). I ran a production build and fetched the pages with `curl`, and tested the share button in a browser by replacing `navigator.share` and `navigator.clipboard` to exercise all four branches (share sheet, cancelled, copied, copy blocked). That kind of test cannot show how a real share target combines the arguments (see above), and there is no component test for it yet.
**Not done or undecided:**

- No preview image yet (a generated Open Graph image is planned as a second stage; fonts for Chinese and Korean text may make it harder than it sounds).
- No language switcher, by decision: a link shared in one language opens in that language for everyone.
- The "also close to" type is not part of a shared link.
- The result pages are currently indexable by search engines. Whether they should be is a separate content decision.

## A 3-minute walkthrough

1. **What it is (20s):** A three-language personal color quiz. Ten questions, four seasonal types, an "also close to" second type. Live at kolorb.vercel.app.
2. **The core idea (60s):** Text, data, and logic are separate layers joined by ids. Scoring is a pure function, so it is deterministic and testable; the threshold and weights are data, not code.
3. **Proving it works (40s):** Unit tests cover typical, tied, and boundary cases. A second test fails the test suite if the three language files' keys drift apart.
4. **A deliberate trade-off (30s):** Quiz state is plain React state on one route, with only the answers mirrored to `sessionStorage`. A refresh keeps your choices, nothing leaves the browser, and I treat whatever is in storage as untrusted input, checked with zod. A database or URL-per-question would add complexity this phase does not need.
5. **What is next (30s):** Anonymous feedback in Supabase with zod validation at the boundary; AI only for wording, never for deciding the type.
