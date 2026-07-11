
-- Extend profiles with wallet/level
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS xp INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS coins INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS level INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS last_active_date DATE;

-- CHALLENGES
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  cadence TEXT NOT NULL CHECK (cadence IN ('daily','weekly','monthly')),
  difficulty TEXT NOT NULL DEFAULT 'medium',
  xp_reward INTEGER NOT NULL DEFAULT 100,
  coin_reward INTEGER NOT NULL DEFAULT 50,
  starter_code TEXT,
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  active_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  active_to TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.challenges TO anon, authenticated;
GRANT ALL ON public.challenges TO service_role;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "challenges readable by all" ON public.challenges FOR SELECT USING (true);
CREATE POLICY "admins manage challenges" ON public.challenges FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- CHALLENGE COMPLETIONS
CREATE TABLE IF NOT EXISTS public.challenge_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  code TEXT,
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  coins_awarded INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, challenge_id)
);
GRANT SELECT, INSERT ON public.challenge_completions TO authenticated;
GRANT ALL ON public.challenge_completions TO service_role;
ALTER TABLE public.challenge_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users see own completions" ON public.challenge_completions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users insert own completions" ON public.challenge_completions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Award',
  xp_reward INTEGER NOT NULL DEFAULT 0,
  coin_reward INTEGER NOT NULL DEFAULT 0,
  threshold INTEGER NOT NULL DEFAULT 1,
  kind TEXT NOT NULL DEFAULT 'solved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.achievements TO anon, authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "achievements readable" ON public.achievements FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);
GRANT SELECT, INSERT ON public.user_achievements TO authenticated;
GRANT ALL ON public.user_achievements TO service_role;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users see own ach" ON public.user_achievements FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users unlock own ach" ON public.user_achievements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  kind TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users see own notif" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users insert own notif" ON public.notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users update own notif" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- WALLET TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  xp_delta INTEGER NOT NULL DEFAULT 0,
  coin_delta INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  ref_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.wallet_transactions TO authenticated;
GRANT ALL ON public.wallet_transactions TO service_role;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users see own tx" ON public.wallet_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users insert own tx" ON public.wallet_transactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- RPC: complete a challenge atomically (award xp/coins, log tx, create notif)
CREATE OR REPLACE FUNCTION public.complete_challenge(_challenge_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid UUID := auth.uid();
  _c RECORD;
  _already BOOLEAN;
  _new_xp INTEGER;
  _new_level INTEGER;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO _c FROM public.challenges WHERE id = _challenge_id AND is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Challenge not found'; END IF;

  SELECT EXISTS(SELECT 1 FROM public.challenge_completions WHERE user_id=_uid AND challenge_id=_challenge_id) INTO _already;
  IF _already THEN RETURN jsonb_build_object('already', true); END IF;

  INSERT INTO public.challenge_completions(user_id, challenge_id, xp_awarded, coins_awarded)
    VALUES (_uid, _challenge_id, _c.xp_reward, _c.coin_reward);

  UPDATE public.profiles
    SET xp = xp + _c.xp_reward,
        coins = coins + _c.coin_reward,
        level = GREATEST(1, FLOOR((xp + _c.xp_reward) / 1000.0)::int + 1),
        last_active_date = CURRENT_DATE,
        updated_at = now()
    WHERE user_id = _uid
    RETURNING xp, level INTO _new_xp, _new_level;

  INSERT INTO public.wallet_transactions(user_id, xp_delta, coin_delta, reason, ref_id)
    VALUES (_uid, _c.xp_reward, _c.coin_reward, 'challenge:' || _c.cadence, _c.id);

  INSERT INTO public.notifications(user_id, title, body, kind)
    VALUES (_uid, '🎉 Challenge complete!', _c.title || ' • +' || _c.xp_reward || ' XP, +' || _c.coin_reward || ' coins', 'reward');

  RETURN jsonb_build_object('ok', true, 'xp', _new_xp, 'level', _new_level, 'awarded_xp', _c.xp_reward, 'awarded_coins', _c.coin_reward);
END;
$$;
GRANT EXECUTE ON FUNCTION public.complete_challenge(UUID) TO authenticated;

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.challenge_completions;

-- Seed achievements
INSERT INTO public.achievements (code, title, description, icon, xp_reward, coin_reward, threshold, kind) VALUES
  ('first_blood','First Blood','Complete your first challenge','Swords',50,25,1,'completions'),
  ('streak_7','Week Warrior','Maintain a 7-day streak','Flame',200,100,7,'streak'),
  ('streak_30','Unstoppable','30-day streak','Flame',1000,500,30,'streak'),
  ('xp_1000','Rising Star','Earn 1,000 XP','Star',100,50,1000,'xp'),
  ('xp_10000','Code Sage','Earn 10,000 XP','Sparkles',500,250,10000,'xp'),
  ('daily_10','Daily Dynamo','Finish 10 daily challenges','Calendar',300,150,10,'daily'),
  ('weekly_4','Weekly Champion','Finish 4 weekly challenges','Trophy',500,250,4,'weekly'),
  ('monthly_1','Monthly Master','Finish a monthly challenge','Crown',800,400,1,'monthly')
ON CONFLICT (code) DO NOTHING;
