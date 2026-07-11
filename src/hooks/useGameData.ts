import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Challenge {
  id: string;
  title: string;
  description: string;
  cadence: "daily" | "weekly" | "monthly";
  difficulty: string;
  xp_reward: number;
  coin_reward: number;
  starter_code: string | null;
  test_cases: any;
  is_active: boolean;
}

export interface Notification {
  id: string;
  title: string;
  body: string | null;
  kind: string;
  read: boolean;
  created_at: string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  coin_reward: number;
  threshold: number;
  kind: string;
}

export function useChallenges() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: ch } = await supabase
      .from("challenges")
      .select("*")
      .eq("is_active", true)
      .order("cadence", { ascending: true });
    setChallenges((ch as any) || []);
    if (user) {
      const { data: cc } = await supabase
        .from("challenge_completions")
        .select("challenge_id")
        .eq("user_id", user.id);
      setCompleted(new Set((cc || []).map((r: any) => r.challenge_id)));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel("challenge-completions-" + user.id)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "challenge_completions", filter: `user_id=eq.${user.id}` },
        (payload: any) => {
          setCompleted((prev) => new Set(prev).add(payload.new.challenge_id));
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [user]);

  const complete = useCallback(
    async (challengeId: string) => {
      if (!user) {
        toast.error("Please sign in to claim rewards");
        return null;
      }
      const { data, error } = await supabase.rpc("complete_challenge", { _challenge_id: challengeId });
      if (error) {
        toast.error(error.message);
        return null;
      }
      const result = data as any;
      if (result?.already) {
        toast.info("You already completed this challenge");
      } else if (result?.ok) {
        toast.success(`+${result.awarded_xp} XP · +${result.awarded_coins} coins 🎉`);
      }
      return result;
    },
    [user]
  );

  return { challenges, completed, loading, complete, reload: load };
}

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    let mounted = true;
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (mounted) setNotifications((data as any) || []);
      });

    const ch = supabase
      .channel("notif-" + user.id)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        (payload: any) => {
          setNotifications((p) => [payload.new, ...p].slice(0, 20));
          toast(payload.new.title, { description: payload.new.body || undefined });
        }
      )
      .subscribe();
    return () => {
      mounted = false;
      supabase.removeChannel(ch);
    };
  }, [user]);

  const markAllRead = useCallback(async () => {
    if (!user) return;
    await supabase.from("notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
    setNotifications((p) => p.map((n) => ({ ...n, read: true })));
  }, [user]);

  const unread = notifications.filter((n) => !n.read).length;
  return { notifications, unread, markAllRead };
}

export function useLiveProfile() {
  const { user, profile, refreshProfile } = useAuth();
  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel("profile-" + user.id)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "profiles", filter: `user_id=eq.${user.id}` },
        () => refreshProfile()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [user, refreshProfile]);
  return profile as any;
}

export function useAchievements() {
  const { user } = useAuth();
  const [all, setAll] = useState<Achievement[]>([]);
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase
      .from("achievements")
      .select("*")
      .order("threshold", { ascending: true })
      .then(({ data }) => setAll((data as any) || []));
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("user_achievements")
      .select("achievement_id")
      .eq("user_id", user.id)
      .then(({ data }) => setUnlocked(new Set((data || []).map((r: any) => r.achievement_id))));
  }, [user]);

  // Auto-unlock based on profile stats
  const checkUnlocks = useCallback(
    async (profile: any, completionsCount: number) => {
      if (!user || !profile || all.length === 0) return;
      for (const a of all) {
        if (unlocked.has(a.id)) continue;
        let hit = false;
        if (a.kind === "xp" && (profile.xp ?? 0) >= a.threshold) hit = true;
        if (a.kind === "streak" && (profile.streak ?? 0) >= a.threshold) hit = true;
        if (a.kind === "completions" && completionsCount >= a.threshold) hit = true;
        if (hit) {
          const { error } = await supabase
            .from("user_achievements")
            .insert({ user_id: user.id, achievement_id: a.id });
          if (!error) {
            setUnlocked((p) => new Set(p).add(a.id));
            await supabase.from("notifications").insert({
              user_id: user.id,
              title: `🏆 Achievement unlocked: ${a.title}`,
              body: a.description,
              kind: "achievement",
            });
          }
        }
      }
    },
    [user, all, unlocked]
  );

  return { all, unlocked, checkUnlocks };
}