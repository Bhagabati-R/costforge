# Metrics — CostForge

## North Star Metric

**Completed Cost Analyses per Week**

**Why this metric:**
Unlike daily active users (which doesn't make sense for an occasional-use tool), completed analyses directly measure the core value delivered: helping someone understand their LLM costs. Each completed analysis represents a user who:
1. Entered their workload data
2. Received actionable cost insights
3. Has the information needed to make optimization decisions

This metric aligns with the business goal of generating qualified leads for Meterline while providing genuine value to users.

---

## Input Metrics

### 1. Landing Page to Analysis Start Rate
**Target:** >40% of landing page visitors click "Analyze Costs"

This measures how compelling the value proposition and CTA are. If this drops, we need to improve landing page messaging or reduce friction to start.

### 2. Analysis Completion Rate
**Target:** >70% of started analyses are completed

This measures the form/UX quality. If users abandon halfway through, the form may be too complex or the AI extraction is failing.

### 3. Report Save Rate (Email Capture)
**Target:** >25% of completed analyses result in email capture

This measures the perceived value of the results. If users don't save their reports, either the savings aren't compelling or the results aren't trustworthy.

---

## Initial Instrumentation Plan

### Events to Track

| Event | Properties |
|-------|------------|
| `page_view` | path, referrer, device_type |
| `analysis_started` | entry_method (manual/ai) |
| `workload_added` | provider, model, task_type |
| `ai_extraction_triggered` | text_length |
| `ai_extraction_success` | workloads_extracted, processing_time |
| `ai_extraction_failed` | error_type, fallback_used |
| `analysis_completed` | total_workloads, baseline_cost, savings_amount |
| `report_saved` | email_domain, savings_tier |
| `report_shared` | share_method |

### Tools
- **Frontend:** PostHog or Mixpanel (privacy-friendly, cookie-consent aware)
- **Backend:** Custom logging to Supabase for API metrics

### Dashboard
Create a simple dashboard showing:
- Daily/weekly analyses
- Conversion funnel visualization
- Top referrers
- AI extraction success rate
- Average savings identified

---

## Pivot Indicator

**If <10% of completed analyses result in email capture after 1,000 analyses:**

This would indicate the results aren't perceived as valuable enough to save. Possible reasons:
1. Savings amounts are too small (targeting wrong users)
2. Recommendations aren't actionable enough
3. Trust issues with the calculation methodology
4. UX friction in the save flow

**Action:** Conduct user interviews with people who completed analyses but didn't save, specifically asking what would make the results more valuable. Consider adding features like:
- Specific implementation guides for each recommendation
- Competitive analysis vs similar companies
- One-click "apply this optimization" connections to providers
