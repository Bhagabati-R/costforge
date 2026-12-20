import { supabase } from './supabase.js';

const DAILY_CAP_USD = parseFloat(process.env.DAILY_SPENDING_CAP || '5');

export async function checkSpendingCap(): Promise<{ allowed: boolean; remaining: number; spent: number }> {
  const today = new Date().toISOString().split('T')[0];
  
  const { data, error } = await supabase
    .from('daily_spending')
    .select('*')
    .eq('date', today)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    console.error('Error checking spending cap:', error);
    return { allowed: false, remaining: 0, spent: 0 };
  }
  
  const spent = data?.amount_spent || 0;
  const remaining = Math.max(0, DAILY_CAP_USD - spent);
  
  return {
    allowed: spent < DAILY_CAP_USD,
    remaining,
    spent,
  };
}

export async function recordSpending(amount: number): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  const { error } = await supabase.rpc('increment_daily_spending', { p_date: today, p_amount: amount });
  if (error) {
    console.error('Error recording spending:', error);
  }
}