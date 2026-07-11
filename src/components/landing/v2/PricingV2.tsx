import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import PurchasePlanDialog, { PlanOption } from "@/components/PurchasePlanDialog";

interface DBPlan {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_inr: number;
  billing_cycle: string;
  features: string[];
  is_featured: boolean;
  sort_order: number;
}

const PricingV2 = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plans, setPlans] = useState<DBPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PlanOption | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase.from("plans").select("*").eq("is_active", true).order("sort_order")
      .then(({ data }) => {
        setPlans(((data ?? []) as any[]).map(p => ({ ...p, features: Array.isArray(p.features) ? p.features : [] })));
        setLoading(false);
      });
  }, []);

  const handleCta = (p: DBPlan) => {
    if (p.price_inr === 0) {
      navigate(user ? "/dashboard" : "/auth");
      return;
    }
    if (!user) {
      navigate("/auth");
      return;
    }
    setSelected({ id: p.id, name: p.name, price_inr: p.price_inr, billing_cycle: p.billing_cycle });
    setOpen(true);
  };

  return (
  <section id="pricing" className="py-24 sm:py-32 relative">
    <div className="container mx-auto px-4">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-xs uppercase tracking-[0.25em] text-primary font-mono mb-3">Pricing</p>
        <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
          Start free. <span className="text-gradient">Upgrade when you're winning.</span>
        </h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : (
      <div className="grid md:grid-cols-3 gap-4 max-w-6xl mx-auto">
        {plans.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className={`relative rounded-3xl p-7 ${p.is_featured ? "glass-strong neon-border shadow-glow" : "glass-card"}`}
          >
            {p.is_featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-accent text-white text-[11px] font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Most popular
              </span>
            )}
            <div className="font-display font-bold text-xl">{p.name}</div>
            <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
            <div className="mt-6 flex items-baseline gap-1.5">
              <span className="font-display font-extrabold text-4xl">
                {p.price_inr === 0 ? "Free" : `₹${p.price_inr.toLocaleString()}`}
              </span>
              <span className="text-muted-foreground text-sm">
                {p.price_inr === 0 ? "" : `/${p.billing_cycle}`}
              </span>
            </div>
            <Button
              onClick={() => handleCta(p)}
              className={`w-full mt-6 ${p.is_featured ? "gradient-primary text-white" : "bg-white/5 hover:bg-white/10 border border-white/10"}`}
            >
              {p.price_inr === 0 ? "Get Started" : "Get " + p.name}
            </Button>
            <ul className="mt-7 space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <Check className="w-4 h-4 text-cyan flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/90">{f}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
      )}
      <PurchasePlanDialog plan={selected} open={open} onOpenChange={setOpen} />
    </div>
  </section>
  );
};

export default PricingV2;