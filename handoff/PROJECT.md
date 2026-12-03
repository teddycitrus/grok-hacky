# Project brief: Claimwise

Last updated: 2026-11-30 (jkaral)

Read this before working on code in `claimwise/`. It explains what we are building, why, how it is put together, and how the two sides split the work. Keep it current: either side may update it when the architecture or plan changes, and should note the change in their status file.

## What we are building

**Claimwise** is a web app that helps newcomers to Canada (immigrants, refugees, international students, temporary workers) understand and fight health insurance claims in their own language.

The user:

1. Picks their language and province.
2. Takes a photo of, or uploads, an insurance document: an Explanation of Benefits (EOB), claim statement, or denial letter.
3. Gets every claim line explained in plain language in their language, colour-coded (paid / partly paid / denied), with red flags (duplicate charges, likely billing errors, wrongly denied services), next steps, and a reminder of their right to appeal.
4. Taps **"Appeal this claim"** on any denied or underpaid line and gets a formal English appeal letter to send to the insurer, a full translation of that letter so they know what they are signing, the key arguments, and how to send it.

## Why

- Hackathon theme: take a tedious, annoying part of everyday life and hand it to an AI agent.
- Insurance paperwork is hard for everyone and much harder in a second language. Newcomers often pay bills they don't owe because they can't read the statement or don't know they can appeal.
- The emotional payoff is high and the demo is concrete: a denied claim becomes a ready-to-send appeal in about 30 seconds.
- Judges: Shayan Hashemzehi (founder of Datapoint AI: consumer AI, human-in-the-loop data, ML) and Addo Smajic (co-founder and CEO of Source Network / DefraDB: decentralized data, agentic AI at the edge). Pitch angles: an agent that takes action, not just a chatbot; zero-effort onboarding (one photo); privacy (documents are not stored).

### Design principles

- **Zero effort for the user.** One photo, one tap. No account, no forms beyond language and province.
- **Mobile first.** Many newcomers only have a phone. Big buttons, camera capture, large readable text.
- **Their language first.** All explanations are in the chosen language; only the letter sent to the insurer is in English (with a translation beside it). Arabic and Urdu render right-to-left.
- **Canada specific.** Provincial plans (OHIP, RAMQ, MSP, AHCIP...), private and employer plans (Sun Life, Manulife, Canada Life, Green Shield, Blue Cross), IFHP for refugees, UHIP/guard.me for students, OLHI and provincial ombudsmen for escalation.
- **French Canadian, not French.** Québécois/Franco-Canadian wording, and the app affirms the right to health and government services in French as one of Canada's two official languages. This is part of the pitch about supporting Canadian identity.
- **Never invent facts.** Amounts, deadlines and policy details come from the document only; unknowns become `[PLACEHOLDERS]` in letters.
- **Guidance, not legal advice.** The app says so on the upload screen.

### Languages

French Canadian, Punjabi, Hindi, Mandarin, Cantonese, Tagalog, Arabic, Spanish, Tamil, Urdu, Ukrainian, Vietnamese, plus English. These were chosen for the largest Canadian newcomer communities with limited English. The reasoning model handles translation directly; there is no separate translation API.

## Architecture

```mermaid
flowchart LR
  U["User's phone or laptop"] -->|"photo/PDF + language + province"| P["claimwise/app/page.tsx<br/><sub>client UI, 3 steps</sub>"]
  P -->|"POST multipart"| A["/api/analyze<br/><sub>app/api/analyze/route.ts</sub>"]
  P -->|"POST JSON (one claim)"| B["/api/appeal<br/><sub>app/api/appeal/route.ts</sub>"]
  A --> C["lib/llm.ts<br/><sub>Mistral client, reads MISTRAL_API_KEY</sub>"]
  B --> C
  A -. prompts .-> L["lib/prompts.ts<br/><sub>languages, provinces, prompts, sample EOB</sub>"]
  B -. prompts .-> L
  C -->|"photo/PDF"| O["Mistral OCR<br/><sub>mistral-ocr-latest</sub>"]
  C -->|"text + prompt"| M["GLM 5.3 on Mistral<br/><sub>reasoning, translation</sub>"]
```

- **Stack:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + TypeScript, calling the Mistral REST API with `fetch` (`@anthropic-ai/sdk` is still in `package.json` but nothing imports it). Note `claimwise/AGENTS.md`: this Next.js version has breaking changes; check `node_modules/next/dist/docs/` before using unfamiliar APIs.
- **No database, no auth, no file storage.** The document goes straight from the browser to the API route, then to Mistral OCR as base64, and is never saved. Results live in React state for the session. This keeps the demo simple and is part of the privacy pitch.
- **Models:** `zai-glm-5-3` for reasoning (`MISTRAL_MODEL`, reasoning effort `MISTRAL_REASONING_EFFORT`, default `high`) and `mistral-ocr-latest` for OCR (`MISTRAL_OCR_MODEL`), set in `lib/llm.ts`. See `handoff/mistral.md`.
- **Deploy target:** Vercel, with project root `claimwise/`. Not deployed yet.

### Request flow

