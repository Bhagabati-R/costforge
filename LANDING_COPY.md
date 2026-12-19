# Landing Page Copy — CostForge

## Hero Section

**Headline (8 words):**
Stop Overpaying for LLM API Costs

**Subheadline (22 words):**
Analyze your AI workloads and discover how much you could save with smarter model selection, prompt caching, and batch processing.

**Primary CTA:**
Analyze My LLM Costs

---

## Mocked Social Proof

**Important: The following social proof is mocked for illustration purposes only and is clearly labeled as such in the UI.**

### Mocked Statistics (Illustrative Only)
- "$2.3M in potential savings identified" — *This is a mocked example statistic*
- "10,000+ analyses completed" — *This is a mocked example statistic*
- "Used by teams at [Mocked Company Names]" — *This is a mocked example*

### Mocked Testimonials (Illustrative Only)
> "CostForge showed us we were spending $8,000/month on GPT-4 for tasks that GPT-4o-mini handles perfectly. Simple switch, huge savings."
> — *Mocked testimonial for illustration*

> "I thought prompt caching was too complicated to implement. CostForge showed me it would save $2,400/month with minimal code changes."
> — *Mocked testimonial for illustration*

**Note:** Real testimonials will be added as actual users provide feedback.

---

## FAQ Section

### Q: Is my data stored?

Your workload data is processed in real-time for the calculation. If you save a report, the workload information and results are stored with a unique public ID, but no personal information is required or stored with the analysis.

### Q: How accurate is this?

We use official, published pricing from each provider (OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq) with prices verified and dated in our PRICING_SOURCES.md file. The calculations are deterministic and reproducible. However, actual costs may vary based on your specific usage patterns, rate limiting, and provider pricing changes.

### Q: Do I need an account?

No account is required. You can analyze your LLM costs immediately without logging in, providing an email, or creating any account. Email is only requested if you want to save your report for later access.

### Q: Which LLM providers are supported?

We support six provider categories:
- **OpenAI:** GPT-4o, GPT-4o-mini, o1, o1-mini
- **Anthropic:** Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus
- **Google Gemini:** Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini 2.0 Flash
- **Mistral AI:** Mistral Large 2, Mistral Small, Codestral
- **DeepSeek:** DeepSeek Chat, DeepSeek Reasoner
- **Groq:** Llama 3.3 70B, Llama 3.1 8B, Mixtral 8x7B

### Q: How are savings calculated?

Savings are calculated through a documented optimization pipeline:
1. **Model substitution:** Finding cheaper models that meet your quality requirements
2. **Prompt caching:** Applying cache pricing to repeated prefixes (where supported)
3. **Batch processing:** Applying batch discounts to non-urgent requests (where supported)
4. **Intelligent routing:** Routing simple requests to smaller models
5. **Committed capacity:** A 20% discount assumption (as specified in the assignment)

Each optimization is applied sequentially to avoid double-counting savings. All assumptions are documented and visible in your report.
