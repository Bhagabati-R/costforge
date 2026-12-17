import { supabase } from './supabase';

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
  
  // Try to update existing record
  const { error: updateError } = await supabase
    .from('daily_spending')
    .update({
      amount_spent: supabase.rpc('increment_spending', { amount }),
      request_count: supabase.rpc('increment_count'),
    })
    .eq('date', today);
  
  if (updateError) {
    // Insert new record
    const { error: insertError } = await supabase
      .from('daily_spending')
      .insert({
        date: today,
        amount_spent: amount,
        request_count: 1,
      });
    
    if (insertError) {
      console.error('Error recording spending:', insertError);
    }
  }
}
