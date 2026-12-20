# CostForge - Architecture Document

## System Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Landing   │  │   Analyze   │  │   Results   │  │   Report    │        │
│  │    Page     │  │    Page     │  │    Page     │  │    Page     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                           │                    │                            │
│                    localStorage         localStorage                         │
│                   (form state)          (results)                           │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                │
                                │ HTTP/REST
                                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND (Express/Node.js)                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Extract   │  │   Workload  │  │   Report    │  │    Lead     │        │
│  │   Route     │  │   Route     │  │   Route     │  │   Route     │        │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘        │
│         │                │                │                │                │
│  ┌──────▼──────┐         │         ┌──────▼──────┐         │                │
│  │   OpenAI    │         │         │  Supabase   │◄────────┘                │
│  │   Client    │         │         │   Client    │                          │
│  └─────────────┘         │         └─────────────┘                          │
│                          │                                                   │
│  ┌───────────────────────▼───────────────────────┐                          │
│  │              Spending Cap Service              │                          │
│  │         (Daily AI usage limit: $5)            │                          │
│  └───────────────────────────────────────────────┘                          │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                │
          ┌─────────────────────┼─────────────────────┐
          │                     │                     │
          ▼                     ▼                     ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│    OpenAI API   │   │    Supabase     │   │     Resend      │
│   (Groq / Ollama) │   │   (PostgreSQL)  │   │    (Email)      │
└─────────────────┘   └─────────────────┘   └─────────────────┘
```

## Data Flow: Input to Final Report

### 1. User Input Phase
1. User lands on homepage, clicks "Analyze Costs"
2. User enters workloads manually OR types natural language description
3. If using AI extraction:
   - Text sent to `/api/extract`
   - Backend checks spending cap
   - OpenAI extracts structured workloads
   - Results validated against Zod schema
   - User reviews and edits extracted data

### 2. Calculation Phase
4. User clicks "Calculate Savings"
5. Frontend runs deterministic cost engine locally:
   - Calculate baseline cost per workload
   - Apply model substitution savings
   - Apply caching savings (where eligible)
   - Apply batch savings (where eligible)
   - Apply routing savings (where applicable)
   - Apply committed capacity discount
6. Results displayed with per-lever breakdown

### 3. Persistence Phase
7. User enters email to save report
8. POST to `/api/reports` with workloads and results
9. Backend creates report record with unique public ID
10. Backend sends email via Resend with report link
11. User redirected to shareable public report page

## Technology Stack Rationale

### Frontend: React + TypeScript + Vite
- **React:** Industry standard, large ecosystem, component reusability
- **TypeScript:** Type safety catches errors at compile time; shared types with backend
- **Vite:** Fast HMR for development, optimized production builds
- **Tailwind:** Rapid UI development with consistent design system

### Backend: Node.js + Express + TypeScript
- **Node.js:** Same language as frontend, enables code sharing
- **Express:** Minimal, flexible, well-documented
- **TypeScript:** Shared types ensure API contract consistency

### Database: Supabase (PostgreSQL)
- **PostgreSQL:** Reliable, ACID-compliant, supports JSON for flexible schema
- **Supabase:** Managed hosting, built-in auth, generous free tier
- **Row Level Security:** Protects private lead data from public access

### AI: Groq (hosted) or local Ollama (qwen2.5:1.5b)
- **Why:** Groq is used when GROQ_API_KEY is set (live demo); otherwise local Ollama with no per-request cost
- **Structured output:** JSON mode ensures parseable responses
- **Server-side only:** Protects API key, enables centralized rate limiting

### Email: Resend
- **Why Resend:** Developer-friendly API, reliable delivery, free tier
- **Transactional only:** No marketing emails, maintains trust

## LLM Cost and Latency Bounds

### Cost Boundaries
- **Maximum daily AI spend:** $5 (enforced server-side)
- **Per-request cost:** $0 for Ollama; Groq usage follows its free-tier limits
- **Daily request capacity:** ~250 extraction requests
- **Input length limit:** 2,000 characters

### Latency Expectations
- **AI extraction:** a few seconds on Groq, longer on local Ollama; 60 second timeout
- **Cost calculation:** <50ms (deterministic, client-side)
- **Report save:** 200-500ms (database write + email)

### Fallback Behavior
When daily cap reached:
1. AI extraction returns 429 with clear message
2. Manual intake form automatically shown
3. Full application remains functional
4. Cap resets at midnight UTC

## Scaling to 10,000 Reports Per Day

### Current Architecture Limits
- **Supabase:** 500 concurrent connections (sufficient for 10K/day)
- **Vercel serverless:** Auto-scales to handle traffic
- **OpenAI rate limits:** Primary bottleneck for AI extraction

### Required Changes

#### 1. Database
- Enable Supabase connection pooling (PgBouncer)
- Add read replicas for public report viewing
- Implement caching layer (Redis) for frequently accessed reports

#### 2. AI Extraction
- Implement request queuing with background workers
- Add caching for similar descriptions (semantic similarity)
- Consider fallback to cheaper/smaller models for simple extractions

#### 3. Email
- Batch email sends using Resend batch API
- Implement retry queue with exponential backoff

#### 4. CDN/Caching
- Cache public reports at edge (Vercel Edge Config)
- Pre-render OG images during report creation
- Implement stale-while-revalidate for report data

#### 5. Monitoring
- Add structured logging (LogDNA, Datadog)
- Implement alerting for spending cap thresholds
- Track per-endpoint latency and error rates

### Estimated Infrastructure Cost at 10K/day
- Supabase Pro: $25/month
- Vercel Pro: $20/month
- OpenAI: ~$50-100/month (with caching)
- Resend: $20/month
- **Total: ~$150-200/month**
