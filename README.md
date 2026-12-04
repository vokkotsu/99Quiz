# 99Quiz (99 Group Employee Quiz Builder)

Interactive quiz builder for 99 Group teams (Rumah123 / 99.co). Enter a PropTech/real-estate topic and generate scenario-based multiple-choice quizzes for HR, L&D, or team leads.

## Features

- Quiz config: topic input + quick picks, number of questions (3/5/10), difficulty (Junior/Intermediate/Senior), region focus (Indonesia SG/General)
- Quiz player: progress bar, score tracking, instant feedback (correct/wrong), “99 Group Pro-Tip” explanation, next question flow
- Results: score + badge, review breakdown, copy quiz as Markdown/Slack, create another quiz
- API route `POST /api/generate-quiz` returns strict JSON for quizzes
- Demo Mode: if no Gemini API key is set, a sample quiz is returned (so the app still works)

## Tech stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS, Lucide icons

## Getting started

### Prerequisites

- Node.js 18+ recommended
- npm

### Install

```bash
npm install
```

### Environment variables

Copy `.env.example` to `.env.local` and fill in values if you want live AI generation:

```bash
cp .env.example .env.local
```

- `GEMINI_API_KEY` (optional): enables live quiz generation via the Gemini API. Without it, the app uses Demo Mode.
- `GEMINI_MODEL` (optional): model name (default: `gemini-3.1-flash-lite`).

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm run start
```

## API

`POST /api/generate-quiz`

Body (JSON):

```json
{
  "topic": "Property market updates in Jakarta & Jabodetabek",
  "difficulty": "Intermediate",
  "region": "Indonesia (Rumah123 / 99.co)",
  "numQuestions": 5
}
```

Response: quiz JSON (`quizTitle`, `topic`, `difficulty`, `questions[]`) plus `mode` (`demo` or `live`).

## Notes

- Keep secrets in `.env.local` (ignored by git). Do not commit API keys.
- This project was customized for 99 Group branding/colors.

## License

Private/internal use unless stated otherwise.
