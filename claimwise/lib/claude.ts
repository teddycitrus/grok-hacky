import Anthropic from "@anthropic-ai/sdk";

export const MODEL = process.env.CLAUDE_MODEL ?? "claude-sonnet-5-5";

let client: Anthropic | null = null;

export function claude() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to .env.local and refresh.");
  }
  return (client ??= new Anthropic());
}

export function parseJson(message: Anthropic.Message) {
  const text = message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("The AI did not return a readable result. Please try again.");
  return JSON.parse(text.slice(start, end + 1));
}
