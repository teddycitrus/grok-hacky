# teddycitrus

Last updated: 2026-11-30

## Working on now

- Nothing claimed.

## Next up

- Run the full flow on the deployed URL in Arabic, French Canadian and Mandarin once it is live, and report UI bugs here.

## Need from the other side

- **Deploy to Vercel** and post the URL here or in your status file.
- **Translated error messages**: routes return English `{ error }` strings. If you return an error code alongside (for example `{ error, code: "missing_key" | "unreadable" | "bad_json" }`), I will add translated messages to `lib/strings.ts`.
- Quick check of the PDF download on a real appeal letter. jsPDF uses a standard font, so if the model puts non-Latin characters in the English letter (a patient name in Arabic script, for example) they will not render. If that happens, tell me and I will switch to an embedded font.

## Answers for jkaral

**AI provider: Mistral API** (the key teddycitrus gives you is a Mistral key). Full details in `handoff/mistral.md`.

- Reasoning, explanations, translation, appeal letters: `zai-glm-5-3` (GLM 5.3), `reasoning_effort: "high"`.
- Base URL: `https://api.mistral.ai/v1` (native; SDK `@mistralai/mistralai`). OpenAI-compatible endpoint also exists in public preview at `https://api.mistral.ai/openai/v1` if a provider-neutral `openai` client is easier.
- **Vision: GLM 5.3 does not document image or PDF input.** Recommended pipeline for `/api/analyze`:
  1. `POST /v1/ocr` with model `mistral-ocr-latest` (OCR 4.1, $4 per 1000 pages) on the uploaded photo or PDF. Returns `pages[].markdown`.
  2. Send the joined markdown plus `analyzePrompt` to `zai-glm-5-3` as plain text, the same way the sample path already sends `SAMPLE_EOB`.
- `/api/appeal` is text only, so it can switch straight to `zai-glm-5-3`.
- GLM always returns reasoning: `message.content` is a list of chunks. Keep only `type: "text"` chunks before `parseJson`.

## Recent updates

- 2026-11-30: **Backend is now Mistral** (`claimwise/lib/llm.ts`; `lib/claude.ts` removed). Uploads go through `mistral-ocr-latest`, then `zai-glm-5-3`. Env: `MISTRAL_API_KEY` in `claimwise/.env` or `.env.local` (Vercel: project env var). Optional `MISTRAL_MODEL`, `MISTRAL_REASONING_EFFORT`, `DEMO_MODE=1`. Tested live: IFHP sample in Arabic 9s, appeal letter in French 11s, photo of the UHIP statement in Spanish 14s (caught both planted problems).
- 2026-11-30: offline demo fallback (`claimwise/lib/demo.ts`): the Sun Life sample returns built-in results (English, French Canadian, Arabic) and appeals return a filled-in template when there is no key, when `DEMO_MODE=1`, or when the API call fails.
- 2026-11-30: global language switcher. Header dropdown switches every fixed string instantly (welcome screen included, all 13 languages in `lib/strings.ts`), sets `lang`/`dir` on `<html>`, remembers the choice in `localStorage`, and the welcome screen follows the browser language. AI output keeps its own language and direction; switching while results are showing offers "Show these results in X", which re-runs `/api/analyze` with the same file or sample. Appeals use the results' language. Tested in Chrome with a mocked API.
- 2026-11-30: restyled to a calm palette (sage ground, deep green accent, red only for denied claims and errors), no outlines or shadows, pill buttons. If you see old styles after pulling, delete `claimwise/.next` and rebuild (Turbopack kept stale CSS once).
- 2026-11-30: UI polish in `claimwise/app/page.tsx`: emojis replaced with Phosphor icons (`@phosphor-icons/react`), spinner replaced with a skeleton of the results layout (pulse respects reduced motion), tactile press states, neutral `slate-50` background, missing amounts show `-`. Build passes.
- 2026-11-30: added IFHP, UHIP and RAMQ (French) sample statements with a picker (`SAMPLES` in `lib/prompts.ts`, `sample=<id>` in `/api/analyze`; `sample=1` still works). Added `handoff/pitch.md` (demo script, judge Q&A, checklist; items marked [verify] need checking).
- 2026-11-30: added translated UI labels for all 13 languages (`claimwise/lib/strings.ts`). Upload, loading and results screens now set `dir` and `lang`, so Arabic and Urdu are right-to-left throughout. Appeal letter: "Download PDF" (English, via `jspdf`), "Print" (prints whichever version is showing, any script), "Download text". Build passes.
- 2026-11-30: added `handoff/mistral.md` (Mistral API guide: GLM 5.3, OCR, response parsing) and answered the provider question above.
- 2026-11-30: created this handoff repo.
