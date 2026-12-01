import { demoAppeal } from "@/lib/demo";
import { complete, hasKey, parseJson } from "@/lib/llm";
import { appealPrompt } from "@/lib/prompts";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { lang = "en", province = "ON", claim, insurer, patientName, memberId } = await req.json();
  if (!claim) return Response.json({ error: "No claim provided." }, { status: 400 });
  // Without a key (or with DEMO_MODE=1) a filled-in template letter keeps the demo working.
  if (process.env.DEMO_MODE === "1" || !hasKey()) return Response.json(demoAppeal(lang, claim, insurer, patientName, memberId));

  try {
    const answer = await complete(
      `${appealPrompt(lang, province)}\n\nINSURER: ${insurer ?? "unknown"}\nPATIENT: ${patientName ?? "unknown"}\nMEMBER ID: ${memberId ?? "unknown"}\nCLAIM:\n${JSON.stringify(claim, null, 2)}`,
    );
    return Response.json(parseJson(answer));
  } catch (err) {
    console.error(err);
    return Response.json(demoAppeal(lang, claim, insurer, patientName, memberId));
  }
}
