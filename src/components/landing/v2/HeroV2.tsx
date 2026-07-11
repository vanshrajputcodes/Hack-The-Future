import { Link } from "react-router-dom";
import { ArrowRight, Play, Sparkles, Trophy, Zap, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const FloatingChip = ({
  icon: Icon,
  label,
  sub,
  className,
  delay = 0,
}: {
  icon: any;
  label: string;
  sub: string;
  className?: string;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay, duration: 0.6, ease: "easeOut" }}
    className={`absolute glass-strong rounded-2xl px-4 py-3 shadow-card flex items-center gap-3 ${className}`}
  >
    <div className="w-9 h-9 rounded-xl gradient-primary grid place-items-center">
      <Icon className="w-4 h-4 text-white" />
    </div>
    <div className="leading-tight">
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-[11px] text-muted-foreground font-mono">{sub}</div>
    </div>
  </motion.div>
);

const HeroV2 = () => {
  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
      <div className="absolute inset-0 -z-10 aurora-bg" />
      <div className="absolute inset-0 -z-10 grid-bg opacity-60" />

      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs sm:text-sm font-medium mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
            </span>
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-muted-foreground">June 2026 cohort · GenAI track live · </span>
            <span className="text-foreground font-semibold">Season 1 prizes ₹2L+</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tighter"
          >
            Learn. Build.
            <br />
            <span className="animate-shimmer">Compete. Win.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-7 text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Become job-ready while playing coding games, shipping real projects,
            and battling developers worldwide. Earn XP, climb the leaderboard,
            win cash every week.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link to="/dashboard">
              <Button
                size="lg"
                className="gradient-primary text-white text-base px-7 h-12 shadow-glow hover:scale-[1.02] transition-transform"
              >
                Start Coding Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/practice">
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-7 text-base border-white/15 hover:bg-white/5 hover:border-white/30"
              >
                <Play className="mr-2 h-4 w-4" />
                Explore Challenges
              </Button>
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-10 text-xs sm:text-sm text-muted-foreground font-mono"
          >
            🚀 New startup · Founding batch open · Be one of our first developers
          </motion.p>
        </div>

        {/* 3D-ish stage with floating cards */}
        <div className="relative mt-20 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, rotateX: 8 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="relative rounded-3xl glass-strong neon-border shadow-glow overflow-hidden"
            style={{ perspective: 1200, transformStyle: "preserve-3d" }}
          >
            <div className="aspect-[16/9] relative bg-[#06091a]">
              {/* mock editor */}
              <div className="absolute inset-0 p-5 sm:p-7 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-danger/80" />
                  <span className="w-3 h-3 rounded-full bg-warning/80" />
                  <span className="w-3 h-3 rounded-full bg-success/80" />
                  <span className="ml-3 text-xs font-mono text-muted-foreground">
                    arena/two-sum.ts · 1v1 ranked
                  </span>
                  <span className="ml-auto text-[10px] font-mono text-cyan">+128 XP</span>
                </div>
                <pre className="font-mono text-[11px] sm:text-[13px] leading-relaxed text-foreground/90 overflow-hidden">
{`function twoSum(nums: number[], target: number) {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need)!, i];
    map.set(nums[i], i);
  }
}

// ✓ All test cases passed in 38ms — top 3% globally`}
                </pre>
              </div>
            </div>
          </motion.div>

          <FloatingChip
            icon={Trophy}
            label="+1,240 XP"
            sub="Rank #38 · India"
            className="-top-6 -left-2 sm:-left-8"
            delay={0.7}
          />
          <FloatingChip
            icon={Zap}
            label="7-day streak"
            sub="Keep it alive"
            className="-bottom-6 left-1/2 -translate-x-1/2"
            delay={0.85}
          />
          <FloatingChip
            icon={Code2}
            label="Daily Challenge"
            sub="Solve · earn 200 coins"
            className="-top-6 -right-2 sm:-right-8"
            delay={1}
          />
        </div>
      </div>
    </section>
  );
};

export default HeroV2;