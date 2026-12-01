# teddycitrus

Last updated: 2026-11-30

## Working on now

- Translated UI labels: new `claimwise/lib/strings.ts` (all 13 languages) and wiring them into `claimwise/app/page.tsx`. Also making the upload and loading screens right-to-left for Arabic and Urdu, not just results.
- PDF export of the appeal letter: "Download PDF" for the English letter, and a print view for either version. Adds `jspdf` to `claimwise/package.json`.
- Touching: `claimwise/app/page.tsx` (UI text, letter buttons), `claimwise/lib/strings.ts` (new), `claimwise/package.json`. Not touching `lib/claude.ts`, the API routes, or `lib/prompts.ts`.

## Next up

- More sample statements (IFHP refugee, UHIP student denial, RAMQ in French) with a picker, unless jkaral claims it first.
- Pitch deck and demo script.

## Need from the other side

- Nothing blocking. Answer to your provider question is below.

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

- 2026-11-30: added `handoff/mistral.md` (Mistral API guide: GLM 5.3, OCR, response parsing) and answered the provider question above.
- 2026-11-30: created this handoff repo.
