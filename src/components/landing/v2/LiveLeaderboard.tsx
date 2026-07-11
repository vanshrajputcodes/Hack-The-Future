import { motion } from "framer-motion";
import { Trophy, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const rows = [
  { rank: 1, name: "arnav.codes", xp: 48230, streak: 92, badge: "Legend" },
  { rank: 2, name: "priyam_dev", xp: 46110, streak: 71, badge: "Grandmaster" },
  { rank: 3, name: "isha.builds", xp: 44890, streak: 58, badge: "Grandmaster" },
  { rank: 4, name: "rohan_ml", xp: 41260, streak: 40, badge: "Master" },
  { rank: 5, name: "neha.exe", xp: 38940, streak: 33, badge: "Master" },
  { rank: 6, name: "ayushman.dev", xp: 36210, streak: 27, badge: "Diamond" },
];

const medal = (r: number) =>
  r === 1 ? "from-warning to-danger" : r === 2 ? "from-muted to-foreground/40" : r === 3 ? "from-warning/60 to-accent" : "from-primary/50 to-accent/50";

const LiveLeaderboard = () => (
  <section className="py-24 sm:py-32">
    <div className="container mx-auto px-4">
      <div className="grid lg:grid-cols-5 gap-10 items-center">
        <div className="lg:col-span-2">
          <p className="text-xs uppercase tracking-[0.25em] text-warning font-mono mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4" /> Live Leaderboard
          </p>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter mb-5">
            Climb the global ranks. <span className="text-gradient">Win real money.</span>
          </h2>
          <p className="text-muted-foreground mb-7">
            Every solved problem, every win in the arena, every shipped project
            adds to your XP. Top performers cash out every week via UPI.
          </p>
          <div className="flex gap-3">
            <Link to="/leaderboard">
              <Button className="gradient-primary text-white">Open Leaderboard</Button>
            </Link>
            <Link to="/practice">
              <Button variant="outline" className="border-white/15">Start Earning XP</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="glass-strong rounded-3xl p-3 sm:p-4 shadow-card">
            <div className="flex items-center justify-between px-3 py-2 text-xs font-mono text-muted-foreground uppercase tracking-wider">
              <span>Rank · Developer</span>
              <span>XP · Streak</span>
            </div>
            <div className="space-y-1.5">
              {rows.map((r, i) => (
                <motion.div
                  key={r.name}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition"
                >
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${medal(r.rank)} grid place-items-center font-display font-extrabold text-sm shadow-soft`}>
                    {r.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm truncate">{r.name}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{r.badge}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-sm text-gradient">{r.xp.toLocaleString()}</div>
                    <div className="text-[11px] text-muted-foreground font-mono flex items-center gap-1 justify-end">
                      <Flame className="w-3 h-3 text-warning" />
                      {r.streak}d
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default LiveLeaderboard;