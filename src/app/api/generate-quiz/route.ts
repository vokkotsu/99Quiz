import { NextResponse } from "next/server";

export type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
};

export type QuizData = {
  quizTitle: string;
  topic: string;
  difficulty: string;
  questions: QuizQuestion[];
};

const DEMO_QUIZZES: Record<string, QuizData> = {
  default: {
    quizTitle: "PropTech Essentials: Jakarta & Jabodetabek",
    topic: "Property market updates in Jakarta & Jabodetabek",
    difficulty: "Intermediate",
    questions: [
      {
        id: 1,
        question:
          "A client in Jabodetabek wants to buy a home near a new LRT/MRT station. What should you highlight first as a 99.co/Rumah123 agent?",
        options: [
          "Only the listing photos and interior design",
          "Transit-oriented access, commute time savings, and potential resale demand",
          "The developer's social media follower count",
          "That all stations have the same property price impact",
        ],
        correctAnswerIndex: 1,
        explanation:
          "99 Group Pro-Tip: In Greater Jakarta, connectivity drives demand. Emphasize verified commute benefits, nearby transit nodes, and how accessibility can support liquidity and resale value for buyers comparing listings on 99.co and Rumah123.",
      },
      {
        id: 2,
        question:
          "A first-time buyer asks about KPR (mortgage) pre-approval. What is the best practical guidance?",
        options: [
          "Suggest they start house hunting before checking affordability",
          "Advise getting income/docs reviewed early so budget and unit choices are realistic",
          "Tell them pre-approval is never needed in Indonesia",
          "Recommend choosing the longest tenor regardless of monthly cash flow",
        ],
        correctAnswerIndex: 1,
        explanation:
          "99 Group Pro-Tip: Strong agents help buyers move faster by encouraging early document readiness and bank pre-assessment. This aligns property shortlists with real financing capacity and reduces fall-throughs.",
      },
      {
        id: 3,
        question:
          "When a seller insists on an unrealistic asking price in a competitive Jabodetabek cluster, what is a data-backed approach?",
        options: [
          "List immediately at any price to keep the seller happy",
          "Share comparable listings, recent transaction signals, and days-on-market insights to set expectations",
          "Remove all photos to make the listing seem exclusive",
          "Avoid discussing price and wait six months",
        ],
        correctAnswerIndex: 1,
        explanation:
          "99 Group Pro-Tip: Use market comparisons and platform insights to frame pricing conversations. Transparent, data-led advice builds trust and improves the chance of serious inquiries on Rumah123/99.co.",
      },
      {
        id: 4,
        question:
          "A lead found a property online but is worried about legal status (e.g., SHM/HGB clarity). What should you do?",
        options: [
          "Tell them legal documents do not matter if the price is low",
          "Encourage verifying certificates and involving notary/PPAT processes early in the journey",
          "Ask them to sign anything quickly to secure the unit",
          "Suggest they skip due diligence to save time",
        ],
        correctAnswerIndex: 1,
        explanation:
          "99 Group Pro-Tip: Trust is core to PropTech. Guide buyers to validate title status and formal steps early, coordinating with relevant professionals so decisions are informed and safer.",
      },
      {
        id: 5,
        question:
          "How can digital marketing on 99 Group platforms improve agent results for a new Jabodetabek launch?",
        options: [
          "Post once with no photos and wait",
          "Use high-quality visuals, accurate location details, and clear USPs tailored to commuter/lifestyle buyers",
          "Copy-paste another project's description word-for-word",
          "Hide the exact location to create mystery",
        ],
        correctAnswerIndex: 1,
        explanation:
          "99 Group Pro-Tip: Quality listings win attention. Combine strong visuals, precise location context (transit, schools, tolls), and clear value propositions to match what seekers filter for on 99.co and Rumah123.",
      },
    ],
  },
};

function buildDemoQuiz(topic: string, difficulty: string): QuizData {
  const base = DEMO_QUIZZES.default;
  return {
    ...base,
    quizTitle: `Demo Quiz: ${topic || "PropTech Fundamentals"}`,
    topic: topic || base.topic,
    difficulty,
  };
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  const codeBlock = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (codeBlock?.[1]) return codeBlock[1].trim();
  return trimmed;
}

function shuffleOptionsWithIndex(
  options: string[],
  correctIndex: number
): { options: string[]; correctAnswerIndex: number } {
  const indexed = options.map((opt, i) => ({ opt, isCorrect: i === correctIndex }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    options: indexed.map((x) => x.opt),
    correctAnswerIndex: indexed.findIndex((x) => x.isCorrect),
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = String(body.topic || "").trim();
    const difficulty = String(body.difficulty || "Intermediate");
    const region = String(body.region || "Indonesia (Rumah123 / 99.co)");
    const numQuestions = Number(body.numQuestions || 5);

    if (!topic) {
      return NextResponse.json({ error: "Topic is required." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      const demo = buildDemoQuiz(topic, difficulty);
      const trimmed = {
        ...demo,
        questions: demo.questions.slice(0, Math.min(numQuestions, 5)),
      };
      return NextResponse.json({ ...trimmed, mode: "demo" });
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
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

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
      return NextResponse.json(
        { error: `Gemini error: ${resp.status}`, details: text.slice(0, 400) },
        { status: 502 }
      );
    }

    const data = await resp.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    const content =
      Array.isArray(parts) && parts.length > 0
        ? parts.map((p: { text?: string }) => p.text || "").join("")
        : "";

    if (!content) {
      return NextResponse.json({ error: "No content from Gemini." }, { status: 502 });
    }

    const parsed = JSON.parse(extractJson(content)) as QuizData;
    if (!parsed.quizTitle || !Array.isArray(parsed.questions)) {
      return NextResponse.json({ error: "Invalid quiz schema from model." }, { status: 502 });
    }
    if (parsed.questions.length === 0) {
      return NextResponse.json({ error: "Model returned no questions." }, { status: 502 });
    }
    // Normalize ids and clamp
    parsed.questions = parsed.questions.map((q, i) => ({
      ...q,
      id: i + 1,
      options: Array.isArray(q.options) ? q.options.slice(0, 4) : q.options,
      correctAnswerIndex:
        typeof q.correctAnswerIndex === "number" && q.correctAnswerIndex >= 0 && q.correctAnswerIndex <= 3
          ? q.correctAnswerIndex
          : 0,
      explanation: String(q.explanation || ""),
      question: String(q.question || ""),
    }));

    // Anti-position bias: shuffle options per question and remap correct index
    parsed.questions = parsed.questions.map((q) => {
      const opts = Array.isArray(q.options) ? q.options.map((o) => String(o)) : [];
      if (opts.length !== 4) return q;
      const shuffled = shuffleOptionsWithIndex(opts, q.correctAnswerIndex);
      return {
        ...q,
        options: shuffled.options,
        correctAnswerIndex: shuffled.correctAnswerIndex,
      };
    });

    return NextResponse.json({ ...parsed, mode: "live" });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
