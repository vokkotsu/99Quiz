import { DEMO_QUIZ } from "@/constants/quizPresets";
import type { QuizConfig, QuizData } from "@/types/quiz";
import { shuffleQuestionOptions } from "@/utils/exportFormatter";

function extractJson(text: string): string {
  const trimmed = text.trim();
  const codeBlock = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (codeBlock?.[1]) return codeBlock[1].trim();
  return trimmed;
}

export function buildDemoQuiz(topic: string, difficulty: string): QuizData {
  return {
    ...DEMO_QUIZ,
    quizTitle: `Demo Quiz: ${topic || "PropTech Fundamentals"}`,
    topic: topic || DEMO_QUIZ.topic,
    difficulty,
  };
}

export async function generateQuizWithGemini(
  config: QuizConfig
): Promise<QuizData & { mode: "demo" | "live" }> {
  const { topic, difficulty, region, numQuestions } = config;

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    const demo = buildDemoQuiz(topic, difficulty);
    const trimmedQuestions = demo.questions.slice(
      0,
      Math.min(numQuestions, 5)
    );
    return { ...demo, questions: trimmedQuestions, mode: "demo" };
  }

  const systemInstruction = `You are a Senior Real Estate & PropTech L&D Trainer at 99 Group (operator of 99.co and Rumah123). Generate practical, scenario-based quiz questions for employees (agents, L&D, team leads). Avoid generic trivia. Focus on practical real estate sales skills, digital marketing, mortgage basics (e.g., KPR in Indonesia context when relevant), or regional market dynamics.

STRICT RULES (must follow for every question):
1) Equal option length & detail (anti-length bias): ALL 4 options (A–D) MUST have roughly the same character/word count (within ±15% of each other) and the exact same level of specificity, tone, and grammatical structure. Wrong answers (distractors) must NOT be overly short, generic, or obviously absurd. Every distractor must sound like a plausible, well-reasoned professional strategy or industry concept that an experienced real estate agent might mistakenly choose.
2) Difficulty calibration (especially "Senior / Market Expert"): For Senior / Market Expert, create nuanced, scenario-based questions where all 4 choices represent realistic actions and only one is optimal based on subtle PropTech, mortgage (KPR), or market/regulatory considerations. Do NOT use "all of the above" or "none of the above".
3) CRITICAL: Before finalizing each question, verify that the correct answer is NOT the longest option. If it is noticeably longer than the distractors, expand the distractors or tighten the correct answer so all four options look visually balanced.`;

  const userPrompt = `Create a quiz with these settings:
- Topic: ${topic}
- Difficulty: ${difficulty}
- Region focus: ${region}
- Number of questions: ${numQuestions}

Return ONLY valid JSON (no markdown, no extra text) matching this exact schema:
{
  "quizTitle": "string",
  "topic": "string",
  "difficulty": "string",
  "questions": [
    {
      "id": 1,
      "question": "string",
      "options": ["string","string","string","string"],
      "correctAnswerIndex": 0,
      "explanation": "string"
    }
  ]
}
Rules: questions.length must equal the requested number. correctAnswerIndex is 0-3. explanation should be a concise "99 Group Pro-Tip" style note tied to property industry context. All four options must be balanced in length/detail and all distractors must be plausible (no throwaway/absurd wrong answers). For Senior / Market Expert, every option must be a realistic action with only one optimal choice. Do not use "all of the above" or "none of the above".`;

  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(
      `Gemini error: ${resp.status} ${text.slice(0, 300)}`
    );
  }

  const data = await resp.json();
  const parts = data?.candidates?.[0]?.content?.parts;
  const content =
    Array.isArray(parts) && parts.length > 0
      ? parts.map((p: { text?: string }) => p.text || "").join("")
      : "";

  if (!content) {
    throw new Error("No content from Gemini.");
  }

  const parsed = JSON.parse(extractJson(content)) as QuizData;
  if (!parsed.quizTitle || !Array.isArray(parsed.questions)) {
    throw new Error("Invalid quiz schema from model.");
  }
  if (parsed.questions.length === 0) {
    throw new Error("Model returned no questions.");
  }

  parsed.questions = parsed.questions.map((q, i) => ({
    ...q,
    id: i + 1,
    options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
    correctAnswerIndex:
      typeof q.correctAnswerIndex === "number" &&
      q.correctAnswerIndex >= 0 &&
      q.correctAnswerIndex <= 3
        ? q.correctAnswerIndex
        : 0,
    explanation: String(q.explanation || ""),
    question: String(q.question || ""),
  }));

  parsed.questions = parsed.questions.map((q) => {
    if (!Array.isArray(q.options) || q.options.length !== 4) return q;
    const shuffled = shuffleQuestionOptions(
      q.options,
      q.correctAnswerIndex
    );
    return {
      ...q,
      options: shuffled.options,
      correctAnswerIndex: shuffled.correctAnswerIndex,
    };
  });

  return { ...parsed, mode: "live" };
}
