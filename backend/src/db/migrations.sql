-- CostForge Database Schema
-- Run these migrations in Supabase SQL Editor

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id VARCHAR(32) UNIQUE NOT NULL DEFAULT substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  workloads JSONB NOT NULL DEFAULT '[]',
  results JSONB NOT NULL DEFAULT '[]',
  total_baseline_cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total_optimized_cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total_monthly_savings DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total_annual_savings DECIMAL(12, 2) NOT NULL DEFAULT 0,
  savings_percent DECIMAL(5, 2) NOT NULL DEFAULT 0,
  lead_id UUID REFERENCES leads(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  company_name VARCHAR(255),
  role VARCHAR(100),
  monthly_spending_band VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Daily spending tracking (for AI API cap)
CREATE TABLE IF NOT EXISTS daily_spending (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  amount_spent DECIMAL(10, 4) NOT NULL DEFAULT 0,
  request_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Email notifications
CREATE TABLE IF NOT EXISTS email_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id),
  report_id UUID REFERENCES reports(id),
  email_type VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  sent_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reports_public_id ON reports(public_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_daily_spending_date ON daily_spending(date);

-- Row Level Security
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_spending ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_notifications ENABLE ROW LEVEL SECURITY;

-- Public policies (reports are publicly readable by public_id)
CREATE POLICY "Reports are publicly readable by public_id" ON reports
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert reports" ON reports
  FOR INSERT WITH CHECK (true);

-- Service role can manage all data
CREATE POLICY "Service role has full access" ON leads
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access" ON daily_spending
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access" ON email_notifications
  FOR ALL USING (auth.role() = 'service_role');
