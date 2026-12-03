# Claimwise

Health insurance help for newcomers to Canada. Upload a claim statement or denial letter, get it explained in your language, and get an appeal letter ready to send.

## Run locally

```sh
cd claimwise
npm install
echo "MISTRAL_API_KEY=..." > .env.local   # never commit this
npx next dev -p 3100
```

Open http://localhost:3100, pick a language, and click "Try a sample statement" to demo without a real document. The Sun Life sample and appeal letters work without a key (a built-in result and a template letter); set `DEMO_MODE=1` to force that path.

## How it works

- `app/page.tsx`: single client page with three steps: language, upload, results (with a "Fight this" appeal per denied claim).
- `app/api/analyze/route.ts`: runs the photo/PDF through Mistral OCR (or uses a built-in sample), sends the text to the reasoning model, and gets back structured claims plus plain-language explanations in the chosen language.
- `app/api/appeal/route.ts`: writes an English appeal letter plus a full translation and sending steps.
- `lib/prompts.ts`: languages, provinces, all prompts, and the sample statement.
- `lib/llm.ts`: Mistral API client for OCR and reasoning. Reads `MISTRAL_API_KEY`; the model defaults to `zai-glm-5-3` (`MISTRAL_MODEL`), OCR to `mistral-ocr-latest` (`MISTRAL_OCR_MODEL`), and reasoning effort to `high` (`MISTRAL_REASONING_EFFORT`).
- `lib/demo.ts`: built-in sample results and the template appeal letter used without a key.
- `lib/strings.ts`: UI text for every language.

Languages: French Canadian, Punjabi, Hindi, Mandarin, Cantonese, Tagalog, Arabic, Spanish, Tamil, Urdu, Ukrainian, Vietnamese, English.

Uploads are photos (JPG, PNG, WebP, GIF) or PDFs up to 10 MB. No database: results live in the browser for the session, and uploaded documents are not stored.
