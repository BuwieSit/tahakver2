import { supabase } from '../supaBaseClient';

/**
 * Awards seeds to an authenticated user.
 * Upserts the seeds row and inserts a transaction record.
 * Returns a result so callers can report an award failure without throwing.
 *
 * @param {string} userId - Supabase auth user UUID
 * @param {number} amount - Number of seeds to award
 * @param {'booking'|'ad_view'|'ad_click'|'referral'|'profile_complete'|'review'} source
 */
export async function awardSeeds(userId, amount, source) {
  if (!userId || !Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: 'Invalid user or amount.' };
  }

  try {
    const { data: existing, error: lookupError } = await supabase
      .from('seeds')
      .select('total_seeds, lifetime_seeds')
      .eq('user_id', userId)
      .maybeSingle();

    if (lookupError) throw lookupError;

    const balanceResult = existing
      ? await supabase.from('seeds').update({
        total_seeds: existing.total_seeds + amount,
        lifetime_seeds: existing.lifetime_seeds + amount,
      }).eq('user_id', userId)
      : await supabase.from('seeds').insert({
        user_id: userId,
        total_seeds: amount,
        lifetime_seeds: amount,
      });

    if (balanceResult.error) throw balanceResult.error;

    const { error: transactionError } = await supabase.from('seed_transactions').insert({
      user_id: userId,
      amount,
      source,
    });
    if (transactionError) throw transactionError;

    return { ok: true };
  } catch (err) {
    console.warn('awardSeeds failed:', err);
    return { ok: false, error: err?.message ?? 'Unknown error' };
  }
}
