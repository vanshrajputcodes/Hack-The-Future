import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Flame, Download, Trash2, BookOpen, Code2, PenLine, Video, Smartphone, EyeOff, AlertTriangle, Sparkles } from "lucide-react";
import {
  DayRollup, computeStreak, exportAllJSON, getDay, getEventsForDay, getLastNDays, summarizeDay,
  todayKey, wipeAllLocal,
} from "@/lib/focus/localStore";
import { toast } from "sonner";

function fmtMin(s: number) { return `${Math.round(s / 60)}m`; }

export default function AnalyticsPanel() {
  const [days, setDays] = useState<DayRollup[]>([]);
  const [today, setToday] = useState<DayRollup | null>(null);
  const [events, setEvents] = useState<Awaited<ReturnType<typeof getEventsForDay>>>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    (async () => {
      const [d30, t, ev] = await Promise.all([
        getLastNDays(30),
        getDay(todayKey()),
        getEventsForDay(todayKey()),
      ]);
      setDays(d30); setToday(t); setEvents(ev);
    })();
    const iv = setInterval(() => setTick(t => t + 1), 5000);
    return () => clearInterval(iv);
  }, [tick]);

  const streak = useMemo(() => computeStreak(days), [days]);
  const totals = useMemo(() => days.reduce((a, r) => ({
    study: a.study + r.studySecs,
    focus: a.focus + r.focusSecs,
    phone: a.phone + r.phoneSecs,
    breaks: a.breaks + r.breakCount,
    score: a.score + r.productivityScore,
  }), { study: 0, focus: 0, phone: 0, breaks: 0, score: 0 }), [days]);
  const avgScore = days.length ? Math.round(totals.score / days.length) : 0;

  const exportJSON = async () => {
    const json = await exportAllJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `htf-focus-history-${todayKey()}.json`; a.click();
    URL.revokeObjectURL(url);
    toast.success("History exported (stays on your device).");
  };

  const wipe = async () => {
    if (!confirm("Delete all local focus history? This can't be undone.")) return;
    await wipeAllLocal(); setDays([]); setToday(null); setEvents([]);
    toast.success("Local history cleared.");
  };

  return (
    <div className="space-y-4">
      {/* Today snapshot */}
      <Card className="p-5 border-border/50 bg-card/60">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-display font-semibold">Today's snapshot</h3>
          <Badge variant="outline" className="ml-auto text-[10px]">Local only</Badge>
        </div>
        {today ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
              <Stat label="Study" v={fmtMin(today.studySecs)} />
              <Stat label="Focus" v={fmtMin(today.focusSecs)} tone="ok" />
              <Stat label="Phone" v={fmtMin(today.phoneSecs)} tone="bad" />
              <Stat label="Focus score" v={`${today.focusScore}/100`} tone="ok" />
              <Stat label="Productivity" v={`${today.productivityScore}/100`} tone="ok" />
            </div>
            <p className="text-sm text-muted-foreground">{today.summary || summarizeDay(today)}</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No session yet today. Start one to see analytics.</p>
        )}
      </Card>

      {/* 30-day trend */}
      <Card className="p-5 border-border/50 bg-card/60">
        <div className="flex items-center gap-3 mb-4">
          <Flame className="w-4 h-4 text-primary" />
          <h3 className="font-display font-semibold">Last 30 days</h3>
          <Badge className="ml-auto bg-primary/15 text-primary border-primary/30" variant="outline">
            🔥 Streak {streak} day{streak === 1 ? "" : "s"}
          </Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <Stat label="Study" v={fmtMin(totals.study)} />
          <Stat label="Focus" v={fmtMin(totals.focus)} tone="ok" />
          <Stat label="Phone" v={fmtMin(totals.phone)} tone="bad" />
          <Stat label="Avg prod." v={`${avgScore}/100`} tone="ok" />
        </div>
        {/* Calendar + bars */}
        <Trend days={days} />
      </Card>

      {/* Timeline */}
      <Card className="border-border/50 bg-card/60">
        <div className="p-4 border-b border-border/40 flex items-center gap-2">
          <h3 className="font-display font-semibold">Today's timeline</h3>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="outline" onClick={exportJSON} className="gap-1.5"><Download className="w-3.5 h-3.5" /> Export</Button>
            <Button size="sm" variant="ghost" onClick={wipe} className="gap-1.5 text-rose-400"><Trash2 className="w-3.5 h-3.5" /> Wipe</Button>
          </div>
        </div>
        <div className="max-h-[360px] overflow-auto divide-y divide-border/30">
          {events.length === 0 && <p className="p-4 text-sm text-muted-foreground text-center">Events will appear here as you study.</p>}
          {events.map(e => (
            <div key={e.id} className="p-3 flex items-start gap-3 text-sm">
              <TimelineIcon kind={e.kind} />
              <div className="min-w-0 flex-1">
                <div className="text-foreground">{e.note || e.kind}{e.objects?.length ? ` — ${e.objects.join(", ")}` : ""}</div>
                <div className="text-[11px] text-muted-foreground">{new Date(e.t).toLocaleTimeString()}</div>
              </div>
              {e.seconds ? <div className="text-xs text-muted-foreground tabular-nums">{fmtMin(e.seconds)}</div> : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, v, tone }: { label: string; v: string; tone?: "ok" | "bad" }) {
  const c = tone === "ok" ? "text-emerald-400" : tone === "bad" ? "text-rose-400" : "text-foreground";
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className={`font-display font-bold text-lg tabular-nums ${c}`}>{v}</div>
    </div>
  );
}

function Trend({ days }: { days: DayRollup[] }) {
  // Build 30-day series aligned to today
  const series: { day: string; secs: number; score: number }[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const key = todayKey(d);
    const row = days.find(x => x.day === key);
    series.push({ day: key, secs: row?.studySecs || 0, score: row?.productivityScore || 0 });
  }
  const max = Math.max(1, ...series.map(s => s.secs));
  return (
    <div>
      <div className="flex items-end gap-1 h-24">
        {series.map(s => (
          <div key={s.day} title={`${s.day}: ${Math.round(s.secs / 60)}m · prod ${s.score}`} className="flex-1 flex flex-col justify-end">
            <div
              className="w-full rounded-sm bg-gradient-to-t from-primary/70 to-accent"
              style={{ height: `${(s.secs / max) * 100}%`, minHeight: s.secs > 0 ? 3 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
        <span>{series[0].day}</span><span>{series[series.length - 1].day}</span>
      </div>
    </div>
  );
}

function TimelineIcon({ kind }: { kind: string }) {
  const m: Record<string, { Icon: any; cls: string }> = {
    focus:    { Icon: Sparkles,       cls: "bg-emerald-500/15 text-emerald-400" },
    reading:  { Icon: BookOpen,       cls: "bg-sky-500/15 text-sky-400" },
    writing:  { Icon: PenLine,        cls: "bg-sky-500/15 text-sky-400" },
    coding:   { Icon: Code2,          cls: "bg-violet-500/15 text-violet-400" },
    watching: { Icon: Video,          cls: "bg-indigo-500/15 text-indigo-400" },
    phone:    { Icon: Smartphone,     cls: "bg-rose-500/15 text-rose-400" },
    away:     { Icon: EyeOff,         cls: "bg-amber-500/15 text-amber-400" },
    drowsy:   { Icon: AlertTriangle,  cls: "bg-rose-500/15 text-rose-400" },
    people:   { Icon: AlertTriangle,  cls: "bg-rose-500/15 text-rose-400" },
    idle:     { Icon: EyeOff,         cls: "bg-muted text-muted-foreground" },
    break:    { Icon: EyeOff,         cls: "bg-primary/15 text-primary" },
    note:     { Icon: Sparkles,       cls: "bg-muted text-muted-foreground" },
    object:   { Icon: BookOpen,       cls: "bg-muted text-muted-foreground" },
  };
  const { Icon, cls } = m[kind] || m.note;
  return <span className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ${cls}`}><Icon className="w-4 h-4" /></span>;
}