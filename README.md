# CostForge — LLM Cost Optimizer

**CostForge helps developers, engineering leads, and AI startups understand and reduce their monthly LLM API expenditure through intelligent workload analysis.** Enter your current LLM usage patterns, and discover how much you could save through smarter model selection, prompt caching, batch processing, and intelligent routing—all without sacrificing quality.

![CostForge Dashboard](./screenshots/dashboard.png)

## Screenshots

![Landing Page](./screenshots/landing.png)
*The landing page explains the problem and guides users to analyze their costs.*

![Workload Analysis](./screenshots/analysis.png)
*Enter workloads manually or describe them in plain English for AI extraction.*

![Results Dashboard](./screenshots/results.png)
*See detailed savings breakdown with transparent calculations.*

## Demo Video

[Watch the demo video](https://www.youtube.com/watch?v=your-demo-video)

## Features

- **Free Analysis**: No account required to analyze your LLM costs
- **Multiple Providers**: Support for OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq
- **AI-Powered Intake**: Describe your workloads in plain English
- **Comprehensive Optimization**: Model substitution, prompt caching, batch processing, and intelligent routing
- **Shareable Reports**: Save and share your cost analysis with a unique URL

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for database)
- OpenAI API key (for AI extraction)
- Resend API key (for transactional emails)

### Installation

```bash
# Clone the repository
git clone https://github.com/Bhagabati-R/costforge.git
cd costforge

# Install dependencies
npm run install:all

# Or install separately
cd frontend && npm install
cd ../backend && npm install
```

### Local Execution

```bash
# Terminal 1 - Backend
cd backend
cp .env.example .env
# Edit .env with your credentials
npm run dev

# Terminal 2 - Frontend
cd frontend
cp .env.example .env
npm run dev
```

Open http://localhost:3000

### Deployment

**Frontend (Vercel):**
```bash
cd frontend
vercel --prod
```

**Backend (Vercel Serverless or Railway):**
```bash
cd backend
vercel --prod
```

**Database (Supabase):**
1. Create a new Supabase project
2. Run the migrations in `backend/src/db/migrations.sql`
3. Add credentials to backend `.env`

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=https://your-backend-url.com
```

### Backend (.env)
```
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.com
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENAI_API_KEY=your_openai_api_key
RESEND_API_KEY=your_resend_api_key
DAILY_SPENDING_CAP=5
```

## Decisions

### 1. Deterministic Cost Engine vs. LLM Calculations
**Decision:** Use pure TypeScript for all cost calculations instead of asking an LLM to calculate savings.
**Why:** Deterministic calculations are reproducible, testable, and don't incur per-calculation costs. LLMs can hallucinate numbers; the cost engine must be exact.

### 2. No Authentication Required
**Decision:** Allow full analysis without login; only request email after results are shown.
**Why:** Reduces friction for the primary use case. Users can try the tool immediately, building trust before any commitment. This maximizes conversion on an occasional-use tool.

### 3. Optimization Pipeline Order
**Decision:** Apply optimizations in this order: model substitution → caching → batch → routing → committed capacity.
**Why:** This sequence prevents double-counting. Model substitution changes the base cost; subsequent optimizations apply to the new base. Committed capacity is applied last as it's a flat discount on remaining spend.

### 4. Client-Side Form Persistence
**Decision:** Store form state in localStorage rather than requiring database writes during analysis.
**Why:** Faster user experience, no database overhead for abandoned analyses, and works offline. State syncs to database only when user explicitly saves a report.

### 5. Server-Side AI with Spending Cap
**Decision:** Run all AI extraction server-side with a hard $5/day spending limit.
**Why:** Protects API keys from exposure, allows centralized rate limiting and cost control, and ensures the tool can't be abused to drain the OpenAI budget.

## Deployed URL

**Production:** https://costforge.io (or your deployed URL)

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Recharts
- **Backend:** Node.js, Express, TypeScript
- **Database:** Supabase (PostgreSQL)
- **AI:** Groq (hosted demo) or local Ollama (qwen2.5:1.5b) for extraction. Text typed in the intake box is sent to Groq when it is enabled.
- **Email:** Resend
- **Deployment:** Vercel

## License

MIT
