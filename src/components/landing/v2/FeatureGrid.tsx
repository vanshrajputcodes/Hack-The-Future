import { motion } from "framer-motion";
import {
  Brain, Trophy, Swords, Users, Code2, Sparkles, Rocket, ShieldCheck,
} from "lucide-react";

const features = [
  { icon: Code2, title: "Pro Coding Playground", desc: "Monaco editor, multi-language compiler, AI debug, one-click run.", accent: "from-primary to-accent" },
  { icon: Swords, title: "Live Arena", desc: "1v1 and team battles with real-time spectator mode and replays.", accent: "from-accent to-cyan" },
  { icon: Trophy, title: "Weekly Rewards", desc: "Climb the leaderboard and win real cash + premium rewards each week.", accent: "from-cyan to-primary" },
  { icon: Brain, title: "AI Mentor 24/7", desc: "Personalised hints, code review, career coach — built into every lesson.", accent: "from-primary to-cyan" },
  { icon: Rocket, title: "Real Projects", desc: "Ship 20+ portfolio-grade builds reviewed by senior engineers.", accent: "from-accent to-primary" },
  { icon: Users, title: "Developer Community", desc: "Discord-style channels, voice rooms, study sessions, mentorship.", accent: "from-cyan to-accent" },
  { icon: Sparkles, title: "Gamified XP", desc: "Earn XP, coins, achievements & badges. Level up like a game.", accent: "from-primary to-accent" },
  { icon: ShieldCheck, title: "Verified Certificates", desc: "Industry-recognised certificates auto-shared to LinkedIn.", accent: "from-accent to-cyan" },
];

const FeatureGrid = () => {
  return (
    <section id="features" className="py-24 sm:py-32 relative">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-[0.25em] text-cyan font-mono mb-3">Everything you need</p>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tighter">
            One platform.<br />
            <span className="text-gradient">Every superpower a developer needs.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
              whileHover={{ y: -4 }}
              className="group relative glass-card rounded-2xl p-6 overflow-hidden"
            >
              <div className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 transition bg-gradient-to-br ${f.accent} blur-xl -z-10`} />
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.accent} grid place-items-center mb-4 shadow-soft`}>
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureGrid;