"use client";

import React from "react";
import { ChevronRight, Sparkles } from "lucide-react";
import type { DifficultyLevel, QuizConfig, RegionFocus } from "@/types/quiz";
import {
  DIFFICULTY_OPTIONS,
  QUICK_TOPICS,
  REGION_OPTIONS,
} from "@/constants/quizPresets";

type QuizConfigFormProps = {
  topic: string;
  setTopic: (v: string) => void;
  numQuestions: 3 | 5 | 10;
  setNumQuestions: (v: 3 | 5 | 10) => void;
  difficulty: DifficultyLevel;
  setDifficulty: (v: DifficultyLevel) => void;
  region: RegionFocus;
  setRegion: (v: RegionFocus) => void;
  loading: boolean;
  onSubmit: () => void;
};

export default function QuizConfigForm({
  topic,
  setTopic,
  numQuestions,
  setNumQuestions,
  difficulty,
  setDifficulty,
  region,
  setRegion,
  loading,
  onSubmit,
}: QuizConfigFormProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="text-[#1D4ED8]" size={20} />
        <h2 className="text-lg font-semibold">Quiz Configuration</h2>
      </div>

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
            type="button"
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
                type="button"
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
            {DIFFICULTY_OPTIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${
                  difficulty === d
                    ? "border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
                type="button"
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
            onChange={(e) => setRegion(e.target.value as RegionFocus)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            {REGION_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={loading}
        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        type="button"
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
  );
}
