import { demoAnalysis } from "@/lib/demo";
import { complete, hasKey, ocr, parseJson } from "@/lib/llm";
import { analyzePrompt, SAMPLES } from "@/lib/prompts";

export const maxDuration = 60;

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];

export async function POST(req: Request) {
  const form = await req.formData();
  const lang = String(form.get("lang") ?? "en");
  const province = String(form.get("province") ?? "ON");
  const file = form.get("file");
  const sampleParam = form.get("sample");
  const sampleId = sampleParam === "1" ? "sunlife" : sampleParam ? String(sampleParam) : null;
  // The Sun Life sample has built-in results so the demo works without a key or network.
  const demo = sampleId === "sunlife";
  if (demo && (process.env.DEMO_MODE === "1" || !hasKey())) return Response.json(demoAnalysis(lang));

  try {
    let text: string;
    if (sampleId) {
      const sample = Object.hasOwn(SAMPLES, sampleId) ? SAMPLES[sampleId] : undefined;
      if (!sample) return Response.json({ error: `Unknown sample "${sampleId}".` }, { status: 400 });
      text = sample.text;
    } else if (file instanceof File) {
      if (file.size > 10 * 1024 * 1024) return Response.json({ error: "File is too large (max 10 MB)." }, { status: 400 });
      if (!ACCEPTED.includes(file.type)) return Response.json({ error: "Please upload a photo (JPG, PNG) or a PDF." }, { status: 400 });
      text = await ocr(file);
    } else {
      return Response.json({ error: "No document provided." }, { status: 400 });
    }

    const answer = await complete(`DOCUMENT:\n${text}\n\n${analyzePrompt(lang, province)}`);
    return Response.json(parseJson(answer));
  } catch (err) {
    console.error(err);
    if (demo) return Response.json(demoAnalysis(lang));
    return Response.json({ error: err instanceof Error ? err.message : "Analysis failed." }, { status: 500 });
  }
}
