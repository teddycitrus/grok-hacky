import { claude, MODEL, parseJson } from "@/lib/claude";
import { appealPrompt } from "@/lib/prompts";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { lang = "en", province = "ON", claim, insurer, patientName, memberId } = await req.json();
    if (!claim) return Response.json({ error: "No claim provided." }, { status: 400 });

    const msg = await claude().messages.create({
      model: MODEL,
      max_tokens: 5000,
      messages: [
        {
          role: "user",
          content: `${appealPrompt(lang, province)}\n\nINSURER: ${insurer ?? "unknown"}\nPATIENT: ${patientName ?? "unknown"}\nMEMBER ID: ${memberId ?? "unknown"}\nCLAIM:\n${JSON.stringify(claim, null, 2)}`,
        },
      ],
    });

    return Response.json(parseJson(msg));
  } catch (err) {
    console.error(err);
    return Response.json({ error: err instanceof Error ? err.message : "Could not write the appeal." }, { status: 500 });
  }
}
