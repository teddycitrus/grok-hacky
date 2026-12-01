import Anthropic from "@anthropic-ai/sdk";
import { claude, MODEL, parseJson } from "@/lib/claude";
import { analyzePrompt, SAMPLES } from "@/lib/prompts";

export const maxDuration = 60;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
type ImageType = (typeof IMAGE_TYPES)[number];

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const lang = String(form.get("lang") ?? "en");
    const province = String(form.get("province") ?? "ON");
    const file = form.get("file");
    const sampleParam = form.get("sample");
    const sampleId = sampleParam === "1" ? "sunlife" : sampleParam ? String(sampleParam) : null;

    let doc: Anthropic.ContentBlockParam;
    if (sampleId) {
      const sample = Object.hasOwn(SAMPLES, sampleId) ? SAMPLES[sampleId] : undefined;
      if (!sample) return Response.json({ error: `Unknown sample "${sampleId}".` }, { status: 400 });
      doc = { type: "text", text: `DOCUMENT:\n${sample.text}` };
    } else if (file instanceof File) {
      if (file.size > 10 * 1024 * 1024) return Response.json({ error: "File is too large (max 10 MB)." }, { status: 400 });
      const data = Buffer.from(await file.arrayBuffer()).toString("base64");
      if (file.type === "application/pdf") {
        doc = { type: "document", source: { type: "base64", media_type: "application/pdf", data } };
      } else if (IMAGE_TYPES.includes(file.type as ImageType)) {
        doc = { type: "image", source: { type: "base64", media_type: file.type as ImageType, data } };
      } else {
        return Response.json({ error: "Please upload a photo (JPG, PNG) or a PDF." }, { status: 400 });
      }
    } else {
      return Response.json({ error: "No document provided." }, { status: 400 });
    }

    const msg = await claude().messages.create({
      model: MODEL,
      max_tokens: 4000,
      messages: [{ role: "user", content: [doc, { type: "text", text: analyzePrompt(lang, province) }] }],
    });

    return Response.json(parseJson(msg));
  } catch (err) {
    console.error(err);
    return Response.json({ error: err instanceof Error ? err.message : "Analysis failed." }, { status: 500 });
  }
}
