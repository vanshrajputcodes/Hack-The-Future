
-- profiles: premium fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_premium boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS premium_until timestamptz;

-- plans table
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  price_inr numeric(10,2) NOT NULL DEFAULT 0,
  billing_cycle text NOT NULL DEFAULT 'month',
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.plans TO anon, authenticated;
GRANT ALL ON public.plans TO service_role;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active plans" ON public.plans
  FOR SELECT USING (is_active = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage plans" ON public.plans
  FOR ALL USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER plans_updated_at BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- purchase requests
CREATE TABLE IF NOT EXISTS public.plan_purchase_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  plan_id uuid REFERENCES public.plans(id) ON DELETE SET NULL,
  plan_name text NOT NULL,
  amount numeric(10,2) NOT NULL,
  full_name text NOT NULL,
  whatsapp text NOT NULL,
  email text,
  note text,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.plan_purchase_requests TO authenticated;
GRANT ALL ON public.plan_purchase_requests TO service_role;
ALTER TABLE public.plan_purchase_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users insert own requests" ON public.plan_purchase_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users view own requests" ON public.plan_purchase_requests
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update requests" ON public.plan_purchase_requests
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER plan_purchase_requests_updated_at BEFORE UPDATE ON public.plan_purchase_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- seed plans
INSERT INTO public.plans (slug, name, description, price_inr, billing_cycle, features, is_featured, sort_order)
VALUES
  ('starter', 'Starter', 'Get started with the basics — free forever.', 0, 'forever',
   '["50+ free challenges","Coding playground","Public leaderboard","Community access"]'::jsonb, false, 1),
  ('pro', 'Pro', 'Unlock unlimited AI questions, AI tutor & all premium features.', 129, 'month',
   '["Unlimited AI question generator","AI tutor with kid-friendly explanations","Weekly cash prize eligibility","All challenges unlocked","Priority support"]'::jsonb, true, 2),
  ('cohort', 'GenAI Cohort 2026', 'Live cohort + mentorship + 2-year access.', 24999, 'year',
   '["Everything in Pro","Live GenAI cohort (June 2026)","1:1 mentorship","Real projects & job referrals","2-year platform access"]'::jsonb, false, 3)
ON CONFLICT (slug) DO NOTHING;
