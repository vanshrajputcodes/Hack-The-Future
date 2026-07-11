import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Crown, Sparkles, Check, Loader2, Zap, Wand2, Brain, Timer } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import PurchasePlanDialog, { PlanOption } from "@/components/PurchasePlanDialog";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  featureName?: string;
}

const PERKS = [
  { icon: Wand2, text: "Unlimited AI-generated questions" },
  { icon: Brain, text: "AI Tutor with kid-friendly error explanations" },
  { icon: Timer, text: "Focus Study mode with webcam tracking" },
  { icon: Zap, text: "Priority code review & hints" },
];

export default function ProUnlockModal({ open, onOpenChange, featureName = "AI Question Generator" }: Props) {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption | null>(null);
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    supabase
      .from("plans")
      .select("id,name,price_inr,billing_cycle")
      .gt("price_inr", 0)
      .eq("is_active", true)
      .order("price_inr", { ascending: true })
      .then(({ data }) => {
        setPlans((data as any) || []);
        setLoading(false);
      });
  }, [open]);

  // Re-check premium status when returning from purchase dialog
  useEffect(() => {
    if (!purchaseOpen && open && user) {
      refreshProfile().then(() => {
        if (profile?.is_premium) {
          toast.success("✨ Pro unlocked!");
          onOpenChange(false);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [purchaseOpen]);

  const handlePick = (p: PlanOption) => {
    if (!user) {
      onOpenChange(false);
      navigate("/auth");
      return;
    }
    setSelectedPlan(p);
    setPurchaseOpen(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg overflow-hidden p-0 border-border/60">
          <div className="relative bg-gradient-to-br from-primary/15 via-accent/10 to-transparent p-6 pb-4">
            <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center mb-3 shadow-glow">
                <Crown className="w-7 h-7 text-primary-foreground" />
              </div>
              <DialogHeader className="text-left space-y-1">
                <DialogTitle className="text-2xl font-display">
                  Unlock Pro to use {featureName}
                </DialogTitle>
                <DialogDescription className="text-sm">
                  Get unlimited AI practice, tutor explanations, and the new Focus Study mode.
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>

          <div className="px-6 pb-2">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PERKS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-primary/10 text-primary grid place-items-center shrink-0">
                    <Icon className="w-3 h-3" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="px-6 py-5 space-y-2 max-h-[42vh] overflow-auto">
            {loading && (
              <div className="flex items-center justify-center py-6 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading plans…
              </div>
            )}
            {!loading && plans.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No plans available right now.</p>
            )}
            {plans.map((p, i) => {
              const highlighted = i === 0;
              return (
                <button
                  key={p.id}
                  onClick={() => handlePick(p)}
                  className={`w-full text-left rounded-xl border p-4 flex items-center justify-between gap-3 transition-all hover:border-primary/60 hover:bg-primary/5 ${
                    highlighted ? "border-primary/50 bg-primary/5" : "border-border/50 bg-secondary/20"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground truncate">{p.name}</span>
                      {highlighted && (
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary font-semibold">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-display font-bold text-foreground">₹{p.price_inr}</span>
                      <span className="text-xs text-muted-foreground">/ {p.billing_cycle}</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold px-3 py-2">
                      <Sparkles className="w-3.5 h-3.5" /> Choose
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="px-6 pb-5 pt-1 border-t border-border/40 flex items-center justify-between gap-3">
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Check className="w-3 h-3 text-primary" /> Cancel anytime · WhatsApp support
            </p>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Maybe later
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <PurchasePlanDialog
        plan={selectedPlan}
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
      />
    </>
  );
}