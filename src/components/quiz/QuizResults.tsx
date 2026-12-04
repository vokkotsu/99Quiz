"use client";

import React from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import type { QuizData, UserAnswer } from "@/types/quiz";
import {
  formatQuizAsMarkdown,
  getPerformanceBadge,
} from "@/utils/exportFormatter";

type QuizResultsProps = {
  quiz: QuizData;
  answers: UserAnswer[];
  score: number;
  onCopyMarkdown: () => Promise<void>;
  onReset: () => void;
  copied: boolean;
};

export default function QuizResults({
  quiz,
  answers,
  score,
  onCopyMarkdown,
  onReset,
  copied,
}: QuizResultsProps) {
  const badge = getPerformanceBadge(score, quiz.questions.length);

  return (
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
                    {typeof userAns === "number" && userAns >= 0
                      ? `${String.fromCharCode(65 + userAns)}. ${qq.options[userAns]}`
                      : "Not answered"}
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
          onClick={onCopyMarkdown}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1E293B] hover:bg-slate-50"
          type="button"
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
          Copy Quiz as Markdown / Slack Message
        </button>
        <button
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          type="button"
        >
          <RotateCcw size={18} />
          Create Another Quiz
        </button>
      </div>
    </div>
  );
}
