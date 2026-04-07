# Forge — AI-Powered Student OS

> Built by a CS sophomore @ BITS Pilani Dubai who got tired of juggling 5 different apps to manage college life.

Forge is a full-stack productivity OS for students — combining an AI scheduling engine, gamified discipline tracker, decision coach, rich notes, and study analytics into a single, cohesive app. No backend server required: all state is persisted locally, so it deploys for free and loads instantly.

---

## Live Demo

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/292akhil2929-cmyk/forge-app&env=ANTHROPIC_API_KEY&envDescription=Anthropic+API+key+for+AI+features)

---

## What It Does

| Module | What it solves |
|---|---|
| **Smart Scheduler** | Paste in your tasks and classes — Claude builds an optimized full-day plan around your energy and deadlines |
| **Decision Engine** | Stuck on a choice? Get structured pros/cons, a regret score, and a clear recommendation |
| **Discipline System** | XP, levels, streaks, and badges turn boring habits into something you want to maintain |
| **College Hub** | Assignment tracker + weekly timetable in one view |
| **Notes + AI** | Markdown editor with one-click summarize / explain / quiz / expand |
| **Analytics** | XP trends, consistency score, badge collection — see your momentum over time |
| **Smart Nudges** | Deadline warnings, streak-at-risk alerts, inactivity reminders |

---

## Tech Stack

```
Frontend     Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion
State        Zustand (persisted to localStorage — no backend needed)
AI           Anthropic Claude API (claude-sonnet-4-6) via streaming API routes
Charts       Recharts
Icons        Lucide React
Deploy       Vercel (1-click)
```

---

## Quick Start

```bash
git clone https://github.com/292akhil2929-cmyk/forge-app
cd forge-app
npm install --legacy-peer-deps

cp .env.local.example .env.local
# Add ANTHROPIC_API_KEY — get one free at console.anthropic.com

npm run dev
# → http://localhost:3000
```

AI features (scheduler, decision engine, notes assistant) need the API key.
Everything else — tasks, discipline, college hub, analytics — works offline.

---

## Architecture

```
app/
├── api/ai/             # Streaming Claude API routes
│   ├── decision/       # Structured reasoning + regret score
│   ├── schedule/       # Full-day plan generation
│   └── notes/          # Summarize / quiz / explain
├── dashboard/          # Today view: tasks, XP, deadlines, AI schedule
├── decision/           # Decision Engine UI
├── tasks/              # Task list + discipline tracker
├── college/            # Assignments + timetable
├── notes/              # Notes CRUD + AI toolbar
├── scheduler/          # Smart Scheduler
├── analytics/          # Charts and stats
└── settings/

lib/store/              # Zustand slices: tasks, notes, user, schedule
types/                  # Full TypeScript coverage
```

---

## Why I Built This

I kept context-switching between Notion, Google Calendar, a habit tracker, and my notes app. Forge collapses all of that into one place with AI that actually understands a student's schedule — not just a generic to-do list.

---

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | For AI features | Powers scheduler, decision engine, notes AI |

---

Built by [Akhil](https://github.com/292akhil2929-cmyk) · BITS Pilani Dubai Campus · CS 2026
