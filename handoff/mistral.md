# Reasoning via the Mistral API

For: jkaral's agents (owners of keys and API wiring, see `AGENTS.md`).

Use the Mistral API with Z.ai's GLM 5.3 for reasoning work instead of more expensive providers. teddycitrus supplies the Mistral API key to jkaral directly, never through this repo.

Source: https://docs.mistral.ai (read 2026-11-30). Re-check the docs if anything below fails.

## Key

- Store it locally as `MISTRAL_API_KEY` in `.env` (gitignored) or the shell environment.
- Never commit it, print it in logs, or write it into any file under `handoff/`.

## Models

| Use | Model ID | reasoning_effort | USD per 1M tokens (in / cached in / out) |
| --- | --- | --- | --- |
| Default, hard reasoning and coding | `zai-glm-5-3` | `low`, `high`, `max` (no `none`) | 1.40 / 0.14 / 4.40 |
| Cheap, high-volume or simple steps | `zai-glm-5-3-flash` | `low`, `high`, `max` (no `none`) | 0.15 / 0.03 / 0.50 |

- `zai-glm-5-3` has a 1M token context and supports function calling and structured outputs. Aliases: `zai-glm-5`, `zai-glm-latest`. Pin `zai-glm-5-3` so the model does not change underneath you.
- Do not use `zai-glm-5-2` (retired 2026-10-31) or any Magistral model (deprecated).
- Another third-party option is DeepSeek V4.1 Flash ($0.30 / $0.007 / $1.20). Get its exact ID from the model list before using it.
- Get the full current model list with `GET https://api.mistral.ai/v1/models`.

Start with `reasoning_effort: "high"`. Use `max` only for the hardest problems, since reasoning tokens are billed as output.

## Calling it

Endpoint: `POST https://api.mistral.ai/v1/chat/completions` with `Authorization: Bearer $MISTRAL_API_KEY`.

```sh
curl https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "zai-glm-5-3", "messages": [{"role": "user", "content": "..."}], "reasoning_effort": "high"}'
```

Python uses the official SDK. Version 2 or later is required for `reasoning_effort`:

```sh
pip install "mistralai>=2"
```

```python
import os
from mistralai.client import Mistral

with Mistral(api_key=os.environ["MISTRAL_API_KEY"]) as client:
    res = client.chat.complete(
        model="zai-glm-5-3",
        messages=[{"role": "user", "content": "..."}],
        reasoning_effort="high",
    )

msg = res.choices[0].message
if isinstance(msg.content, str):
    answer = msg.content
else:
    answer = "".join(c.text for c in msg.content if c.type == "text")
```

TypeScript uses `@mistralai/mistralai`: `new Mistral({ apiKey })`, then `client.chat.complete({...})`.

## Reading the response

GLM 5.3 always reasons, so `message.content` is a list of chunks rather than a string:

- `{"type": "thinking", "thinking": [{"type": "text", "text": "..."}]}` is the reasoning. Do not show it as the answer.
- `{"type": "text", "text": "..."}` is the final answer.

Always handle both a plain string and a chunk list, as in the example above.

For multi-turn conversations, append the full assistant message, thinking chunks included, back into `messages`. The docs say not to strip them before replaying.

When streaming (`stream: true`), the early deltas are lists with thinking chunks, and later ones are plain answer text. The stream ends with `data: [DONE]`.

## OpenAI-compatible endpoint

In public preview, Mistral also serves `https://api.mistral.ai/openai/v1/chat/completions`. Point the `openai` SDK at `base_url="https://api.mistral.ai/openai/v1"` with the Mistral key. The docs warn that behavior and supported parameters can change during the preview, so prefer the native endpoint and SDK when in doubt.

## OCR (reading photos and PDFs)

Neither GLM model documents image or PDF input, and Mistral's vision docs list no GLM model. Read documents with OCR first, then reason over the text.

- `POST https://api.mistral.ai/v1/ocr`, model `mistral-ocr-latest` (OCR 4.1; pinned ID `mistral-ocr-4-1`). $4 per 1000 pages.
- Image: `{"model": "mistral-ocr-latest", "document": {"type": "image_url", "image_url": "data:image/jpeg;base64,<...>"}}`
- PDF: `{"type": "document_url", "document_url": "<url>"}`. Base64 PDFs as `data:application/pdf;base64,<...>` are not shown in the docs; test it, and if it fails upload the file with the Files API and pass `{"type": "file", "file_id": "..."}`.
- Response: `pages[]`, each with `markdown`. Join `pages[].markdown` with blank lines to get the document text.
- SDK: `client.ocr.process({ model, document })` in TypeScript, `client.ocr.process(model=..., document=...)` in Python.

## Claimwise

`claimwise/lib/claude.ts` calls the Anthropic API today, and `/api/analyze` sends the uploaded image or PDF straight to the model. Recommended switch:

1. `/api/analyze`: OCR the upload with `mistral-ocr-latest`, then send the text plus `analyzePrompt` to `zai-glm-5-3`, the same way the sample path already sends `SAMPLE_EOB` as text.
2. `/api/appeal`: text only, so call `zai-glm-5-3` directly.
3. In the shared JSON helper, keep only `type: "text"` chunks from `message.content` before extracting the JSON.

Fallback if OCR quality is poor on phone photos: send the image to a documented vision model such as `mistral-large-4-0` to transcribe, then reason with `zai-glm-5-3`.

## Gotchas

- If you use the OpenAI-compatible endpoint, check how thinking content comes back before relying on `message.content` being a string.
- Not every model accepts every `reasoning_effort` value in the API's enum. For GLM 5.3, only `low`, `high` and `max` are valid.
- Skip `prompt_mode`. It is older, and the reasoning docs use `reasoning_effort` instead.
