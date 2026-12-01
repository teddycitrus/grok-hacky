import { complete, parseJson } from "@/lib/llm";
import { appealPrompt } from "@/lib/prompts";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { lang = "en", province = "ON", claim, insurer, patientName, memberId } = await req.json();
    if (!claim) return Response.json({ error: "No claim provided." }, { status: 400 });

    const answer = await complete(
      `${appealPrompt(lang, province)}\n\nINSURER: ${insurer ?? "unknown"}\nPATIENT: ${patientName ?? "unknown"}\nMEMBER ID: ${memberId ?? "unknown"}\nCLAIM:\n${JSON.stringify(claim, null, 2)}`,
    );
    return Response.json(parseJson(answer));
  } catch (err) {
    console.error(err);
    return Response.json({ error: err instanceof Error ? err.message : "Could not write the appeal." }, { status: 500 });
  }
}
