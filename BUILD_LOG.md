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
**Hours worked:** 11
**Shipped today:**
- Replaced the paid OpenAI extraction with local Ollama (qwen2.5:1.5b) behind a Zod schema, with a timeout and an AI_ENABLED switch
- Added a grounding step that resets numbers and quality values the user never stated and marks them as inferred
- Intake form now persists across reloads and shows a manual-fallback message
- Fixed cost-engine double-counting by applying levers to disjoint traffic slices
- Added 17 tests (11 frontend, 6 backend)
- Set up ESLint in both folders
- Moved the 12 docs to the repo root

**Learned:**
- A 1.5b model invents values (wrong provider, 100% batch share), so code must check each value against the user's text
- Levers must work on separate slices of traffic or savings get counted twice

**Stuck on:**
- ESLint 9 peer-dependency clash with @eslint/js 10
- Two engine tests that were wrong because of the 1024-token caching minimum

**Tomorrow:**
- Save real workloads in reports, send the report email, add the OG image, fix CI

---

## Day 4 — 2026-12-20
**Hours worked:** 17
**Shipped today:**
- Reports now store and return the workload lines (models and volumes) while the public response hides email
- Per-IP rate limits on leads and extract, trust proxy, larger body limit
- Removed the OpenAI dependency
- Atomic spending-cap SQL function
- Transactional report email through Resend (delivery verified)
- Dynamic Open Graph image and Twitter card share page
- Rewrote CI (lint, typecheck, tests) after the old deploy job failed
- Added Render and Vercel config
- Replaced model data with 17 models copied from the official pricing pages of 6 providers, with sources and dates in PRICING_SOURCES.md and tier reasoning in MODEL_TIERS.md
- Updated tests to the new prices
- Held 4 customer conversations and wrote them up in CUSTOMER_CONVERSATIONS.md
- Deployed the backend on Render (free) and the frontend on Vercel
- Added a hosted Groq option for AI intake (Ollama stays the local default), with 2 new backend tests; AI intake now works on the live site
- Tested the live site and took screenshots
- AI intake is off on the free host, so the demo shows the manual-form fallback, and the local Ollama run is shown in a separate screenshot

**Learned:**
- Resend's sandbox sender only delivers to the account owner's own address, so sending to any visitor needs a verified domain
- Social crawlers need server-rendered meta tags, not React
- Official pricing pages differ from third-party sites
- Render's production install skips dev dependencies, so the TypeScript build failed until dev dependencies were included
- Ollama cannot run on a free host
- Empty form fields can lead to a report with 0 workloads, which is a validation gap

**Stuck on:**
- Port 3001 already in use from an old backend process
- CI deploy job failing because it needed Vercel secrets
- Two failed Render builds (TypeScript config error)
- AI intake on the hosted site

**Tomorrow:**
- README, PROMPTS.md and TESTS.md updates
- Demo video and Lighthouse run
- Final commit and submit

---

## Day 5 — 2026-12-21
**Hours worked:** 0.6
**Shipped today:**
- Finalised the README with Lighthouse scores and the demo video link
- Rewrote CUSTOMER_CONVERSATIONS.md to the assignment format, with claims matched to what the app does
- Final checks on the live site, screenshots and docs
- Submitted the assignment

**Learned:**
- Docs must only claim what the app really does, because reviewers compare them with the live site

**Stuck on:**
- Nothing blocking

**Tomorrow:**
- Rotate the Supabase key after submission

---

## Day 6 — 2026-12-22
**Hours worked:** 0
**Shipped today:** Nothing. The assignment was submitted on Day 5, so no work was done on Day 6.
**Learned:** Nothing new.
**Stuck on:** Nothing.
**Tomorrow:** Rotate the Supabase key and wait for the review result.
