import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface MobileEnrollBarProps {
  onEnrollClick: () => void;
}

const MobileEnrollBar = ({ onEnrollClick }: MobileEnrollBarProps) => {
  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ delay: 1, type: "spring" }}
      className="fixed bottom-0 left-0 right-0 z-50 p-4 glass-card border-t border-primary/20 sm:hidden"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm">
          <span className="text-muted-foreground line-through mr-2">₹39,900</span>
          <span className="font-bold text-primary">₹19,900</span>
        </div>
        <Button 
          size="lg" 
          className="flex-1 gradient-primary hover:opacity-90 transition-opacity shadow-glow"
          onClick={onEnrollClick}
        >
          Enroll Now
        </Button>
      </div>
    </motion.div>
  );
};

export default MobileEnrollBar;
