# 99Quiz (99 Group Employee Quiz Builder)

Interactive quiz builder for 99 Group teams (Rumah123 / 99.co). Enter a PropTech/real-estate topic and generate scenario-based multiple-choice quizzes for HR, L&D, or team leads.

**Live app:** https://99quiz.vercel.app/

## Features

- Quiz config: topic input + quick picks, number of questions (3/5/10), difficulty (Junior/Intermediate/Senior), region focus (Indonesia SG/General)
- Quiz player: progress bar, score tracking, instant feedback (correct/wrong), “99 Group Pro-Tip” explanation, next question flow
- Results: score + badge, review breakdown, copy quiz as Markdown/Slack, create another quiz
- API route `POST /api/generate-quiz` returns strict JSON for quizzes
- Demo Mode: if no Gemini API key is set, a sample quiz is returned (so the app still works)

## How it works

```mermaid
flowchart TD
    A[User configures quiz<br/>topic, difficulty, region, count] --> B[QuizContainer]
    B -->|POST /api/generate-quiz| C[API route<br/>validate request]
    C --> D[geminiQuizService.generateQuizWithGemini]
    D --> E{GEMINI_API_KEY set?}
    E -- No --> F[Build demo quiz<br/>mode: demo]
    E -- Yes --> G[Call Gemini generateContent]
    G --> H[Parse, validate & shuffle options]
    H --> I[Return quiz<br/>mode: live]
    F --> J[Quiz JSON response]
    I --> J
    J --> K[QuizPlayer<br/>answer + instant feedback]
    K --> L[QuizResults<br/>score, review, copy Markdown]
    L -->|Create another quiz| A
```

## Tech stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS, Lucide icons

## Getting started (Vercel)

This app is designed to run on **Vercel**.

### Prerequisites

- Node.js 18+ recommended (for local tooling only)
- A Vercel account (and the [Vercel CLI](https://vercel.com/docs/cli) if deploying from terminal)

### Deploy

1. Push this repo to GitHub and import it at [vercel.com/new](https://vercel.com/new), or run `npx vercel` from the project root.
2. In Vercel → Project → **Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` (optional): enables live quiz generation via the Gemini API. Without it, the app uses Demo Mode.
   - `GEMINI_MODEL` (optional): model name (default: `gemini-3.1-flash-lite`).
3. Redeploy after saving env vars.

### Local development (optional)

If you need to run locally for development:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Production hosting should use Vercel.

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
