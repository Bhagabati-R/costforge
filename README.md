# CostForge — LLM Cost Optimizer

**CostForge helps developers, engineering leads, and AI startups understand and reduce their monthly LLM API expenditure through intelligent workload analysis.** Enter your current LLM usage patterns, and discover how much you could save through smarter model selection, prompt caching, batch processing, and intelligent routing, without sacrificing quality.

**Live app:** https://costforge-llm.vercel.app/

## Screenshots

Full list with captions: [docs/SCREENSHOTS.md](docs/SCREENSHOTS.md)

![Landing Page](docs/screenshots/01-landing.png)
*Landing page of the deployed app.*

![AI intake input](docs/screenshots/02-intake-input.png)
*Describe your workloads in plain English.*

![AI intake result](docs/screenshots/03-intake-result.png)
*AI intake extracts the workloads; every guessed value is flagged for review.*

![Workload form](docs/screenshots/04-workload-form.png)
*Workload lines with model, volume, quality, caching and batch inputs.*

![Report summary](docs/screenshots/05-report-summary.png)
*Current cost, optimized cost, and monthly and annual savings.*

![Report breakdown](docs/screenshots/06-report-breakdown.png)
*Per-workload recommendations and savings by optimization step.*

![Report email](docs/screenshots/07-email.png)
*Report delivered by email.*

![Share page](docs/screenshots/08-share-page.png)
*Public share page for a saved report.*

![Lighthouse report](docs/screenshots/10-lighthouse.png)
*Lighthouse report on the live site: Performance 91, Accessibility 100, Best Practices 100, SEO 91.*

## Demo Video

[Watch the demo video](https://drive.google.com/file/d/1uwKYablIikX0iYobWioNcLbImKi9Ho-i/view?usp=drivesdk)

## Features

- **Free Analysis**: No account required to analyze your LLM costs
- **Multiple Providers**: OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq (17 models)
- **AI-Powered Intake**: Describe your workloads in plain English; guessed values are flagged for review
- **Comprehensive Optimization**: Model substitution, prompt caching, batch processing, and intelligent routing
- **Shareable Reports**: Save and share your cost analysis with a unique URL, and receive it by email

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for database)
- Resend API key (for transactional emails)
- Ollama with `qwen2.5:1.5b` for local AI intake, or a Groq API key for hosted AI intake (optional; the manual form works without either)

### Installation

```bash
# Clone the repository
git clone https://github.com/Bhagabati-R/costforge.git
cd costforge

# Install dependencies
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

For local AI intake, run `ollama pull qwen2.5:1.5b` once and keep Ollama running.

### Deployment

- **Backend (Render, free Web Service):** root directory `backend`, build command `npm install --include=dev && npm run build`, start command `npm start`. Set the backend environment variables below.
- **Frontend (Vercel):** root directory `frontend`, environment variable `VITE_API_URL` set to the Render URL (no trailing slash).
- **Database (Supabase):** create a project, run `backend/src/db/migrations.sql`, and add the credentials to the backend environment.
- Set `FRONTEND_URL` on Render to the Vercel URL (no trailing slash), because the backend only accepts requests from that address.
- Render's free tier sleeps when idle, so the first request after a pause can take about 50 seconds.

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
RESEND_API_KEY=your_resend_api_key
DAILY_SPENDING_CAP=5
AI_ENABLED=true
GROQ_API_KEY=optional_hosted_ai_key
```

`AI_ENABLED=false` turns AI intake off. Without `GROQ_API_KEY` the backend uses local Ollama (`OLLAMA_URL`, `OLLAMA_MODEL` are optional overrides).

## Pricing Data and Quality Scores

- All prices come from the providers' official pricing pages. Source URLs and verification dates are in [PRICING_SOURCES.md](PRICING_SOURCES.md).
- Quality scores and tier assignments are my own estimates, not benchmark results. The reasoning is in [MODEL_TIERS.md](MODEL_TIERS.md).
- Context window, cache minimum tokens and max batch size values are placeholders, because they are not on the pricing pages.
- OpenAI batch prices come from the Batch table on the pricing page and are exactly half of the standard prices.

## Customer Conversations

Four conversations were held with students and developers who use LLM APIs. The notes are in [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md). Three people asked to stay anonymous.

## Decisions

### 1. Deterministic Cost Engine vs. LLM Calculations
**Decision:** Use pure TypeScript for all cost calculations instead of asking an LLM to calculate savings.
**Why:** Deterministic calculations are reproducible, testable, and don't incur per-calculation costs. LLMs can hallucinate numbers; the cost engine must be exact.

### 2. No Authentication Required
**Decision:** Allow full analysis without login; only request email after results are shown.
**Why:** Reduces friction for the primary use case. Users can try the tool immediately, building trust before any commitment.

### 3. Optimization Pipeline Order
**Decision:** Apply optimizations in this order: model substitution → caching → batch → routing → committed capacity.
**Why:** This sequence prevents double-counting. Each lever applies to the cost left by the previous one, and committed capacity is a flat discount applied last.

### 4. Client-Side Form Persistence
**Decision:** Store form state in localStorage rather than requiring database writes during analysis.
**Why:** Faster experience, no database overhead for abandoned analyses. State syncs to the database only when the user saves a report.

### 5. Server-Side AI With Validation
**Decision:** Run AI extraction on the server (Groq when hosted, local Ollama otherwise). The model output is checked against a schema and against the user's own text, and any guessed value is flagged for review.
**Why:** Keys never reach the browser, per-IP rate limits protect the endpoint, and small models invent values, so code must verify them. The AI only extracts; it never calculates costs.

## Known Issues and Future Work

- If workload fields are left empty, the report can show 0 workloads instead of a validation warning.
- Report emails use the Resend sandbox sender, which only delivers to the account owner's address. Sending to any visitor needs a verified domain.
- The share preview image is an SVG. Some social networks (X, LinkedIn) ignore SVG images in link previews.
- On the hosted demo, text typed into the AI intake box is sent to Groq. Locally it stays on your machine with Ollama.
- Price drop alerts are not built. The save form only stores your email and the report.
