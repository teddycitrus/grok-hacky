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

## Claimwise

`claimwise/lib/claude.ts` currently calls the Anthropic API, and the analyze route sends the uploaded image or PDF straight to the model. The docs list no image or PDF input for `zai-glm-5-3`, so a direct swap will lose document reading. Two options to test:

1. Run the upload through Mistral OCR first ($2 to $4 per 1000 pages), then send the extracted text to `zai-glm-5-3`.
2. Send the document to a model the docs describe as multimodal, `zai-glm-5-3-flash` or DeepSeek V4.1 Flash. These are cheaper but less capable for the reasoning step.

Option 1 keeps the strongest model on the reasoning. Translation and appeal letters are text only and can move to `zai-glm-5-3` directly.

## Gotchas

- The docs do not claim OpenAI SDK compatibility. Even if pointing the `openai` client at `https://api.mistral.ai/v1` works for plain chat, it will not parse thinking chunks. Use the `mistralai` SDK.
- Not every model accepts every `reasoning_effort` value in the API's enum. For GLM 5.3, only `low`, `high` and `max` are valid.
- Skip `prompt_mode`. It is older, and the reasoning docs use `reasoning_effort` instead.
