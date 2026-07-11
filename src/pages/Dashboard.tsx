import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Flame, Trophy, Coins, Zap, Target, Calendar, ArrowRight,
  BookOpen, Swords, Sparkles, TrendingUp, Bell, Award,
  Crown, Star, CheckCircle2, Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import HeaderV2 from "@/components/landing/v2/HeaderV2";
import FooterV2 from "@/components/landing/v2/FooterV2";
import { useAuth } from "@/contexts/AuthContext";
import { useAchievements, useChallenges, useLiveProfile, useNotifications } from "@/hooks/useGameData";

const iconMap: Record<string, any> = { Award, Flame, Star, Sparkles, Calendar, Trophy, Crown, Swords };

const week = ["M", "T", "W", "T", "F", "S", "S"];

const courses = [
  { name: "DSA Mastery", pct: 64, lesson: "Lesson 38 / 60 · Sliding window", color: "from-primary to-accent" },
  { name: "GenAI Development", pct: 28, lesson: "Lesson 12 / 42 · RAG pipelines", color: "from-accent to-cyan" },
  { name: "System Design Pro", pct: 12, lesson: "Lesson 5 / 40 · CAP theorem", color: "from-cyan to-primary" },
];

const contests = [
  { title: "Weekly Cup #42", when: "Sat · 8:00 PM", prize: "₹25,000", tag: "Open" },
  { title: "GenAI Build Wars", when: "Jul 12 · 48h", prize: "₹1,50,000", tag: "Hot" },
  { title: "Speed Coding Sprint", when: "Sun · 9:00 PM", prize: "₹10,000", tag: "Open" },
];

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const profile = useLiveProfile();
  const { notifications, unread, markAllRead } = useNotifications();
  const { challenges, completed, complete } = useChallenges();
  const { all: allAchievements, unlocked, checkUnlocks } = useAchievements();

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (profile) checkUnlocks(profile, completed.size);
  }, [profile, completed.size, checkUnlocks]);

  const xp = profile?.xp ?? 0;
  const coins = profile?.coins ?? 0;
  const level = profile?.level ?? 1;
  const streak = profile?.streak ?? 0;
  const xpForNext = level * 1000;
  const xpInLevel = xp - (level - 1) * 1000;
  const levelPct = Math.min(100, Math.round((xpInLevel / 1000) * 100));

  const stats = [
    { icon: Zap, label: "XP", value: xp.toLocaleString(), trend: `Level ${level} · ${levelPct}%`, color: "from-primary to-accent" },
    { icon: Coins, label: "Coins", value: coins.toLocaleString(), trend: "Wallet balance", color: "from-warning to-danger" },
    { icon: Flame, label: "Streak", value: `${streak} days`, trend: streak > 0 ? "Keep it alive!" : "Start today", color: "from-danger to-accent" },
    { icon: Trophy, label: "Completed", value: `${completed.size}`, trend: "Challenges cleared", color: "from-cyan to-primary" },
  ];

  const todaysMissions = useMemo(() => {
    return challenges
      .filter((c) => !completed.has(c.id))
      .slice(0, 3);
  }, [challenges, completed]);

  // Build week heatmap from last 7 days based on completions activity (approx via streak presence)
  const heat = useMemo(() => {
    const arr = Array(7).fill(0);
    const today = new Date().getDay(); // 0 Sun..6 Sat
    const monIdx = (today + 6) % 7;
    for (let i = 0; i <= monIdx && i < Math.min(streak, 7); i++) arr[monIdx - i] = 1;
    return arr;
  }, [streak]);

  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-x-clip">
      <HeaderV2 />
      <div className="absolute inset-x-0 top-0 h-[480px] aurora-bg opacity-60 -z-10" />

      <div className="container mx-auto px-4 pt-28 sm:pt-32 pb-20">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-cyan font-mono mb-2">
              Welcome back, {profile?.display_name || user?.email?.split("@")[0] || "Coder"}
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tighter">
              Let's ship something <span className="text-gradient">legendary</span> today.
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="border-white/15 gap-2" onClick={markAllRead}>
              <Bell className="w-4 h-4" /> {unread > 0 ? `${unread} new` : "Inbox"}
            </Button>
            <Link to="/challenges">
              <Button size="sm" className="gradient-primary text-white gap-2">
                <Sparkles className="w-4 h-4" /> Daily Challenges
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stat strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-2xl p-5 relative overflow-hidden"
            >
              <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${s.color} opacity-20 blur-2xl`} />
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} grid place-items-center mb-3 shadow-soft`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl mt-0.5">{s.value}</div>
              <div className="text-[11px] text-cyan font-mono mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {s.trend}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Wallet & Level bar */}
        <div className="glass-card rounded-2xl p-5 mb-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-12 h-12 rounded-2xl gradient-primary grid place-items-center shadow-soft">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-display font-bold">Level {level}</div>
                <div className="text-[11px] font-mono text-muted-foreground">{xpInLevel} / 1000 XP to L{level + 1}</div>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden mt-1.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${levelPct}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-primary via-accent to-cyan"
                />
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/challenges"><Button size="sm" className="gradient-primary text-white">Earn more XP</Button></Link>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Courses */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-bold text-lg">Continue learning</h2>
                </div>
                <Link to="/courses" className="text-xs text-cyan hover:underline font-mono flex items-center gap-1">
                  Browse all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-3">
                {courses.map((c) => (
                  <div key={c.name} className="rounded-xl p-4 bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <div className="font-display font-semibold">{c.name}</div>
                        <div className="text-xs text-muted-foreground font-mono truncate">{c.lesson}</div>
                      </div>
                      <Button size="sm" variant="outline" className="border-white/15 shrink-0">Resume</Button>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${c.color}`} style={{ width: `${c.pct}%` }} />
                    </div>
                    <div className="text-[11px] font-mono text-muted-foreground mt-1.5">{c.pct}% complete</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tasks */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-accent" />
                  <h2 className="font-display font-bold text-lg">Today's missions</h2>
                </div>
                <Link to="/challenges" className="text-xs text-cyan hover:underline font-mono">View all</Link>
              </div>
              <div className="space-y-2">
                {todaysMissions.length === 0 && (
                  <div className="text-sm text-muted-foreground font-mono px-2 py-6 text-center">
                    All caught up! New missions drop every day. 🎉
                  </div>
                )}
                {todaysMissions.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => complete(t.id)}
                    className="w-full flex items-center gap-3 rounded-xl px-4 py-3 bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] transition group text-left"
                  >
                    <div className="w-9 h-9 rounded-lg gradient-primary grid place-items-center shrink-0">
                      <Swords className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{t.title}</div>
                      <div className="text-[11px] text-muted-foreground font-mono capitalize">
                        {t.cadence} · {t.difficulty}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-display font-bold text-gradient">+{t.xp_reward}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">XP · {t.coin_reward}🪙</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-warning" />
                  <h2 className="font-display font-bold text-lg">Achievements</h2>
                </div>
                <span className="text-xs text-muted-foreground font-mono">{unlocked.size} / {allAchievements.length} unlocked</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {allAchievements.map((a) => {
                  const Icon = iconMap[a.icon] || Award;
                  const has = unlocked.has(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`rounded-xl p-3 border text-center transition ${has ? "bg-gradient-to-br from-primary/20 to-accent/20 border-primary/30 shadow-glow" : "bg-white/[0.02] border-white/5 opacity-60"}`}
                    >
                      <div className={`w-10 h-10 mx-auto rounded-xl grid place-items-center mb-2 ${has ? "gradient-primary" : "bg-white/5"}`}>
                        {has ? <Icon className="w-5 h-5 text-white" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
                      </div>
                      <div className="text-[11px] font-display font-bold leading-tight">{a.title}</div>
                      <div className="text-[10px] text-muted-foreground font-mono mt-0.5 line-clamp-2">{a.description}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Notifications */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold flex items-center gap-2">
                  <Bell className="w-4 h-4 text-cyan" /> Notifications
                </h3>
                {unread > 0 && (
                  <button onClick={markAllRead} className="text-[11px] text-cyan font-mono hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="text-xs text-muted-foreground font-mono py-4 text-center">No notifications yet</div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {notifications.slice(0, 6).map((n) => (
                    <div key={n.id} className={`rounded-xl p-3 border text-sm ${n.read ? "bg-white/[0.02] border-white/5" : "bg-primary/10 border-primary/20"}`}>
                      <div className="font-medium text-xs leading-snug">{n.title}</div>
                      {n.body && <div className="text-[11px] text-muted-foreground mt-0.5">{n.body}</div>}
                      <div className="text-[10px] text-muted-foreground font-mono mt-1">
                        {new Date(n.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Streak */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold flex items-center gap-2">
                  <Flame className="w-4 h-4 text-warning" /> Weekly streak
                </h3>
                <span className="text-xs font-mono text-cyan">{streak} day{streak === 1 ? "" : "s"}</span>
              </div>
              <div className="flex justify-between gap-1.5">
                {week.map((d, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                    <div
                      className="w-full h-12 rounded-lg border border-white/5"
                      style={{
                        background: heat[i]
                          ? `linear-gradient(180deg, hsl(243 75% 59% / ${heat[i]}), hsl(258 90% 66% / ${(heat[i] as number) * 0.7}))`
                          : "transparent",
                      }}
                    />
                    <div className="text-[10px] text-muted-foreground font-mono">{d}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contests */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-cyan" /> Upcoming
                </h3>
              </div>
              <div className="space-y-2.5">
                {contests.map((c) => (
                  <div key={c.title} className="rounded-xl p-3 bg-white/[0.02] border border-white/5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm leading-snug">{c.title}</div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${c.tag === "Hot" ? "bg-danger/15 text-danger" : "bg-success/15 text-success"}`}>
                        {c.tag}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono mt-1">{c.when}</div>
                    <div className="text-sm font-display font-bold text-gradient mt-1.5">
                      {c.prize}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <FooterV2 />
    </main>
  );
};

export default Dashboard;