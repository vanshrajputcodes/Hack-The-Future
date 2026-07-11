import { motion } from "framer-motion";
import { Check, Users, Clock, Award, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PricingProps {
  onEnrollClick: () => void;
}

const features = [
  "Complete AI/ML curriculum",
  "10+ hands-on projects",
  "1:1 mentorship sessions",
  "Placement assistance",
  "Industry certificate",
  "Lifetime access to materials",
  "Private community access",
  "Resume & interview prep",
];

const Pricing = ({ onEnrollClick }: PricingProps) => {
  return (
    <section id="pricing" className="py-20 sm:py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Simple, <span className="text-gradient">Transparent Pricing</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            One course, everything included. No hidden fees.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-lg mx-auto"
        >
          <div className="relative glass-card rounded-2xl overflow-hidden border border-primary/30">
            {/* Badge */}
            <motion.div
              initial={{ x: 100 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true }}
              className="absolute top-0 right-0 gradient-primary text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-bl-xl flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              50% OFF
            </motion.div>
            
            <div className="p-8">
              <div className="text-center mb-8">
                <h3 className="text-xl font-semibold mb-2">AI/ML Complete Course</h3>
                <div className="flex items-center justify-center gap-3 mb-2">
                  <span className="text-2xl text-muted-foreground line-through">₹39,900</span>
                  <span className="text-5xl font-bold animate-shimmer">₹19,900</span>
                </div>
                <p className="text-sm text-muted-foreground">Early-bird price — Limited time offer</p>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex flex-wrap items-center justify-center gap-4 md:gap-6 mb-8 py-4 border-y border-border"
              >
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-primary" />
                  <span>25 Students/Batch</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>3 Months</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="h-4 w-4 text-primary" />
                  <span>Certificate</span>
                </div>
              </motion.div>

              <ul className="space-y-3 mb-8">
                {features.map((feature, i) => (
                  <motion.li
                    key={feature}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="flex items-center gap-3 text-sm"
                  >
                    <Check className="h-5 w-5 text-accent flex-shrink-0" />
                    {feature}
                  </motion.li>
                ))}
              </ul>

              <Button 
                size="lg" 
                className="w-full gradient-primary hover:opacity-90 transition-opacity text-lg py-6 shadow-glow animate-pulse-glow"
                onClick={onEnrollClick}
              >
                Enroll Now — ₹19,900
              </Button>
              
              <p className="text-center text-xs text-muted-foreground mt-4">
                Secure payment • EMI options available
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Pricing;
