# Build Log — CostForge LLM Cost Optimizer

## Day 1 — 2026-12-17
**Hours worked:** 6
**Shipped today:**
- Project initialization with Vite + React + TypeScript frontend
- Express + TypeScript backend setup
- Core type definitions for models, workloads, and optimization results
- Model data structure with 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq)
- Tailwind CSS configuration with custom design system
- Basic UI components: Button, Input, Select, Card, Badge
- Navbar and Footer layout components

**Learned:**
- Deterministic cost calculation requires careful ordering of optimization levers to avoid double-counting
- Provider pricing varies significantly - some support caching, others don't
- Quality tier mapping to task types needs benchmark-backed justification

**Stuck on:**
- Deciding optimization pipeline order (model substitution → caching → batch → routing → committed capacity)
- Handling edge cases where caching doesn't apply to replaced models

**Tomorrow:**
- Implement complete cost calculation engine
- Build workload input form with validation
- Create AI extraction endpoint

---

## Day 2 — 2026-12-18
**Hours worked:** 14
**Shipped today:**
- Complete deterministic cost calculation engine with 8 unit tests
- Landing page with hero, problem section, how-it-works, features, FAQ
- Workload analysis page with manual input and AI extraction textarea
- Results dashboard with savings breakdown
- Report page for shareable public reports
- Backend API routes: workload calculation, report creation, lead capture, AI extraction
- Supabase client configuration and database migration schema created
- Spending cap module written (requires Supabase connection to function)
- Rate limiting configured in Express (100 requests/minute per IP)
- Fixed TypeScript compilation errors across frontend and backend
- Created documentation: ARCHITECTURE.md, MODEL_TIERS.md, PRICING_SOURCES.md, PROMPTS.md
- Added vite-env.d.ts for proper type declarations
- Created BUILD_LOG.md, RETRO.md, TESTS.md
- Created GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md
- Fixed navigation issues on landing page (smooth scrolling)
- Initial git commits and push to GitHub

**Learned:**
- Prompt caching savings depend on minimum token thresholds per provider
- Batch pricing isn't available for all models - must check per-model support
- Intelligent routing is only effective for certain task types (classification, summarization, chat)
- The 20% committed capacity discount must be applied last to avoid inflating other savings
- React Router hash navigation requires custom handling for smooth scrolling
- Documentation requirements are very specific - exact word counts matter

**Stuck on:**
- Ensuring no double-counting when applying multiple optimization levers
- Handling concurrent requests for spending cap enforcement
- Need to implement actual email sending with Resend (code not written)
- Need to add Open Graph image generation (code not written)
- Customer conversations require actual user interviews

**Tomorrow:**
- Configure Supabase with real credentials
- Implement email delivery with Resend
- Add Open Graph image generation
- Run and verify all tests pass

---

## Day 3 — 2026-12-19
**Hours worked:** 0
**Reason:** [To be filled based on actual work]

**Shipped today:**
- [None yet]

**Learned:**
- [To be filled]

**Stuck on:**
- [To be filled]

**Tomorrow:**
- [To be filled]

---

## Day 4 — 2026-12-20
**Hours worked:** 0
**Reason:** [To be filled based on actual work]

**Shipped today:**
- [None yet]

**Learned:**
- [To be filled]

**Stuck on:**
- [To be filled]

**Tomorrow:**
- [To be filled]

---

## Day 5 — 2026-12-21
**Hours worked:** 0
**Reason:** [To be filled based on actual work]

**Shipped today:**
- [None yet]

**Learned:**
- [To be filled]

**Stuck on:**
- [To be filled]

**Tomorrow:**
- [To be filled]

---

## Day 6 — 2026-12-22
**Hours worked:** 0
**Reason:** [To be filled based on actual work]

**Shipped today:**
- [None yet]

**Learned:**
- [To be filled]

**Stuck on:**
- [To be filled]

**Tomorrow:**
- Final submission preparation
