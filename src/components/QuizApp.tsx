"use client";

import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  ChevronRight,
  AlertCircle,
  X,
} from "lucide-react";

type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
};

type QuizData = {
  quizTitle: string;
  topic: string;
  difficulty: string;
  questions: QuizQuestion[];
  mode?: "demo" | "live";
};

const QUICK_TOPICS = [
  "Top skills of a property agent in 2025",
  "Property market updates in Jakarta & Jabodetabek",
  "Understanding KPR Takeover & mortgage financing",
];

function formatQuizAsMarkdown(q: QuizData, score: number): string {
  const lines: string[] = [];
  lines.push(`# ${q.quizTitle}`);
  lines.push(``);
  lines.push(`- **Topic:** ${q.topic}`);
  lines.push(`- **Difficulty:** ${q.difficulty}`);
  lines.push(`- **Score:** ${score}/${q.questions.length}`);
  lines.push(``);
  q.questions.forEach((qq, idx) => {
    lines.push(`## Q${idx + 1}. ${qq.question}`);
    qq.options.forEach((opt, oi) => {
      const label = String.fromCharCode(65 + oi);
      const mark = oi === qq.correctAnswerIndex ? "✅" : "";
      lines.push(`- ${label}. ${opt} ${mark}`.trim());
    });
    lines.push(``);
    lines.push(`**99 Group Pro-Tip:** ${qq.explanation}`);
    lines.push(``);
  });
  return lines.join("\n");
}

