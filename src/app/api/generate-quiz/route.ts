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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = String(body.topic || "").trim();
    const difficulty = String(body.difficulty || "Intermediate");
    const region = String(body.region || "Indonesia (Rumah123 / 99.co)");
    const numQuestions = Number(body.numQuestions || 5);

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Demo mode
      const demo = buildDemoQuiz(topic, difficulty);
      const trimmed = {
        ...demo,
        questions: demo.questions.slice(0, Math.min(numQuestions, 5)),
      };
      return NextResponse.json({ ...trimmed, mode: "demo" });
    }

    const systemPrompt = `You are a Senior Real Estate & PropTech L&D Trainer at 99 Group (operator of 99.co and Rumah123). Generate practical, scenario-based quiz questions for employees (agents, L&D, team leads). Avoid generic trivia. Focus on practical real estate sales skills, digital marketing, mortgage basics (e.g., KPR in Indonesia context when relevant), or regional market dynamics. Return strictly valid JSON matching this schema:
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
Rules: questions.length must equal the requested number. correctAnswerIndex is 0-3. explanation should be a concise '99 Group Pro-Tip' style note tied to property industry context.`;

    const userPrompt = `Create a quiz with these settings:
- Topic: ${topic}
- Difficulty: ${difficulty}
- Region focus: ${region}
- Number of questions: ${numQuestions}

Return JSON only.`;

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.4,
        response_format: { type: "json_object" },
      }),
    });

    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json(
        { error: `OpenAI error: ${resp.status}`, details: text.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "No content from model." }, { status: 502 });
    }

    const parsed = JSON.parse(content) as QuizData;
    // Basic validation
    if (!parsed.quizTitle || !Array.isArray(parsed.questions)) {
      return NextResponse.json({ error: "Invalid quiz schema from model." }, { status: 502 });
    }
    return NextResponse.json({ ...parsed, mode: "live" });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
