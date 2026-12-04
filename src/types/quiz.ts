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
  mode?: "demo" | "live";
};

export type DifficultyLevel =
  | "Junior / Onboarding"
  | "Intermediate"
  | "Senior / Market Expert";

export type RegionFocus =
  | "Indonesia (Rumah123 / 99.co)"
  | "Singapore (99.co)"
  | "General PropTech";

export type QuizConfig = {
  topic: string;
  difficulty: DifficultyLevel;
  region: RegionFocus;
  numQuestions: 3 | 5 | 10;
};

export type UserAnswer = number | null;
