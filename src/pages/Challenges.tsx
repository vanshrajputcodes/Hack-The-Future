import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, Trophy, Crown, Zap, Coins, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import HeaderV2 from "@/components/landing/v2/HeaderV2";
import FooterV2 from "@/components/landing/v2/FooterV2";
import { useChallenges, Challenge } from "@/hooks/useGameData";
import { useAuth } from "@/contexts/AuthContext";

const cadenceMeta = {
  daily: { icon: Calendar, color: "from-primary to-accent", label: "Daily" },
  weekly: { icon: Trophy, color: "from-accent to-cyan", label: "Weekly" },
  monthly: { icon: Crown, color: "from-warning to-danger", label: "Monthly" },
} as const;

function ChallengeCard({ c, done, onClaim }: { c: Challenge; done: boolean; onClaim: () => void }) {
  const meta = cadenceMeta[c.cadence];
  const Icon = meta.icon;
  const [busy, setBusy] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass-card rounded-2xl p-5 relative overflow-hidden flex flex-col"
    >
      <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${meta.color} opacity-15 blur-2xl`} />
      <div className="flex items-start justify-between gap-3 mb-3 relative">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.color} grid place-items-center shadow-soft`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <Badge variant="outline" className="border-white/15 capitalize text-[10px] font-mono">
          {c.difficulty}
        </Badge>
      </div>
      <h3 className="font-display font-bold text-lg leading-tight mb-1">{c.title}</h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{c.description}</p>
      <div className="flex items-center gap-3 text-xs font-mono mb-4">
        <span className="flex items-center gap-1 text-cyan"><Zap className="w-3.5 h-3.5" /> +{c.xp_reward} XP</span>
        <span className="flex items-center gap-1 text-warning"><Coins className="w-3.5 h-3.5" /> +{c.coin_reward}</span>
      </div>
      <div className="mt-auto">
        {done ? (
          <Button disabled className="w-full bg-success/20 text-success border border-success/30 gap-2">
            <CheckCircle2 className="w-4 h-4" /> Completed
          </Button>
        ) : (
          <Button
            onClick={async () => { setBusy(true); await onClaim(); setBusy(false); }}
            disabled={busy}
            className="w-full gradient-primary text-white gap-2"
          >
            <Sparkles className="w-4 h-4" /> {busy ? "Claiming..." : "Solve & Claim"}
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export default function Challenges() {
  const { user } = useAuth();
  const { challenges, completed, loading, complete } = useChallenges();
  const [tab, setTab] = useState<"daily" | "weekly" | "monthly">("daily");

  const grouped = useMemo(() => ({
    daily: challenges.filter((c) => c.cadence === "daily"),
    weekly: challenges.filter((c) => c.cadence === "weekly"),
    monthly: challenges.filter((c) => c.cadence === "monthly"),
  }), [challenges]);

  const totalDone = completed.size;
  const totalXP = challenges.filter(c => completed.has(c.id)).reduce((s,c)=>s+c.xp_reward,0);
  const totalCoins = challenges.filter(c => completed.has(c.id)).reduce((s,c)=>s+c.coin_reward,0);

  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-x-clip">
      <HeaderV2 />
      <div className="absolute inset-x-0 top-0 h-[480px] aurora-bg opacity-50 -z-10" />
      <div className="container mx-auto px-4 pt-28 sm:pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-cyan font-mono mb-2">Coding Challenges</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tighter">
            Earn XP. Stack <span className="text-gradient">coins</span>. Unlock rewards.
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl">
            Fresh daily, weekly, and monthly missions. Complete them to climb the leaderboard, level up, and unlock achievements.
          </p>
        </motion.div>

        {!user && (
          <div className="glass-card rounded-2xl p-5 mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-warning" />
              <p className="text-sm">Sign in to track progress and claim rewards in real time.</p>
            </div>
            <Link to="/auth"><Button className="gradient-primary text-white">Sign in</Button></Link>
          </div>
        )}

        {user && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { label: "Completed", value: totalDone, icon: CheckCircle2, color: "from-success to-cyan" },
              { label: "XP earned", value: totalXP.toLocaleString(), icon: Zap, color: "from-primary to-accent" },
              { label: "Coins earned", value: totalCoins.toLocaleString(), icon: Coins, color: "from-warning to-danger" },
            ].map((s) => (
              <div key={s.label} className="glass-card rounded-2xl p-4 sm:p-5">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.color} grid place-items-center mb-2`}>
                  <s.icon className="w-4 h-4 text-white" />
                </div>
                <div className="text-[11px] uppercase text-muted-foreground tracking-wider">{s.label}</div>
                <div className="font-display font-extrabold text-xl sm:text-2xl">{s.value}</div>
              </div>
            ))}
          </div>
        )}

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="daily" className="data-[state=active]:bg-primary/20">Daily</TabsTrigger>
            <TabsTrigger value="weekly" className="data-[state=active]:bg-primary/20">Weekly</TabsTrigger>
            <TabsTrigger value="monthly" className="data-[state=active]:bg-primary/20">Monthly</TabsTrigger>
          </TabsList>
          {(["daily","weekly","monthly"] as const).map((k) => (
            <TabsContent key={k} value={k} className="mt-6">
              {loading ? (
                <div className="text-center py-12 text-muted-foreground font-mono text-sm">Loading missions…</div>
              ) : grouped[k].length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center">
                  <p className="text-muted-foreground">No {k} challenges available right now. Check back soon!</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {grouped[k].map((c) => (
                    <ChallengeCard
                      key={c.id}
                      c={c}
                      done={completed.has(c.id)}
                      onClaim={() => complete(c.id)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <FooterV2 />
    </main>
  );
}