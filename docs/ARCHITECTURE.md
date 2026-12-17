# CostForge - Architecture Document

## Overview

CostForge is a full-stack SaaS application for LLM cost optimization. It helps developers and companies analyze their AI API spending and discover potential savings through smarter model selection, prompt caching, batch processing, and intelligent routing.

## Technology Stack

### Frontend
- **React 18** - UI library with hooks and concurrent features
- **TypeScript** - Type safety and improved developer experience
- **Vite** - Fast build tool with HMR and optimized production builds
- **Tailwind CSS** - Utility-first CSS framework for rapid UI development
- **React Router** - Client-side routing
- **React Hook Form + Zod** - Form management and validation
- **Recharts** - Data visualization for savings charts
- **Lucide React** - Consistent icon library

### Backend
- **Node.js + Express** - REST API server
- **TypeScript** - Shared types with frontend
- **Zod** - Runtime validation
- **Supabase** - PostgreSQL database with built-in auth
- **Resend** - Transactional email service
- **OpenAI API** - AI-powered workload extraction

### Deployment
- **Vercel** - Frontend hosting and serverless functions
- **Supabase Cloud** - Managed PostgreSQL

## Project Structure

```
costforge/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/           # Reusable UI components
│   │   │   ├── layout/       # Navbar, Footer
│   │   │   ├── forms/        # Form components
│   │   │   └── charts/       # Chart components
│   │   ├── pages/            # Route pages
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Core business logic
│   │   │   ├── models.ts     # Model data and pricing
│   │   │   └── costEngine.ts # Cost calculation engine
│   │   ├── types/            # TypeScript definitions
│   │   └── store/            # State management
│   └── public/
├── backend/
│   └── src/
│       ├── routes/           # API endpoints
│       ├── lib/              # Utilities
│       └── middleware/       # Express middleware
└── docs/
    ├── ARCHITECTURE.md
    ├── MODEL_TIERS.md
    ├── PRICING_SOURCES.md
    └── PROMPTS.md
```

## Key Design Decisions

### 1. Deterministic Cost Engine
The cost calculation engine is completely deterministic and testable:
- No dependencies on React or external services
- Pure functions with predictable outputs
- Unit testable without mocking
- Based on published pricing data

### 2. Optimization Pipeline Order
Optimizations are applied in a specific order to avoid double-counting savings:
1. Model substitution (changes base cost)
2. Prompt caching (applies to new model's input tokens)
3. Batch processing (applies to remaining non-cached traffic)
4. Intelligent routing (applies to remaining traffic, mutually exclusive cohorts)
5. Meterline discount (applies to final list-price spend)

### 3. No Authentication Required
The application is usable without creating an account:
- Workload data stored in localStorage
- Email only requested after results are shown
- Public reports accessible via unique IDs

### 4. Server-Side AI Integration
AI workload extraction runs entirely server-side:
- API keys never exposed to frontend
- Rate limiting prevents abuse
- Daily spending cap enforced
- Graceful fallback to manual entry

## Data Flow

```
User Input → Form Validation → Cost Engine → Results Dashboard
                ↓
         Local Storage
                ↓
         API (if saving) → Supabase
                ↓
         Email via Resend
```

## Security Considerations

1. **API Key Protection**: All LLM API keys server-side only
2. **Rate Limiting**: Per-IP limits on API endpoints
3. **Input Validation**: Zod schemas on all inputs
4. **CORS**: Restricted to frontend origin
5. **Spending Cap**: Maximum $5/day on AI endpoints
6. **No PII in Public Reports**: Emails and company names excluded

## Performance Optimizations

1. **Tree Shaking**: Vite removes unused code
2. **Code Splitting**: Route-based lazy loading
3. **Memoization**: Expensive calculations cached
4. **Efficient Re-renders**: React best practices
5. **CDN**: Static assets via Vercel edge network
