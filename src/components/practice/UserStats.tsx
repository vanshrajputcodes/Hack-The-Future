import { useMemo } from "react";
import { motion } from "framer-motion";
import { Flame, Trophy, Target, Zap, Star, Calendar } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { UserStats as UserStatsType } from "@/hooks/useLocalStorage";
import { cn } from "@/lib/utils";

interface UserStatsProps {
  stats: UserStatsType;
  totalProblems: { easy: number; medium: number; hard: number };
}

export default function UserStats({ stats, totalProblems }: UserStatsProps) {
  const progressData = useMemo(() => {
    const easyPct = totalProblems.easy > 0 ? (stats.easy / totalProblems.easy) * 100 : 0;
    const mediumPct = totalProblems.medium > 0 ? (stats.medium / totalProblems.medium) * 100 : 0;
    const hardPct = totalProblems.hard > 0 ? (stats.hard / totalProblems.hard) * 100 : 0;
    const total = totalProblems.easy + totalProblems.medium + totalProblems.hard;
    const totalPct = total > 0 ? (stats.totalSolved / total) * 100 : 0;
    return { easyPct, mediumPct, hardPct, totalPct, total };
  }, [stats, totalProblems]);

  const recentActivity = useMemo(() => {
    return stats.dailyProgress.slice(-7);
  }, [stats.dailyProgress]);

  const statItems = [
    {
      icon: Trophy,
      label: "Solved",
      value: stats.totalSolved,
      total: progressData.total,
      gradient: "from-yellow-400 to-orange-500",
      bgGradient: "from-yellow-500/10 to-orange-500/5",
      border: "border-yellow-500/20",
      progress: progressData.totalPct,
    },
    {
      icon: Flame,
      label: "Streak",
      value: stats.streak,
      suffix: "days",
      gradient: "from-orange-400 to-red-500",
      bgGradient: "from-orange-500/10 to-red-500/5",
      border: "border-orange-500/20",
    },
    {
      icon: Target,
      label: "Easy",
      value: stats.easy,
      total: totalProblems.easy,
      gradient: "from-green-400 to-emerald-500",
      bgGradient: "from-green-500/10 to-emerald-500/5",
      border: "border-green-500/20",
      progress: progressData.easyPct,
    },
    {
      icon: Zap,
      label: "Medium",
      value: stats.medium,
      total: totalProblems.medium,
      gradient: "from-yellow-400 to-amber-500",
      bgGradient: "from-yellow-500/10 to-amber-500/5",
      border: "border-yellow-500/20",
      progress: progressData.mediumPct,
    },
    {
      icon: Star,
      label: "Hard",
      value: stats.hard,
      total: totalProblems.hard,
      gradient: "from-red-400 to-pink-500",
      bgGradient: "from-red-500/10 to-pink-500/5",
      border: "border-red-500/20",
      progress: progressData.hardPct,
    },
  ];

  return (
    <div className="p-3 sm:p-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        {/* Progress Circle - Desktop only */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="hidden md:flex shrink-0 items-center justify-center"
        >
          <div className="relative w-20 h-20">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                className="text-secondary/50"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="34"
                stroke="url(#statsGradient)"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                initial={{ strokeDasharray: "0 214" }}
                animate={{ strokeDasharray: `${progressData.totalPct * 2.14} 214` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
              <defs>
                <linearGradient id="statsGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-foreground">{Math.round(progressData.totalPct)}%</span>
              <span className="text-[10px] text-muted-foreground">Complete</span>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="flex-1 grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-2">
          {statItems.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              className={cn(
                "relative p-2.5 sm:p-3 rounded-xl overflow-hidden",
                "bg-gradient-to-br border backdrop-blur-sm",
                stat.bgGradient,
                stat.border
              )}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn("w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-gradient-to-br flex items-center justify-center", stat.gradient)}>
                  <stat.icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{stat.label}</span>
              </div>
              
              <div className="flex items-baseline gap-0.5">
                <span className="text-lg sm:text-xl font-bold text-foreground">{stat.value}</span>
                {stat.total !== undefined && (
                  <span className="text-[10px] sm:text-xs text-muted-foreground">/{stat.total}</span>
                )}
                {stat.suffix && (
                  <span className="text-[10px] sm:text-xs text-muted-foreground ml-0.5">{stat.suffix}</span>
                )}
              </div>

              {/* Progress bar */}
              {stat.progress !== undefined && stat.total !== undefined && stat.total > 0 && (
                <div className="mt-1.5 h-1 bg-secondary/30 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.progress}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: index * 0.1 }}
                    className={cn("h-full rounded-full bg-gradient-to-r", stat.gradient)}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Activity Chart - Desktop only */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="hidden lg:block shrink-0 p-3 rounded-xl bg-gradient-to-br from-secondary/20 to-secondary/10 border border-border/30"
        >
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-[10px] font-medium text-muted-foreground uppercase">Last 7 Days</span>
          </div>
          <div className="flex items-end gap-1 h-12">
            {Array.from({ length: 7 }).map((_, i) => {
              const date = new Date();
              date.setDate(date.getDate() - (6 - i));
              const dateStr = date.toISOString().split('T')[0];
              const activity = recentActivity.find(d => d.date === dateStr);
              const count = activity?.count || 0;
              const height = count > 0 ? Math.max(20, Math.min(100, count * 25)) : 15;
              
              return (
                <div key={i} className="flex flex-col items-center gap-1 w-6">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className={cn(
                      "w-full rounded-sm",
                      count > 0 ? "bg-gradient-to-t from-primary to-purple-500" : "bg-secondary/50"
                    )}
                  />
                  <span className="text-[8px] text-muted-foreground">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()]}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
