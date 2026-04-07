# 🎓 Student OS — Your Academic Command Center

> The all-in-one OS for students. Tasks, AI scheduling, notes, discipline system, decision engine — all in one app.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Set up environment
```bash
cp .env.local.example .env.local
# Edit .env.local and add your Anthropic API key
```

Get your API key at: https://console.anthropic.com

### 3. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deploy to Vercel (Free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Add environment variable: `ANTHROPIC_API_KEY = your_key`
4. Deploy → Done ✅

---

## ✨ Features

| Feature | Description |
|---|---|
| 🏠 **Dashboard** | Today's tasks, XP, streak, deadlines, AI schedule at a glance |
| 🧠 **Decision Engine** | Ask the AI coach anything — get clear decisions, pros/cons, regret score |
| ⚡ **Discipline System** | XP, levels, streaks, badges — gamified study habit building |
| 🎓 **College Hub** | Assignments with deadlines + weekly timetable view |
| 📝 **Notes System** | Rich markdown editor with AI summarize/explain/quiz/expand |
| 📅 **Smart Scheduler** | AI builds your entire day — tasks, classes, breaks balanced |
| 📊 **Analytics** | XP over time, consistency score, task charts, badge collection |
| 🔔 **Smart Nudges** | Streak risk, deadline warnings, inactivity reminders |
| ⚙️ **Settings** | Name, schedule preferences, nudge control |

---

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: Zustand (persisted to localStorage)
- **AI**: Anthropic Claude API (claude-sonnet-4-6)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React

---

## 📁 Project Structure

```
student-os/
├── app/                    # Next.js App Router pages
│   ├── api/ai/            # AI API routes (decision, schedule, notes)
│   ├── dashboard/         # Home page
│   ├── decision/          # AI Decision Engine
│   ├── tasks/             # Tasks & discipline
│   ├── college/           # Assignments & timetable
│   ├── notes/             # Notes system
│   ├── scheduler/         # Smart scheduler
│   ├── analytics/         # Progress analytics
│   └── settings/          # User settings
├── components/            # React components by feature
├── lib/
│   └── store/             # Zustand state store
├── types/                 # TypeScript types
└── public/                # Static assets
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (required for AI features) |

AI features that require the key: Decision Engine, Smart Scheduler, Notes AI assistant.
All other features (tasks, notes, college hub, gamification) work without it.

---

Built with Claude Code
