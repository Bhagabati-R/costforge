# CostForge - LLM Cost Optimizer

**Optimize your LLM API spending with intelligent cost analysis.**

![CostForge](https://costforge.io/og-image.png)

## Features

- **Free Analysis**: No account required to analyze your LLM costs
- **Multiple Providers**: Support for OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq
- **AI-Powered Intake**: Describe your workloads in plain English
- **Comprehensive Optimization**: Model substitution, prompt caching, batch processing, and intelligent routing
- **Shareable Reports**: Save and share your cost analysis

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key (for AI extraction)
- Resend API key (for emails)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourorg/costforge.git
cd costforge

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### Configuration

Create `.env` files:

**frontend/.env**
```
VITE_API_URL=http://localhost:3001
```

**backend/.env**
```
PORT=3001
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_key
RESEND_API_KEY=your_resend_key
DAILY_SPENDING_CAP=5
```

### Running Locally

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Open http://localhost:3000

## Project Structure

```
costforge/
├── frontend/           # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── pages/      # Route pages
│   │   ├── lib/        # Core logic (cost engine, models)
│   │   └── types/      # TypeScript definitions
│   └── ...
├── backend/            # Node.js + Express
│   └── src/
│       ├── routes/     # API endpoints
│       └── ...
└── docs/               # Documentation
    ├── ARCHITECTURE.md
    ├── MODEL_TIERS.md
    ├── PRICING_SOURCES.md
    └── PROMPTS.md
```

## Key Components

### Cost Calculation Engine

The cost engine is deterministic and testable:
- Located in `frontend/src/lib/costEngine.ts`
- Pure functions with predictable outputs
- Based on official provider pricing

### Model Data

All model pricing and capabilities:
- Located in `frontend/src/lib/models.ts`
- Updated from official sources
- See `docs/PRICING_SOURCES.md` for verification dates

## Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test
```

## Deployment

### Frontend (Vercel)

```bash
cd frontend
vercel --prod
```

### Backend (Vercel Serverless)

```bash
cd backend
vercel --prod
```

### Database (Supabase)

1. Create a new Supabase project
2. Run migrations (see `backend/src/db/migrations.sql`)
3. Configure environment variables

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

MIT License - see LICENSE file

## Support

- Documentation: [docs.costforge.io](https://docs.costforge.io)
- Issues: [GitHub Issues](https://github.com/yourorg/costforge/issues)
- Email: support@costforge.io

---

Built with ❤️ by the CostForge team
