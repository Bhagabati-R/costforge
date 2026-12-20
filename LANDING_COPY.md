# Landing Page Copy - CostForge

## Hero

**Headline (6 words):** Stop Overpaying for LLM API Costs

**Subheadline (20 words):** Analyze your AI workloads and discover how much you could save with smarter model selection, prompt caching, and batch processing.

**Primary CTA:** Analyze My LLM Costs

---

## Social Proof (MOCKED - illustrative only, not real data)

- "$2.3M in potential savings identified" (MOCKED statistic)
- "10,000+ analyses completed" (MOCKED statistic)

> "We were sending simple ticket tagging to a frontier model. The switch cut that line's cost by more than half."
> - MOCKED testimonial, not a real customer

Real testimonials will replace these once real users give feedback.

---

## FAQ

### Is my data stored?

Your form inputs stay in your browser (local storage) while you work. If AI intake is enabled and you describe your workload in plain English, that text is sent to our server to extract the fields and is not saved. If you choose to save a report, we store its workload lines (models, volumes, token sizes) and results under a random public ID, and we store your email, plus any company, role or spend band you add, in a separate leads table. The public report page and its link preview never show your email or company.

### How accurate is this?

It is a planning estimate, not a bill. Prices come from each provider's published list pricing (sources and check dates are in PRICING_SOURCES.md), and all math is deterministic code, never an AI guess. Real costs differ with your actual token counts, cache hit rate (we assume 90%), how much traffic can be routed (we assume 30% of real-time requests), and provider price changes.

### Do I need an account?

No. You can analyze your costs without logging in. Email is asked for only after you have seen your results, and only if you want to save the report.

### Which LLM providers are supported?

OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq (hosted open-weight models). Each has flagship, mid-tier and smallest models. The analyzer lists the current models.

### How are savings calculated?

In a fixed order: (1) switch to a cheaper model that meets your quality requirement, (2) apply prompt caching using the recommended model's cache prices, (3) apply batch prices to the share of traffic that can wait 24 hours, (4) route a share of easy real-time requests to a smaller model, (5) apply Meterline's assumed flat 20% committed-capacity discount. Each lever works on its own slice of traffic, so savings are not counted twice. If your setup is already efficient, we say so instead of inventing savings.