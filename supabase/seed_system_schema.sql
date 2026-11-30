-- =============================================================
-- TAHAK Seed System Schema
-- Run this in the Supabase SQL Editor
-- =============================================================

-- 1. SEEDS TABLE — one row per user, tracks current + lifetime total
CREATE TABLE IF NOT EXISTS public.seeds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total_seeds INTEGER NOT NULL DEFAULT 0 CHECK (total_seeds >= 0),
    lifetime_seeds INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_seeds >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE (user_id)
);

-- 2. SEED TRANSACTIONS TABLE — one row per earning event
CREATE TABLE IF NOT EXISTS public.seed_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    source TEXT NOT NULL CHECK (source IN ('booking', 'ad_view', 'ad_click', 'referral', 'profile_complete', 'review')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. Enable RLS
ALTER TABLE public.seeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seed_transactions ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies — seeds
CREATE POLICY "Users can view own seeds"
    ON public.seeds FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own seeds row"
    ON public.seeds FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own seeds"
    ON public.seeds FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all seeds"
    ON public.seeds FOR SELECT
    TO authenticated
    USING (public.is_admin());

-- 5. RLS Policies — seed_transactions
CREATE POLICY "Users can view own transactions"
    ON public.seed_transactions FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
    ON public.seed_transactions FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all transactions"
    ON public.seed_transactions FOR SELECT
    TO authenticated
    USING (public.is_admin());

-- 6. Auto-update updated_at trigger on seeds
CREATE OR REPLACE FUNCTION public.update_seeds_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = timezone('utc', now());
    RETURN NEW;
END;
$$;

CREATE TRIGGER seeds_updated_at
    BEFORE UPDATE ON public.seeds
    FOR EACH ROW EXECUTE FUNCTION public.update_seeds_updated_at();