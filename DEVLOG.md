# Development Log

A short narrative of the main decisions and problems. Daily hours and task lists are in [BUILD_LOG.md](BUILD_LOG.md).

## Dec 17-18: Foundation
Set up a Vite + React + TypeScript frontend and an Express + TypeScript backend. Built a deterministic cost engine in plain TypeScript, because an LLM must never calculate savings. Chose the lever order (model substitution, caching, batch, routing, committed capacity) so savings are not double-counted.

## Dec 19: AI intake and correctness
Replaced the paid OpenAI extraction with local Ollama (qwen2.5:1.5b). The small model invented values, so I added schema validation and a grounding step that resets numbers the user never stated and flags them for review. Fixed cost-engine double-counting by applying levers to separate slices of traffic. Grew the test suite and added CI.

## Dec 20: Pricing audit, deployment, hosted intake
Replaced old model data with prices copied from each provider's official pricing page. Several third-party sites had wrong prices (Groq, Mistral), so official pages were used and sources are in PRICING_SOURCES.md. Deployed the backend on Render and the frontend on Vercel, and fixed failed Render builds caused by dev dependencies being skipped in production. Ollama cannot run on a free host, so I added an optional hosted Groq path, with Ollama staying the local default. Collected four written conversations with LLM API users (CUSTOMER_CONVERSATIONS.md).

## Dec 21: Wrap-up
Finalised the README, Lighthouse scores, demo video link and docs, and made the claims match what the app does.

## Known gaps
Usage alerts, a usage dashboard and a validation warning for empty workload fields are not built. See the README Known Issues.
