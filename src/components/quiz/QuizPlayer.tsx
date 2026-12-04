"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import type { QuizData } from "@/types/quiz";

type QuizPlayerProps = {
  quiz: QuizData;
  qIndex: number;
  score: number;
  selected: number | null;
  locked: boolean;
  onSelect: (optIdx: number) => void;
  onNext: () => void;
};

export default function QuizPlayer({
  quiz,
  qIndex,
  score,
  selected,
  locked,
  onSelect,
  onNext,
}: QuizPlayerProps) {
  const q = quiz.questions[qIndex];

  return (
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
        {q.question}
      </p>

      <div className="grid gap-3">
        {q.options.map((opt, oi) => {
          const isCorrect = oi === q.correctAnswerIndex;
          const isSelected = selected === oi;
          let cls =
            "w-full rounded-xl border px-4 py-3 text-left text-sm transition sm:text-base ";
          if (!locked) {
            cls +=
              "border-slate-200 bg-white hover:border-[#1D4ED8] hover:bg-[#1D4ED8]/5";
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
              onClick={() => onSelect(oi)}
              disabled={locked}
              className={cls}
              type="button"
            >
              <span className="mr-2 font-semibold">
                {String.fromCharCode(65 + oi)}.
              </span>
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
          <p className="text-sm text-emerald-800">{q.explanation}</p>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button
          onClick={onNext}
          disabled={!locked}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
        >
          {qIndex + 1 >= quiz.questions.length ? "See Results" : "Next Question"}
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
