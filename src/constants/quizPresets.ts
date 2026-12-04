import type { DifficultyLevel, QuizData, RegionFocus } from "@/types/quiz";

export const QUICK_TOPICS: string[] = [
  "Top skills of a property agent in 2025",
  "Property market updates in Jakarta & Jabodetabek",
  "Understanding KPR Takeover & mortgage financing",
];

export const DIFFICULTY_OPTIONS: DifficultyLevel[] = [
  "Junior / Onboarding",
  "Intermediate",
  "Senior / Market Expert",
];

export const REGION_OPTIONS: RegionFocus[] = [
  "Indonesia (Rumah123 / 99.co)",
  "Singapore (99.co)",
  "General PropTech",
];

export const DEMO_QUIZ: QuizData = {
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
};
