"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Check, X } from "lucide-react";
import type { DifficultyLevel, QuizData, RegionFocus, UserAnswer } from "@/types/quiz";
import { calculateScore } from "@/utils/exportFormatter";
import { formatQuizAsMarkdown } from "@/utils/exportFormatter";
import QuizConfigForm from "./QuizConfigForm";
import QuizPlayer from "./QuizPlayer";
import QuizResults from "./QuizResults";

export default function QuizContainer() {
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState<3 | 5 | 10>(5);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Intermediate");
  const [region, setRegion] = useState<RegionFocus>("Indonesia (Rumah123 / 99.co)");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizData | null>(null);

  const [step, setStep] = useState<"config" | "quiz" | "results">("config");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const score = useMemo(() => {
    if (!quiz) return 0;
    return calculateScore(
      answers.map((a) => (typeof a === "number" ? a : -1)),
      quiz
    );
  }, [answers, quiz]);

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
      const data = (await res.json()) as QuizData & { error?: string };
      if (!res.ok) {
        throw new Error(data?.error || "Failed to generate quiz.");
      }
      setQuiz(data);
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
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg bg-[#1E293B] text-white px-4 py-3 shadow-lg">
          <Check size={18} className="text-emerald-400" />
          <span className="text-sm">{toast}</span>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-4">
          <img
            src="/99-group-wordmark.webp"
            alt="99 Group"
            className="h-10 w-auto max-w-[220px] object-contain"
          />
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
          <>
            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div className="text-sm">{error}</div>
                <button
                  className="ml-auto"
                  onClick={() => setError(null)}
                  aria-label="Dismiss"
                  type="button"
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <QuizConfigForm
              topic={topic}
              setTopic={setTopic}
              numQuestions={numQuestions}
              setNumQuestions={setNumQuestions}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              region={region}
              setRegion={setRegion}
              loading={loading}
              onSubmit={generateQuiz}
            />
          </>
        )}

        {step === "quiz" && quiz && (
          <QuizPlayer
            quiz={quiz}
            qIndex={qIndex}
            score={score}
            selected={selected}
            locked={locked}
            onSelect={handleSelect}
            onNext={nextQuestion}
          />
        )}

        {step === "results" && quiz && (
          <QuizResults
            quiz={quiz}
            answers={answers}
            score={score}
            onCopyMarkdown={copyMarkdown}
            onReset={resetAll}
            copied={copied}
          />
        )}
      </div>
    </div>
  );
}
