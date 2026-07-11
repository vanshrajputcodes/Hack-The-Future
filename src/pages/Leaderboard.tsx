import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Trophy, Medal, Crown, Sparkles, TrendingUp, Gift, Wallet, ChevronRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Background3D from "@/components/landing/Background3D";
import WithdrawModal from "@/components/leaderboard/WithdrawModal";
import htfLogo from "@/assets/htf-logo.png";
import { cn } from "@/lib/utils";

interface LeaderboardUser {
  id: string;
  display_name: string;
  masked_email: string;
  avatar_url: string | null;
  total_score: number;
  problems_solved: number;
  user_type: string;
}

export default function Leaderboard() {
  const { user, profile } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWithdraw, setShowWithdraw] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      // Fetch fake users
      const { data: fakeUsers, error: fakeError } = await supabase
        .from("leaderboard_fake_users")
        .select("*")
        .eq("is_active", true)
        .order("total_score", { ascending: false });

      if (fakeError) throw fakeError;

      // Convert to leaderboard format with rotation
      const now = new Date();
      const rotationSeed = now.getDate() + now.getHours();
      
      const shuffledFakeUsers: LeaderboardUser[] = (fakeUsers || []).map((u, i) => ({
        id: u.id,
        display_name: u.display_name,
        masked_email: u.masked_email,
        avatar_url: u.avatar_url,
        // Add some variation to scores based on time
        total_score: u.total_score + (Math.floor(Math.sin(rotationSeed + i) * 100)),
        problems_solved: u.problems_solved + Math.floor(Math.sin(rotationSeed + i) * 5),
        user_type: "fake",
      }));

      // Sort by score
      shuffledFakeUsers.sort((a, b) => b.total_score - a.total_score);

      setLeaderboard(shuffledFakeUsers);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const prizes = [
    { rank: 1, amount: 1500, icon: Crown, color: "from-yellow-400 to-amber-500" },
    { rank: 2, amount: 1000, icon: Medal, color: "from-gray-300 to-gray-400" },
    { rank: 3, amount: 500, icon: Medal, color: "from-orange-400 to-orange-600" },
  ];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-orange-500" />;
    return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
  };

  const getRowStyle = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/30";
    if (rank === 2) return "bg-gradient-to-r from-gray-400/20 to-gray-500/10 border-gray-400/30";
    if (rank === 3) return "bg-gradient-to-r from-orange-500/20 to-orange-600/10 border-orange-500/30";
    return "bg-card/30 border-border/30";
  };

  return (
    <div className="min-h-screen relative">
      <Background3D />
      
      <div className="relative z-10">
        {/* Header */}
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-border/30 bg-card/60 backdrop-blur-xl"
        >
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-3">
              <img src={htfLogo} alt="HTF" className="h-8" />
              <span className="font-bold text-foreground hidden sm:inline">Code Lab</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-3">
            {user && profile && (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  onClick={() => setShowWithdraw(true)}
                  className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30 text-green-500"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  ₹{profile.balance.toFixed(2)}
                </Button>
              </motion.div>
            )}
            <Link to="/practice">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Practice
              </Button>
            </Link>
          </div>
        </motion.header>

        <div className="max-w-4xl mx-auto p-4 lg:p-6">
          {/* Prize Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 border-primary/30 overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.2)_0%,transparent_50%)]" />
              <CardContent className="p-6 relative">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="text-center md:text-left">
                    <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                      <Trophy className="w-6 h-6 text-yellow-400" />
                      <h2 className="text-xl font-bold text-foreground">Weekly Prizes - ₹2,500</h2>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Compete weekly to win cash prizes! Top performers get rewarded.
                    </p>
                  </div>
                  
                  <div className="flex gap-3">
                    {prizes.map((prize) => (
                      <motion.div
                        key={prize.rank}
                        whileHover={{ scale: 1.05 }}
                        className={cn(
                          "flex flex-col items-center p-3 rounded-xl bg-gradient-to-br border backdrop-blur-sm",
                          prize.color.replace("from-", "from-").replace("to-", "to-") + "/10",
                          "border-white/10"
                        )}
                      >
                        <prize.icon className={cn(
                          "w-6 h-6 mb-1",
                          prize.rank === 1 ? "text-yellow-400" : prize.rank === 2 ? "text-gray-400" : "text-orange-500"
                        )} />
                        <span className="text-xs text-muted-foreground">#{prize.rank}</span>
                        <span className="font-bold text-foreground">₹{prize.amount}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-4 flex items-center gap-2 justify-center md:justify-start text-xs text-muted-foreground">
                  <Gift className="w-4 h-4 text-purple-400" />
                  <span>Remaining participants get performance-based coupons!</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Leaderboard */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-card/60 backdrop-blur-xl border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Top Performers
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">
                    This Week
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-2">
                    <AnimatePresence>
                      {leaderboard.map((user, index) => (
                        <motion.div
                          key={user.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={cn(
                            "flex items-center gap-4 p-4 rounded-xl border backdrop-blur-sm transition-all",
                            getRowStyle(index + 1)
                          )}
                        >
                          {/* Rank */}
                          <div className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center shrink-0">
                            {getRankIcon(index + 1)}
                          </div>
                          
                          {/* Avatar & Name */}
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Avatar className="h-10 w-10 border-2 border-border">
                              <AvatarImage src={user.avatar_url || undefined} />
                              <AvatarFallback className="bg-primary/20 text-primary">
                                {user.display_name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground truncate">{user.display_name}</p>
                              <p className="text-xs text-muted-foreground truncate">{user.masked_email}</p>
                            </div>
                          </div>
                          
                          {/* Stats */}
                          <div className="text-right shrink-0">
                            <div className="flex items-center gap-1 justify-end">
                              <Sparkles className="w-4 h-4 text-primary" />
                              <span className="font-bold text-foreground">{user.total_score}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{user.problems_solved} solved</p>
                          </div>
                          
                          {/* Prize indicator for top 3 */}
                          {index < 3 && (
                            <div className={cn(
                              "px-3 py-1 rounded-full text-xs font-bold shrink-0",
                              index === 0 ? "bg-yellow-500/20 text-yellow-400" :
                              index === 1 ? "bg-gray-400/20 text-gray-400" :
                              "bg-orange-500/20 text-orange-400"
                            )}>
                              ₹{prizes[index].amount}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>

          {/* Your Stats */}
          {user && profile && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6"
            >
              <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12 border-2 border-primary">
                        <AvatarImage src={profile.avatar_url || undefined} />
                        <AvatarFallback className="bg-primary/20 text-primary">
                          {profile.display_name?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-bold text-foreground">Your Stats</p>
                        <p className="text-sm text-muted-foreground">{profile.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-green-500" />
                        <span className="text-2xl font-bold text-foreground">{profile.total_score}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{profile.problems_solved} problems solved</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>

      {/* Withdraw Modal */}
      <WithdrawModal 
        isOpen={showWithdraw} 
        onClose={() => setShowWithdraw(false)} 
      />
    </div>
  );
}
