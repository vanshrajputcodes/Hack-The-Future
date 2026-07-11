import { motion } from "framer-motion";
import { Gamepad2, Bug, Database, Keyboard, Binary, Zap, Trophy, Hash } from "lucide-react";

const games = [
  { icon: Zap, name: "Code Runner", xp: 250, color: "from-primary to-accent" },
  { icon: Bug, name: "Bug Hunter", xp: 180, color: "from-danger to-warning" },
  { icon: Binary, name: "Binary Puzzle", xp: 200, color: "from-cyan to-primary" },
  { icon: Hash, name: "Regex Master", xp: 220, color: "from-accent to-cyan" },
  { icon: Database, name: "Database Escape", xp: 300, color: "from-success to-cyan" },
  { icon: Keyboard, name: "Typing Race", xp: 120, color: "from-warning to-danger" },
];

const CodingGames = () => (
  <section className="py-24 sm:py-32 relative">
    <div className="absolute inset-0 -z-10 aurora-bg opacity-40" />
    <div className="container mx-auto px-4">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.25em] text-accent font-mono mb-3 flex items-center gap-2">
            <Gamepad2 className="w-4 h-4" /> Coding Games
          </p>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
            Coding that feels like a <span className="text-gradient">video game.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            10+ mini-games to sharpen logic, syntax & speed. Every win earns XP,
            coins and bragging rights on the leaderboard.
          </p>
        </div>
        <div className="glass-card rounded-2xl px-5 py-4 flex items-center gap-3 self-start">
          <Trophy className="w-5 h-5 text-warning" />
          <div>
            <div className="text-sm font-semibold">Season 1 leaderboard live</div>
            <div className="text-xs text-muted-foreground font-mono">Resets every Monday</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {games.map((g, i) => (
          <motion.div
            key={g.name}
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -6 }}
            className="group relative glass-card rounded-2xl p-4 aspect-square flex flex-col justify-between overflow-hidden cursor-pointer"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${g.color} opacity-0 group-hover:opacity-20 transition`} />
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${g.color} grid place-items-center shadow-soft`}>
              <g.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-sm">{g.name}</div>
              <div className="text-[11px] text-cyan font-mono mt-0.5">+{g.xp} XP</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default CodingGames;