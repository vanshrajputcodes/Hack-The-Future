import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Sparkles, MessageCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface PlanOption {
  id: string;
  name: string;
  price_inr: number;
  billing_cycle: string;
}

interface Props {
  plan: PlanOption | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export default function PurchasePlanDialog({ plan, open, onOpenChange }: Props) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.display_name || "");
  const [whatsapp, setWhatsapp] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in first");
      onOpenChange(false);
      navigate("/auth");
      return;
    }
    if (!plan) return;
    if (!/^\+?\d[\d\s-]{7,15}$/.test(whatsapp.trim())) {
      toast.error("Please enter a valid WhatsApp number");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("plan_purchase_requests").insert({
      user_id: user.id,
      plan_id: plan.id,
      plan_name: plan.name,
      amount: plan.price_inr,
      full_name: fullName.trim(),
      whatsapp: whatsapp.trim(),
      email: user.email,
      note: note.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Request submitted! Our team will WhatsApp you shortly.");
    onOpenChange(false);
    setWhatsapp("");
    setNote("");
  };

  if (!plan) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Get {plan.name} — ₹{plan.price_inr}/{plan.billing_cycle}
          </DialogTitle>
          <DialogDescription>
            Enter your details. Our team will contact you on WhatsApp to complete payment and activate premium access.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pname">Full Name</Label>
            <Input id="pname" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pwa">WhatsApp Number</Label>
            <div className="relative">
              <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input id="pwa" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+91 98765 43210" className="pl-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pnote">Message (optional)</Label>
            <Textarea id="pnote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any specific requirement?" rows={2} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="gradient-primary text-white">
              {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Request Purchase
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}