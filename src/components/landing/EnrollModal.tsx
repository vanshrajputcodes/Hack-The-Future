import { motion, AnimatePresence } from "framer-motion";
import { Bell, Mail, User, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface EnrollModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EnrollModal = ({ open, onOpenChange }: EnrollModalProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email) {
      toast({
        title: "Please fill all fields",
        description: "We need your name and email to notify you.",
        variant: "destructive",
      });
      return;
    }

    setSubmitted(true);
    toast({
      title: "You're on the waitlist! 🎉",
      description: "We'll notify you when the next batch opens.",
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setSubmitted(false);
      setName("");
      setEmail("");
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="glass-card border-primary/30 max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-primary" />
            {submitted ? "You're In!" : "Join the Waitlist"}
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/30">
                <div className="flex items-center gap-2 text-primary font-semibold mb-1">
                  <Bell className="w-4 h-4" />
                  June 2026 Batch: 12/25 Filled
                </div>
                <p className="text-sm text-muted-foreground">
                  Only 13 seats remaining! Take the admission test to secure your spot.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 bg-secondary/30 border-border/50 focus:border-primary"
                  />
                </div>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-secondary/30 border-border/50 focus:border-primary"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full gradient-primary hover:opacity-90 transition-all"
                >
                  Notify Me
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </form>

              <div className="mt-4 text-center">
                <Button
                  variant="link"
                  className="text-primary"
                  onClick={() => window.open("https://trivia.hackthefuture.in/", "_blank")}
                >
                  Or take the admission test now →
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-6"
              >
                <Sparkles className="w-10 h-10 text-accent" />
              </motion.div>
              <h3 className="text-xl font-bold mb-2">Awesome, {name}! 🎉</h3>
              <p className="text-muted-foreground mb-6">
                We'll notify you at {email} when the next batch opens. In the meantime, take the admission test!
              </p>
              <Button
                size="lg"
                className="gradient-primary"
                onClick={() => window.open("https://trivia.hackthefuture.in/", "_blank")}
              >
                Take Admission Test
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};

export default EnrollModal;