export default function QuizApp() {
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState<3 | 5 | 10>(5);
  const [difficulty, setDifficulty] = useState<
    "Junior / Onboarding" | "Intermediate" | "Senior / Market Expert"
  >("Intermediate");
  const [region, setRegion] = useState<"Indonesia (Rumah123 / 99.co)" | "Singapore (99.co)" | "General PropTech">(
    "Indonesia (Rumah123 / 99.co)"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizData | null>(null);

  // player state
  const [step, setStep] = useState<"config" | "quiz" | "results">("config");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const score = useMemo(() => {
    if (!quiz) return 0;
    return answers.reduce((acc, ans, i) => {
      if (ans === quiz.questions[i]?.correctAnswerIndex) return acc + 1;
      return acc;
    }, 0);
  }, [answers, quiz]);

  const badge = useMemo(() => {
    if (!quiz) return "";
    const pct = (score / quiz.questions.length) * 100;
    if (pct >= 80) return "PropTech Pro";
    if (pct >= 50) return "Rising Agent";
    return "Needs Coaching";
  }, [score, quiz]);

  async function generateQuiz() {
    setError(null);
    if (!topic.trim()) {
      setError("Please enter a topic first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          difficulty,
          region,
          numQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to generate quiz.");
      }
      setQuiz(data as QuizData);
      setQIndex(0);
      setSelected(null);
      setLocked(false);
      setAnswers([]);
      setStep("quiz");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleSelect(optIdx: number) {
    if (locked || !quiz) return;
    setSelected(optIdx);
    setLocked(true);
    setAnswers((prev) => {
      const copy = [...prev];
      copy[qIndex] = optIdx;
      return copy;
    });
  }

  function nextQuestion() {
    if (!quiz) return;
    if (qIndex + 1 >= quiz.questions.length) {
      setStep("results");
      return;
    }
    setQIndex((i) => i + 1);
    setSelected(null);
    setLocked(false);
  }

  async function copyMarkdown() {
    if (!quiz) return;
    const md = formatQuizAsMarkdown(quiz, score);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setToast("Copied quiz as Markdown/Slack message.");
      setTimeout(() => setCopied(false), 2000);
      setTimeout(() => setToast(null), 2500);
    } catch {
      setToast("Could not copy. Please try again.");
      setTimeout(() => setToast(null), 2500);
    }
  }

  function resetAll() {
    setStep("config");
    setQuiz(null);
    setQIndex(0);
    setSelected(null);
    setLocked(false);
    setAnswers([]);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg bg-[#1E293B] text-white px-4 py-3 shadow-lg">
          <Check size={18} className="text-emerald-400" />
          <span className="text-sm">{toast}</span>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D4ED8] text-white font-bold">
            99
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] sm:text-3xl">
              Employee Quiz Builder
            </h1>
            <p className="text-sm text-slate-600">
              Generate interactive PropTech quizzes for your team (99 Group)
            </p>
          </div>
        </div>

        {step === "config" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-2">
              <Sparkles className="text-[#1D4ED8]" size={20} />
              <h2 className="text-lg font-semibold">Quiz Configuration</h2>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div className="text-sm">{error}</div>
                <button className="ml-auto" onClick={() => setError(null)} aria-label="Dismiss">
                  <X size={16} />
                </button>
              </div>
            )}

            <label className="mb-2 block text-sm font-medium text-slate-700">
              Topic
            </label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder='e.g., "Top skills of a property agent in 2025"'
              className="mb-3 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />

            <div className="mb-6 flex flex-wrap gap-2">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTopic(t)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Number of Questions
                </label>
                <div className="flex rounded-xl border border-slate-200 p-1">
                  {[3, 5, 10].map((n) => (
                    <button
                      key={n}
                      onClick={() => setNumQuestions(n as 3 | 5 | 10)}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${
                        numQuestions === n
                          ? "bg-[#1D4ED8] text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Difficulty
                </label>
                <div className="flex flex-col gap-2">
                  {(
                    ["Junior / Onboarding", "Intermediate", "Senior / Market Expert"] as const
                  ).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`rounded-lg border px-3 py-2 text-left text-sm ${
                        difficulty === d
                          ? "border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Region Focus
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value as typeof region)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
                >
                  <option value="Indonesia (Rumah123 / 99.co)">Indonesia (Rumah123 / 99.co)</option>
                  <option value="Singapore (99.co)">Singapore (99.co)</option>
                  <option value="General PropTech">General PropTech</option>
                </select>
              </div>
            </div>

            <button
              onClick={generateQuiz}
              disabled={loading}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Quiz <ChevronRight size={18} />
                </>
              )}
            </button>

            {loading && (
              <div className="mt-6 space-y-3">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
              </div>
            )}
          </div>
        )}

        {step === "quiz" && quiz && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {quiz.quizTitle}
                </p>
                <h2 className="text-lg font-semibold text-[#1E293B]">
                  Question {qIndex + 1} of {quiz.questions.length}
                </h2>
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                Score: {score}
              </div>
            </div>

            <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-[#10B981] transition-all"
                style={{ width: `${((qIndex + 1) / quiz.questions.length) * 100}%` }}
              />
            </div>

            <p className="mb-6 text-base font-medium leading-relaxed text-[#1E293B] sm:text-lg">
              {quiz.questions[qIndex].question}
            </p>

            <div className="grid gap-3">
              {quiz.questions[qIndex].options.map((opt, oi) => {
                const isCorrect = oi === quiz.questions[qIndex].correctAnswerIndex;
                const isSelected = selected === oi;
                let cls =
                  "w-full rounded-xl border px-4 py-3 text-left text-sm transition sm:text-base ";
                if (!locked) {
                  cls += "border-slate-200 bg-white hover:border-[#1D4ED8] hover:bg-[#1D4ED8]/5";
                } else if (isCorrect) {
                  cls += "border-emerald-500 bg-emerald-50 text-emerald-900";
                } else if (isSelected && !isCorrect) {
                  cls += "border-red-400 bg-red-50 text-red-900";
                } else {
                  cls += "border-slate-200 bg-slate-50 text-slate-500";
                }

                return (
                  <button
                    key={oi}
                    onClick={() => handleSelect(oi)}
                    disabled={locked}
                    className={cls}
                  >
                    <span className="mr-2 font-semibold">{String.fromCharCode(65 + oi)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {locked && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="mb-1 text-sm font-semibold text-emerald-900">
                  99 Group Pro-Tip
                </p>
                <p className="text-sm text-emerald-800">
                  {quiz.questions[qIndex].explanation}
                </p>
              </div>
            )}

            <div className="mt-8 flex justify-end">
              <button
                onClick={nextQuestion}
                disabled={!locked}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {qIndex + 1 >= quiz.questions.length ? "See Results" : "Next Question"}
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === "results" && quiz && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 text-center">
              <p className="text-sm font-medium text-slate-500">Final Score</p>
              <p className="mt-2 text-4xl font-bold text-[#1E293B]">
                {score} / {quiz.questions.length}
              </p>
              <p className="mt-2 text-lg font-semibold text-[#10B981]">{badge}</p>
              {quiz.mode === "demo" && (
                <p className="mt-2 text-xs text-slate-500">
                  Demo mode (no API key configured). Set GEMINI_API_KEY to generate live quizzes.
                </p>
              )}
            </div>

            <details className="mb-6 rounded-xl border border-slate-200">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-[#1E293B]">
                Review Breakdown
              </summary>
              <div className="space-y-4 border-t border-slate-200 px-4 py-4">
                {quiz.questions.map((qq, i) => {
                  const userAns = answers[i];
                  const correct = qq.correctAnswerIndex;
                  const ok = userAns === correct;
                  return (
                    <div key={qq.id} className="rounded-lg bg-slate-50 p-4">
                      <p className="mb-2 text-sm font-semibold text-[#1E293B]">
                        Q{i + 1}. {qq.question}
                      </p>
                      <p className="text-sm text-slate-700">
                        Your answer:{" "}
                        <span className={ok ? "text-emerald-700" : "text-red-700"}>
                          {userAns >= 0 ? `${String.fromCharCode(65 + userAns)}. ${qq.options[userAns]}` : "Not answered"}
                        </span>
                      </p>
                      {!ok && (
                        <p className="text-sm text-slate-700">
                          Correct: {String.fromCharCode(65 + correct)}. {qq.options[correct]}
                        </p>
                      )}
                      <p className="mt-2 text-sm text-slate-600">{qq.explanation}</p>
                    </div>
                  );
                })}
              </div>
            </details>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={copyMarkdown}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1E293B] hover:bg-slate-50"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                Copy Quiz as Markdown / Slack Message
              </button>
              <button
                onClick={resetAll}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                <RotateCcw size={18} />
                Create Another Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
