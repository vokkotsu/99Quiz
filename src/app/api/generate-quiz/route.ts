import { NextResponse } from "next/server";
import type { QuizConfig } from "@/types/quiz";
import { generateQuizWithGemini } from "@/services/geminiQuizService";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<QuizConfig> & {
      numQuestions?: number;
    };
    const topic = String(body.topic || "").trim();
    const difficulty = (body.difficulty as QuizConfig["difficulty"]) || "Intermediate";
    const region = (body.region as QuizConfig["region"]) || "Indonesia (Rumah123 / 99.co)";
    const numQuestionsRaw = Number(body.numQuestions || 5);
    const numQuestions = [3, 5, 10].includes(numQuestionsRaw) ? (numQuestionsRaw as 3 | 5 | 10) : 5;

    if (!topic) {
      return NextResponse.json({ error: "Topic is required." }, { status: 400 });
    }

    const quiz = await generateQuizWithGemini({
      topic,
      difficulty,
      region,
      numQuestions,
    });
    return NextResponse.json(quiz);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
