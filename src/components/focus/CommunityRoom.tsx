import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Users, Copy, Send, Crown, UserPlus, LogOut, X, Check, Download, Trophy,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export interface LiveStats {
  status: string;         // studying|reading|writing|coding|break|phone|sleeping|away|camoff|focused|idle
  studySecs: number;
  focusScore: number;
  phoneSecs: number;
  breakCount: number;
}

interface Props {
  live: LiveStats;
}

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = ""; for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return s;
}

export default function CommunityRoom({ live }: Props) {
  const { user, profile } = useAuth();
  const [room, setRoom] = useState<any | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<Record<string, any>>({});
  const [messages, setMessages] = useState<any[]>([]);
  const [msgInput, setMsgInput] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [roomName, setRoomName] = useState("");
  const [creating, setCreating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const displayName = profile?.display_name || user?.email?.split("@")[0] || "Member";

  const isLeader = !!(room && user && room.leader_id === user.id);

  // Try to restore last room
  useEffect(() => {
    if (!user) return;
    const rid = localStorage.getItem("htf.focus.roomId");
    if (rid) loadRoom(rid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadRoom = async (roomId: string) => {
    const { data: r } = await supabase.from("focus_rooms").select("*").eq("id", roomId).maybeSingle();
    if (!r) { localStorage.removeItem("htf.focus.roomId"); return; }
    // Verify still a member
    const { data: mem } = await supabase.from("focus_room_members").select("*").eq("room_id", roomId).eq("user_id", user!.id).maybeSingle();
    if (!mem) { localStorage.removeItem("htf.focus.roomId"); return; }
    setRoom(r); localStorage.setItem("htf.focus.roomId", roomId);
  };

  // Subscribe when room is set
  useEffect(() => {
    if (!room?.id || !user) return;
    const refresh = async () => {
      const [{ data: mems }, { data: reqs }, { data: sts }, { data: msgs }] = await Promise.all([
        supabase.from("focus_room_members").select("*").eq("room_id", room.id),
        supabase.from("focus_room_requests").select("*").eq("room_id", room.id).eq("status", "pending"),
        supabase.from("focus_room_status").select("*").eq("room_id", room.id),
        supabase.from("focus_room_messages").select("*").eq("room_id", room.id).order("created_at", { ascending: true }),
      ]);
      setMembers(mems || []);
      setRequests(reqs || []);
      setStatuses(Object.fromEntries((sts || []).map((s: any) => [s.user_id, s])));
      setMessages(msgs || []);
    };
    refresh();
    const ch = supabase.channel(`focus-room-${room.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "focus_room_members", filter: `room_id=eq.${room.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "focus_room_requests", filter: `room_id=eq.${room.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "focus_room_status", filter: `room_id=eq.${room.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "focus_room_messages", filter: `room_id=eq.${room.id}` }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "focus_rooms", filter: `id=eq.${room.id}` }, (p) => setRoom(p.new))
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "focus_rooms", filter: `id=eq.${room.id}` }, () => {
        setRoom(null); localStorage.removeItem("htf.focus.roomId"); toast("Room was closed.");
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [room?.id, user?.id]);

  // Push live stats every 5s (only minimum required)
  useEffect(() => {
    if (!room?.id || !user) return;
    let cancelled = false;
    const push = async () => {
      if (cancelled) return;
      await supabase.from("focus_room_status").upsert({
        room_id: room.id,
        user_id: user.id,
        display_name: displayName,
        status: live.status,
        study_secs: live.studySecs,
        focus_score: live.focusScore,
        phone_secs: live.phoneSecs,
        break_count: live.breakCount,
        updated_at: new Date().toISOString(),
      }, { onConflict: "room_id,user_id" });
    };
    push();
    const iv = setInterval(push, 5000);
    return () => { cancelled = true; clearInterval(iv); };
  }, [room?.id, user?.id, displayName, live.status, live.studySecs, live.focusScore, live.phoneSecs, live.breakCount]);

  // Prune expired chat messages client-side (>24h). RLS also hides them.
  const visibleMessages = useMemo(
    () => messages.filter(m => Date.now() - new Date(m.created_at).getTime() < 24 * 3600 * 1000),
    [messages]
  );

  const createRoom = async () => {
    if (!user) return toast.error("Please sign in first.");
    if (!roomName.trim()) return toast.error("Give your room a name.");
    setCreating(true);
    try {
      const code = randomCode();
      const { data, error } = await supabase.from("focus_rooms").insert({
        code, name: roomName.trim(), leader_id: user.id, max_members: 10,
      }).select().single();
      if (error) throw error;
      await supabase.from("focus_room_members").insert({ room_id: data.id, user_id: user.id, display_name: displayName });
      setRoom(data); localStorage.setItem("htf.focus.roomId", data.id);
      toast.success(`Room created — code ${code}`);
    } catch (e: any) { toast.error(e.message || "Failed to create room"); }
    finally { setCreating(false); }
  };

  const requestJoin = async () => {
    if (!user) return toast.error("Please sign in first.");
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    const { data: r, error } = await supabase.from("focus_rooms").select("*").eq("code", code).maybeSingle();
    if (error || !r) return toast.error("Room not found.");
    // Check if already a member
    const { data: mem } = await supabase.from("focus_room_members").select("*").eq("room_id", r.id).eq("user_id", user.id).maybeSingle();
    if (mem) { setRoom(r); localStorage.setItem("htf.focus.roomId", r.id); return toast.success("Rejoined room."); }
    const { error: rErr } = await supabase.from("focus_room_requests").upsert({
      room_id: r.id, user_id: user.id, display_name: displayName, status: "pending",
    }, { onConflict: "room_id,user_id" });
    if (rErr) return toast.error(rErr.message);
    toast.success("Join request sent — waiting for leader approval.");
    // Poll for approval
    const iv = setInterval(async () => {
      const { data: m } = await supabase.from("focus_room_members").select("*").eq("room_id", r.id).eq("user_id", user.id).maybeSingle();
      if (m) { clearInterval(iv); setRoom(r); localStorage.setItem("htf.focus.roomId", r.id); toast.success("Approved! Welcome in."); }
    }, 3000);
    setTimeout(() => clearInterval(iv), 5 * 60 * 1000);
  };

  const approve = async (req: any) => {
    if (members.length >= (room?.max_members || 10)) return toast.error("Room is full (10 max).");
    await supabase.from("focus_room_members").insert({ room_id: room.id, user_id: req.user_id, display_name: req.display_name });
    await supabase.from("focus_room_requests").update({ status: "approved" }).eq("id", req.id);
    toast.success(`${req.display_name} approved.`);
  };
  const decline = async (req: any) => {
    await supabase.from("focus_room_requests").delete().eq("id", req.id);
  };
  const kick = async (userId: string) => {
    await supabase.from("focus_room_members").delete().eq("room_id", room.id).eq("user_id", userId);
    await supabase.from("focus_room_status").delete().eq("room_id", room.id).eq("user_id", userId);
    toast.success("Member removed.");
  };
  const transferLead = async (userId: string) => {
    if (!confirm("Transfer leadership? You will become a regular member.")) return;
    await supabase.from("focus_rooms").update({ leader_id: userId }).eq("id", room.id);
    toast.success("Leadership transferred.");
  };
  const leave = async () => {
    if (isLeader && members.length > 1) return toast.error("Transfer leadership before leaving.");
    if (isLeader) {
      await supabase.from("focus_rooms").delete().eq("id", room.id);
    } else {
      await supabase.from("focus_room_members").delete().eq("room_id", room.id).eq("user_id", user!.id);
      await supabase.from("focus_room_status").delete().eq("room_id", room.id).eq("user_id", user!.id);
    }
    setRoom(null); localStorage.removeItem("htf.focus.roomId");
  };

  const sendMessage = async () => {
    const txt = msgInput.trim(); if (!txt || !room || !user) return;
    setMsgInput("");
    const { error } = await supabase.from("focus_room_messages").insert({
      room_id: room.id, user_id: user.id, display_name: displayName, content: txt,
    });
    if (error) toast.error(error.message);
  };

  const copyInvite = () => {
    if (!room) return;
    const link = `${window.location.origin}/focus?join=${room.code}`;
    navigator.clipboard.writeText(`${room.name} — code ${room.code}\n${link}`);
    toast.success("Invite copied.");
  };

  // Detect ?join= param
  useEffect(() => {
    if (!user || room) return;
    const q = new URLSearchParams(window.location.search).get("join");
    if (q) { setJoinCode(q.toUpperCase()); }
  }, [user, room]);

  const rankings = useMemo(() => {
    return members
      .map(m => ({ ...m, ...(statuses[m.user_id] || {}) }))
      .sort((a, b) => (b.focus_score || 0) - (a.focus_score || 0) || (b.study_secs || 0) - (a.study_secs || 0));
  }, [members, statuses]);
  const topPerformer = rankings[0];
  const totalStudy = rankings.reduce((a, r) => a + (r.study_secs || 0), 0);
  const avgProd = rankings.length ? Math.round(rankings.reduce((a, r) => a + (r.focus_score || 0), 0) / rankings.length) : 0;

  const exportReport = async (kind: "jpg" | "pdf") => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current, { backgroundColor: "#0a0a0a", scale: 2 });
    if (kind === "jpg") {
      const link = document.createElement("a");
      link.download = `focus-room-${room.code}-${new Date().toISOString().slice(0, 10)}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.92); link.click();
    } else {
      const img = canvas.toDataURL("image/jpeg", 0.92);
      const pdf = new jsPDF({ orientation: "p", unit: "px", format: [canvas.width, canvas.height] });
      pdf.addImage(img, "JPEG", 0, 0, canvas.width, canvas.height);
      pdf.save(`focus-room-${room.code}-${new Date().toISOString().slice(0, 10)}.pdf`);
    }
    toast.success(`Report exported as ${kind.toUpperCase()}.`);
  };

  // -----------------------------------------------------------------------
  // UI
  // -----------------------------------------------------------------------

  if (!user) {
    return (
      <Card className="p-6 border-border/50 bg-card/60">
        <p className="text-sm text-muted-foreground">Sign in to create or join a community focus room.</p>
      </Card>
    );
  }

  if (!room) {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5 border-border/50 bg-card/60">
          <div className="flex items-center gap-2 mb-3"><Users className="w-4 h-4 text-primary" /><h3 className="font-display font-semibold">Create a room</h3></div>
          <p className="text-xs text-muted-foreground mb-3">You'll be the leader. Max 10 members. You can approve, remove, and transfer leadership.</p>
          <Input placeholder="Room name (e.g. GATE crew)" value={roomName} onChange={e => setRoomName(e.target.value)} className="mb-2" />
          <Button onClick={createRoom} disabled={creating} className="w-full gap-2"><UserPlus className="w-4 h-4" /> Create room</Button>
        </Card>
        <Card className="p-5 border-border/50 bg-card/60">
          <div className="flex items-center gap-2 mb-3"><UserPlus className="w-4 h-4 text-primary" /><h3 className="font-display font-semibold">Join with code</h3></div>
          <p className="text-xs text-muted-foreground mb-3">Ask the leader for the invite code, then wait for approval.</p>
          <Input placeholder="ABC123" value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} className="mb-2 uppercase" />
          <Button onClick={requestJoin} variant="outline" className="w-full gap-2"><Check className="w-4 h-4" /> Request to join</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Room header */}
      <Card className="p-4 border-border/50 bg-card/60 flex flex-wrap items-center gap-3">
        <Users className="w-4 h-4 text-primary" />
        <div>
          <div className="font-display font-semibold">{room.name}</div>
          <div className="text-xs text-muted-foreground">Code {room.code} · {members.length}/{room.max_members} members {isLeader && "· you are leader"}</div>
        </div>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" onClick={copyInvite} className="gap-1.5"><Copy className="w-3.5 h-3.5" /> Invite</Button>
          <Button size="sm" variant="ghost" onClick={leave} className="gap-1.5 text-rose-400"><LogOut className="w-3.5 h-3.5" /> {isLeader ? "Close room" : "Leave"}</Button>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Members */}
        <Card className="lg:col-span-2 border-border/50 bg-card/60">
          <div className="p-4 border-b border-border/40 font-display font-semibold">Live members</div>
          <div className="divide-y divide-border/30">
            {rankings.map((m, i) => (
              <div key={m.user_id} className="p-3 flex items-center gap-3 text-sm">
                <span className="w-6 text-center text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-primary/15 text-primary grid place-items-center font-semibold text-xs">
                  {(m.display_name || "M")[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{m.display_name || "Member"}</span>
                    {room.leader_id === m.user_id && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {Math.round((m.study_secs || 0) / 60)}m studied · focus {m.focus_score || 0} · phone {Math.round((m.phone_secs || 0) / 60)}m
                  </div>
                </div>
                <StatusChip status={m.status || "idle"} />
                {isLeader && m.user_id !== user.id && (
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" title="Transfer leadership" onClick={() => transferLead(m.user_id)}><Crown className="w-3.5 h-3.5" /></Button>
                    <Button size="icon" variant="ghost" title="Remove" onClick={() => kick(m.user_id)}><X className="w-3.5 h-3.5 text-rose-400" /></Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {isLeader && requests.length > 0 && (
            <div className="p-4 border-t border-border/40">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Pending requests</div>
              {requests.map(r => (
                <div key={r.id} className="flex items-center gap-2 py-2 text-sm">
                  <span className="flex-1 truncate">{r.display_name || "Member"}</span>
                  <Button size="sm" onClick={() => approve(r)} className="gap-1"><Check className="w-3.5 h-3.5" /> Approve</Button>
                  <Button size="sm" variant="ghost" onClick={() => decline(r)} className="gap-1 text-rose-400"><X className="w-3.5 h-3.5" /> Decline</Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Chat */}
        <Card className="border-border/50 bg-card/60 flex flex-col h-[520px]">
          <div className="p-4 border-b border-border/40 font-display font-semibold flex items-center gap-2">
            Room chat
            <Badge variant="outline" className="ml-auto text-[10px]">Deletes after 24h</Badge>
          </div>
          <div className="flex-1 overflow-auto p-3 space-y-2">
            {visibleMessages.length === 0 && <p className="text-xs text-muted-foreground text-center pt-6">No messages yet.</p>}
            {visibleMessages.map(m => (
              <div key={m.id} className={`rounded-lg px-3 py-2 text-sm ${m.user_id === user.id ? "bg-primary/15 ml-6" : "bg-muted/60 mr-6"}`}>
                <div className="text-[10px] text-muted-foreground mb-0.5">{m.display_name || "Member"} · {new Date(m.created_at).toLocaleTimeString()}</div>
                <div className="text-foreground break-words">{m.content}</div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-border/40 flex gap-2">
            <Input placeholder="Message the room…" value={msgInput} onChange={e => setMsgInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} />
            <Button size="icon" onClick={sendMessage}><Send className="w-4 h-4" /></Button>
          </div>
        </Card>
      </div>

      {/* Report */}
      <Card className="border-border/50 bg-card/60">
        <div className="p-4 border-b border-border/40 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h3 className="font-display font-semibold">Daily community report</h3>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="outline" onClick={() => exportReport("jpg")} className="gap-1.5"><Download className="w-3.5 h-3.5" /> JPG</Button>
            <Button size="sm" variant="outline" onClick={() => exportReport("pdf")} className="gap-1.5"><Download className="w-3.5 h-3.5" /> PDF</Button>
          </div>
        </div>
        <div ref={reportRef} className="p-6 bg-background">
          <div className="text-xs text-muted-foreground">{new Date().toLocaleString()}</div>
          <h4 className="font-display font-bold text-xl mt-1">{room.name} — Daily Focus Report</h4>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <ReportStat label="Members" v={String(members.length)} />
            <ReportStat label="Total study" v={`${Math.round(totalStudy / 60)}m`} />
            <ReportStat label="Avg focus" v={`${avgProd}/100`} />
          </div>
          {topPerformer && (
            <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
              🏆 Top performer: <span className="font-semibold">{topPerformer.display_name || "Member"}</span> — focus {topPerformer.focus_score || 0}, {Math.round((topPerformer.study_secs || 0) / 60)}m studied
            </div>
          )}
          <table className="w-full text-sm mt-4">
            <thead className="text-xs text-muted-foreground text-left">
              <tr><th className="py-1">#</th><th>Member</th><th>Study</th><th>Focus</th><th>Phone</th><th>Breaks</th></tr>
            </thead>
            <tbody>
              {rankings.map((m, i) => (
                <tr key={m.user_id} className="border-t border-border/30">
                  <td className="py-1.5">{i + 1}</td>
                  <td>{m.display_name || "Member"}</td>
                  <td>{Math.round((m.study_secs || 0) / 60)}m</td>
                  <td>{m.focus_score || 0}</td>
                  <td>{Math.round((m.phone_secs || 0) / 60)}m</td>
                  <td>{m.break_count || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ReportStat({ label, v }: { label: string; v: string }) {
  return (
    <div className="rounded-lg border border-border/40 p-3">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-display font-bold text-lg">{v}</div>
    </div>
  );
}

function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    focused:  "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    studying: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    reading:  "bg-sky-500/15 text-sky-400 border-sky-500/30",
    writing:  "bg-sky-500/15 text-sky-400 border-sky-500/30",
    coding:   "bg-violet-500/15 text-violet-400 border-violet-500/30",
    break:    "bg-primary/15 text-primary border-primary/30",
    phone:    "bg-rose-500/15 text-rose-400 border-rose-500/30",
    sleeping: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    drowsy:   "bg-rose-500/15 text-rose-400 border-rose-500/30",
    away:     "bg-amber-500/15 text-amber-400 border-amber-500/30",
    people:   "bg-amber-500/15 text-amber-400 border-amber-500/30",
    camoff:   "bg-muted text-muted-foreground border-border/40",
    idle:     "bg-muted text-muted-foreground border-border/40",
  };
  const cls = map[status] || map.idle;
  return <span className={`text-[10px] px-2 py-0.5 rounded-full border ${cls} capitalize`}>{status}</span>;
}