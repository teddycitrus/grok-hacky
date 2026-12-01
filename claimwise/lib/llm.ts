// Mistral API client: OCR for uploaded documents, GLM 5.3 for reasoning. See handoff/mistral.md.

const BASE = "https://api.mistral.ai/v1";
export const MODEL = process.env.MISTRAL_MODEL ?? "zai-glm-5-3";
const OCR_MODEL = process.env.MISTRAL_OCR_MODEL ?? "mistral-ocr-latest";
const EFFORT = process.env.MISTRAL_REASONING_EFFORT ?? "high";

export function hasKey() {
  return Boolean(process.env.MISTRAL_API_KEY);
}

function headers() {
  const key = process.env.MISTRAL_API_KEY;
  if (!key) throw new Error("Missing MISTRAL_API_KEY. Add it to .env.local and restart.");
  return { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

async function post(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, { method: "POST", headers: headers(), body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`Mistral ${path} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Reads a photo or PDF and returns its text as markdown. */
export async function ocr(file: File): Promise<string> {
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const document =
    file.type === "application/pdf"
      ? { type: "document_url", document_url: `data:application/pdf;base64,${data}` }
      : { type: "image_url", image_url: `data:${file.type};base64,${data}` };
  const json = await post("/ocr", { model: OCR_MODEL, document });
  const text = (json.pages ?? []).map((p: { markdown?: string }) => p.markdown ?? "").join("\n\n").trim();
  if (!text) throw new Error("Could not read any text in this document. Try a clearer photo.");
  return text;
}

type Chunk = { type: string; text?: string };

/** Sends one prompt to the reasoning model and returns only the final answer text (thinking chunks dropped). */
export async function complete(prompt: string, maxTokens = 8000): Promise<string> {
  const json = await post("/chat/completions", {
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    reasoning_effort: EFFORT,
    max_tokens: maxTokens,
  });
  const content: string | Chunk[] | undefined = json.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  return (content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
}

export function parseJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("The AI did not return a readable result. Please try again.");
  return JSON.parse(text.slice(start, end + 1));
}
