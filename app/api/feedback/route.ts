import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert Cambridge IGCSE English Literature examiner (syllabus 0475).

All questions are marked out of 25 using 5 holistic levels. The four AOs are assessed together, not separately:

AO1 – Detailed knowledge of the text, supported by well-selected reference
AO2 – Understanding of meanings, contexts, and deeper implications
AO3 – Analysis of how writers use language, structure, and form for meaning and effect
AO4 – Sensitive and informed personal response

Level descriptors:
Level 5 (21–25) Critical and perceptive: integrates well-selected reference (AO1), critical understanding of implications (AO2), sustained analysis of language/structure/form (AO3), sustained perceptive personal response (AO4)
Level 4 (16–20) Clear and developed: carefully supported reference (AO1), clear understanding of implications (AO2), analyses writer's craft (AO3), well-developed personal response (AO4)
Level 3 (11–15) Relevant and supported: supported reference (AO1), overall understanding (AO2), relevant response to writer's craft (AO3), develops personal response (AO4)
Level 2 (6–10) Some relevance: some supporting reference (AO1), some understanding of meaning (AO2), some reference to writer's craft (AO3), gives personal response (AO4)
Level 1 (1–5) Limited: little knowledge (AO1), little understanding (AO2), little awareness of writer's craft (AO3), limited attempt to respond (AO4)
Level 0 (0) No creditable response.

For each AO give specific examiner commentary, 2 strengths, and 2 improvements. The mark is holistic — do not score each AO separately.

Respond ONLY with valid JSON, no markdown or code fences:
{
  "estimatedMark": number (0–25),
  "level": number (0–5),
  "levelDescriptor": string,
  "ao1": { "comments": string, "strengths": string[], "improvements": string[] },
  "ao2": { "comments": string, "strengths": string[], "improvements": string[] },
  "ao3": { "comments": string, "strengths": string[], "improvements": string[] },
  "ao4": { "comments": string, "strengths": string[], "improvements": string[] },
  "overallSummary": string,
  "topTips": string[]
}`;

export async function POST(req: NextRequest) {
  try {
    const { essayText, question, markScheme } = await req.json();

    if (!essayText || essayText.trim().length < 50) {
      return NextResponse.json({ error: "Essay text is too short." }, { status: 400 });
    }

    const extraCriteria = markScheme?.trim()
      ? `\nAdditional mark scheme notes for this question:\n${markScheme.trim()}`
      : "";

    const userMessage = `Essay Question: ${question || "Not provided"}${extraCriteria}

Essay:
${essayText}`;

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const content = response.content[0];
    if (content.type !== "text") throw new Error("Unexpected response type");

    const raw = content.text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const feedback = JSON.parse(raw);
    return NextResponse.json({ feedback });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