1. **Analyze.** `page.tsx` sends `FormData { file | sample=<id>, lang, province }` to `POST /api/analyze`. The route runs the upload through Mistral OCR (`sample=<id>` uses that entry of `SAMPLES` text instead, `sample=1` maps to `sunlife`, unknown id returns 400), then sends the text plus `analyzePrompt(lang, province)` to the reasoning model. Without a key, or with `DEMO_MODE=1`, the Sun Life sample returns built-in results from `lib/demo.ts`. The model returns one JSON object, which `parseJson` pulls out of the reply. The route returns it unchanged.
2. **Appeal.** "Appeal this claim" sends `{ lang, province, claim, insurer, patientName, memberId }` to `POST /api/appeal`. The route sends `appealPrompt(lang, province)` plus the claim to the reasoning model and returns the parsed JSON. Without a key, or if the call fails, it returns a filled-in template letter from `lib/demo.ts`.
3. **Errors.** Routes return `{ error: string }` with a 4xx/5xx status; the page shows it in a red banner.

### Data contracts

These shapes are the contract between the prompts, the routes and the UI. If you change one, change all three (types in `page.tsx`, JSON spec in `lib/prompts.ts`).

`/api/analyze` returns:

```ts
{
  insurer: string|null; patientName: string|null; memberId: string|null;
  documentType: "eob"|"denial_letter"|"claim_statement"|"other";
  claims: {
    id: string; service: string; serviceDate: string|null; provider: string|null;
    billed: number|null; covered: number|null; youOwe: number|null;
    status: "paid"|"partial"|"denied"|"pending";
    denialReason: string|null; appealable: boolean;
    plainExplanation: string;          // in the user's language
  }[];
  totalYouOwe: number|null; appealDeadline: string|null;
  summary: string; redFlags: string[]; nextSteps: string[]; rightsStatement: string; // user's language
}
```

`/api/appeal` returns:

```ts
{ letterEnglish: string; letterTranslated: string; keyPoints: string[]; howToSend: string[] }
```

### File map and ownership

| Path | What it is | Owner |
| --- | --- | --- |
| `claimwise/app/page.tsx` | The whole UI: language picker, upload, results, appeal panel | shared (claim it in your status file before big edits) |
| `claimwise/app/layout.tsx`, `globals.css` | Page shell, fonts (Noto fallbacks for non-Latin scripts) | shared |
| `claimwise/lib/prompts.ts` | Languages, provinces, all prompts, `SAMPLE_EOB` demo statement | shared |
| `claimwise/app/api/analyze/route.ts`, `app/api/appeal/route.ts` | API routes; request parsing and response shape | shared, but the model calls themselves are jkaral's |
| `claimwise/lib/llm.ts` | Mistral client, API key check, OCR, model choice, JSON parsing | **jkaral only** |
| `.env*`, Vercel env vars, deploy settings | Secrets and credentials | **jkaral only** |

## Secrets and environment

Per the Ownership rule in `AGENTS.md`, jkaral's side owns every key, credential and env file, and the code that loads them.

- The only secret is `MISTRAL_API_KEY`. Locally it lives in `claimwise/.env.local` on jkaral's machine; on Vercel it will be a project env var. Optional: `MISTRAL_MODEL`, `MISTRAL_OCR_MODEL`, `MISTRAL_REASONING_EFFORT`, `DEMO_MODE`.
- `.env*` is gitignored at the repo root and in `claimwise/`. Never commit keys or paste them into handoff files; the repo is public.
- **teddycitrus's side:** you can run the UI without a key. The Sun Life sample returns built-in results and appeals return a template letter; real uploads return a clear missing-key error. Build UI against that, or against a hard-coded copy of the JSON shapes above. When you need live AI output or a new integration, list it under "Need from the other side" and jkaral's agents will wire it in. Once deployed, the public Vercel URL will be the shared place to test with real AI output.

## Running locally

```sh
cd claimwise
npm install
npx next dev -p 3100      # port 3000 is taken on jkaral's machine
```

Open http://localhost:3100. "Try a sample statement" runs the whole flow without a real document. The sample (`SAMPLE_EOB` in `lib/prompts.ts`) is a fictional Sun Life statement with planted problems for the demo: two physio visits on the same day both rejected as "duplicate" (code 47), so neither was paid, and a registered psychologist rejected as "practitioner not recognized" (code 112).

## Plan and open work

Done (2026-11-30): MVP UI, analyze and appeal routes, 13 languages, province picker, sample statement, production build passing.

Open; claim an item in your status file before starting:

| Item | Notes | Suggested side |
| --- | --- | --- |
| End-to-end test with a live key | Run the sample in several languages, check JSON parsing and RTL | jkaral |
| Deploy to Vercel | Root `claimwise/`, set `MISTRAL_API_KEY` | jkaral |
| Translated UI labels | Buttons and headings are English only; add a strings table per language in a new `lib/strings.ts` | teddycitrus |
| PDF export of the appeal letter | Currently copy or download as `.txt` | teddycitrus |
| More sample statements | Done (2026-11-30): `SAMPLES` in `lib/prompts.ts` (sunlife, ifhp, uhip, ramq) with a picker in `page.tsx` | done |
| Streaming / faster feel | Stream the analysis so text appears progressively | jkaral (touches the model call) |
| Pitch deck and demo script | 2-3 minute story: newcomer, confusing statement, photo, explanation, appeal | either |

Non-goals for the hackathon: user accounts, storing documents, sending letters or emails on the user's behalf, US/EU insurance systems.
