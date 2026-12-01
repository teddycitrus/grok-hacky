# Claimwise

Health insurance help for newcomers to Canada. Upload a claim statement or denial letter, get it explained in your language, and get an appeal letter ready to send.

## Run locally

```sh
cd claimwise
npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local   # never commit this
npx next dev -p 3100
```

Open http://localhost:3100, pick a language, and click "Try a sample statement" to demo without a real document.

## How it works

- `app/page.tsx`: single client page with three steps: language, upload, results (with a "Fight this" appeal per denied claim).
- `app/api/analyze/route.ts`: sends the photo/PDF (or the built-in sample) to Claude and gets back structured claims plus plain-language explanations in the chosen language.
- `app/api/appeal/route.ts`: writes an English appeal letter plus a full translation and sending steps.
- `lib/prompts.ts`: languages, provinces, all prompts, and the sample statement.
- `lib/claude.ts`: Anthropic client. Model defaults to `claude-sonnet-5-5`; override with the `CLAUDE_MODEL` env var.

Languages: French Canadian, Punjabi, Hindi, Mandarin, Cantonese, Tagalog, Arabic, Spanish, Tamil, Urdu, Ukrainian, Vietnamese, English.

No database: results live in the browser for the session, and uploaded documents are not stored.
