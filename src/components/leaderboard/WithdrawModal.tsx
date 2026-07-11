import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, X, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WithdrawModal({ isOpen, onClose }: WithdrawModalProps) {
  const { profile, refreshProfile } = useAuth();
  const [amount, setAmount] = useState("");
  const [upiId, setUpiId] = useState(profile?.upi_id || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile) return;
    
    const withdrawAmount = parseFloat(amount);
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    
    if (withdrawAmount > profile.balance) {
      toast.error("Insufficient balance");
      return;
    }
    
    if (!upiId.trim()) {
      toast.error("Please enter your UPI ID");
      return;
    }

    setLoading(true);
    
    try {
      // Update UPI ID in profile
      await supabase
        .from("profiles")
        .update({ upi_id: upiId })
        .eq("user_id", profile.user_id);
      
      // Create withdrawal request
      const { error } = await supabase
        .from("withdrawal_requests")
        .insert({
          user_id: profile.user_id,
          amount: withdrawAmount,
          upi_id: upiId,
          status: "pending",
        });

      if (error) throw error;

      setSuccess(true);
      toast.success("Withdrawal request submitted successfully!");
      
      setTimeout(() => {
        setSuccess(false);
        setAmount("");
        onClose();
        refreshProfile();
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || "Failed to submit withdrawal request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-border/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-green-500" />
            Withdraw Funds
          </DialogTitle>
          <DialogDescription>
            Request a withdrawal to your UPI ID. Processing takes 24-48 hours.
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-8 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Request Submitted!</h3>
              <p className="text-sm text-muted-foreground">
                Your withdrawal request has been submitted and will be processed within 24-48 hours.
              </p>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleWithdraw}
              className="space-y-4"
            >
              {/* Balance Display */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
                <p className="text-2xl font-bold text-green-500">₹{profile?.balance.toFixed(2) || "0.00"}</p>
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <Label htmlFor="amount">Withdrawal Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  max={profile?.balance || 0}
                  required
                />
              </div>

              {/* UPI ID Input */}
              <div className="space-y-2">
                <Label htmlFor="upi">UPI ID</Label>
                <Input
                  id="upi"
                  type="text"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Example: 9876543210@paytm, yourname@okhdfcbank
                </p>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <AlertCircle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  Please verify your UPI ID is correct. Funds sent to incorrect IDs cannot be recovered.
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                disabled={loading || !amount || parseFloat(amount) <= 0}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Wallet className="w-4 h-4 mr-2" />
                    Request Withdrawal
                  </>
                )}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
