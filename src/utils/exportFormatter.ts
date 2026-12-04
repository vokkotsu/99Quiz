import type { QuizData } from "@/types/quiz";

export function formatQuizAsMarkdown(q: QuizData, score: number): string {
  const lines: string[] = [];
  lines.push(`# ${q.quizTitle}`);
  lines.push("");
  lines.push(`- **Topic:** ${q.topic}`);
  lines.push(`- **Difficulty:** ${q.difficulty}`);
  lines.push(`- **Score:** ${score}/${q.questions.length}`);
  lines.push("");
  q.questions.forEach((qq, idx) => {
    lines.push(`## Q${idx + 1}. ${qq.question}`);
    qq.options.forEach((opt, oi) => {
      const label = String.fromCharCode(65 + oi);
      const mark = oi === qq.correctAnswerIndex ? "✅" : "";
      lines.push(`- ${label}. ${opt} ${mark}`.trim());
    });
    lines.push("");
    lines.push(`**99 Group Pro-Tip:** ${qq.explanation}`);
    lines.push("");
  });
  return lines.join("\n");
}

export function calculateScore(answers: number[], quiz: QuizData): number {
  return answers.reduce((acc, ans, i) => {
    if (ans === quiz.questions[i]?.correctAnswerIndex) return acc + 1;
    return acc;
  }, 0);
}

export function getPerformanceBadge(score: number, total: number): string {
  if (total <= 0) return "";
  const pct = (score / total) * 100;
  if (pct >= 80) return "PropTech Pro";
  if (pct >= 50) return "Rising Agent";
  return "Needs Coaching";
}

export function shuffleQuestionOptions(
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
