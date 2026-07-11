import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Camera, CameraOff, Play, Pause, RotateCcw, Coffee,
  Eye, EyeOff, AlertTriangle, CheckCircle2, Timer as TimerIcon,
  Sparkles, Droplet, Brain, Smartphone, Users, PenLine, VolumeX, Volume2,
  BookOpen, Code2, Video, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import AnalyticsPanel from "@/components/focus/AnalyticsPanel";
import CommunityRoom, { type LiveStats } from "@/components/focus/CommunityRoom";
import {
  addEvent, getDay, scoreDay, summarizeDay, todayKey, upsertDay,
  type DayRollup, type EventKind,
} from "@/lib/focus/localStore";

// MediaPipe FaceMesh + TF.js coco-ssd loaded lazily from CDN — no bundle cost, no AI credits.
const MP_FACEMESH_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js";
const TFJS_URL = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js";
const COCOSSD_URL = "https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js";

type Status = "focused" | "away" | "drowsy" | "phone" | "people" | "writing" | "reading" | "coding" | "watching" | "idle";

interface LogEntry {
  t: number;
  kind: "focus" | "away" | "drowsy" | "break" | "note" | "phone" | "people" | "writing";
  seconds?: number;
  note?: string;
}

const STORAGE_KEY = "htf.focus.session.v1";

// Eye landmarks (FaceMesh 468-point model) — used for Eye Aspect Ratio (EAR)
const LEFT_EYE = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE = [362, 385, 387, 263, 373, 380];
const EAR_CLOSED_THRESHOLD = 0.19;
const DROWSY_HOLD_MS = 2200;
const AWAY_HOLD_MS = 4000;
// Head-pose gate: if nose is well below eye midpoint (relative to face bbox),
// user is looking DOWN — likely writing/reading on desk, NOT drowsy.
const LOOKING_DOWN_RATIO = 0.62;
// Alarm cooldowns to avoid siren spam
const ALARM_COOLDOWN_MS = 15_000;
const PHONE_HOLD_MS = 1200;
const PEOPLE_HOLD_MS = 1500;

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function ear(lm: { x: number; y: number }[], idx: number[]) {
  const [p1, p2, p3, p4, p5, p6] = idx.map((i) => lm[i]);
  return (dist(p2, p6) + dist(p3, p5)) / (2 * dist(p1, p4));
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src; s.async = true; s.crossOrigin = "anonymous";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load " + src));
    document.head.appendChild(s);
  });
}

// --- Siren (WebAudio). Two-tone alternating oscillator, ~1.4s. -------------
function playSiren(ctx: AudioContext, gainNode: GainNode) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.linearRampToValueAtTime(1100, now + 0.35);
  osc.frequency.linearRampToValueAtTime(680, now + 0.7);
  osc.frequency.linearRampToValueAtTime(1100, now + 1.05);
  osc.frequency.linearRampToValueAtTime(680, now + 1.4);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(0.35, now + 0.05);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  osc.connect(env).connect(gainNode);
  osc.start(now);
  osc.stop(now + 1.45);
}

function fmt(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h > 0 ? String(h).padStart(2, "0") + ":" : ""}${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function FocusStudy() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const faceMeshRef = useRef<any>(null);
  const lastFrameRef = useRef<number>(0);
  const cocoModelRef = useRef<any>(null);
  const lastCocoAt = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioGainRef = useRef<GainNode | null>(null);

  const [camOn, setCamOn] = useState(false);
  const [running, setRunning] = useState(false);
  const [goalMin, setGoalMin] = useState(25);
  const [elapsed, setElapsed] = useState(0); // total session seconds
  const [focusSec, setFocusSec] = useState(0);
  const [awaySec, setAwaySec] = useState(0);
  const [drowsySec, setDrowsySec] = useState(0);
  const [phoneSec, setPhoneSec] = useState(0);
  const [writingSec, setWritingSec] = useState(0);
  const [breakCount, setBreakCount] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [loadingMp, setLoadingMp] = useState(false);
  const [sirenOn, setSirenOn] = useState(true);

  // Refs mirroring state (for animation loop without re-renders)
  const stateRef = useRef({
    running: false, status: "idle" as Status,
    lastFaceAt: 0, lastEyesClosedStart: 0,
    focusAcc: 0, awayAcc: 0, drowsyAcc: 0, phoneAcc: 0, writingAcc: 0,
    lastTick: 0,
    lookingDown: false,
    phoneSince: 0, peopleSince: 0, faceCount: 0,
    lastAlarmAt: {} as Record<string, number>,
    // Object-aware context (for reading/coding/watching classification)
    lastBookAt: 0, lastLaptopAt: 0, lastKeyboardAt: 0, lastMouseAt: 0,
    detectedObjects: [] as string[],
    // Extra accumulators
    readingAcc: 0, codingAcc: 0, watchingAcc: 0, idleAcc: 0,
    lastLogged: "" as Status | "",
    lastRollupAt: 0,
    sessionsStartedToday: 0,
  });

  const [readingSec, setReadingSec] = useState(0);
  const [codingSec, setCodingSec] = useState(0);
  const [watchingSec, setWatchingSec] = useState(0);
  const [activeTab, setActiveTab] = useState<"monitor" | "analytics" | "community">("monitor");

  const triggerAlarm = useCallback((key: string, msg: string) => {
    const s = stateRef.current;
    const now = performance.now();
    if (s.lastAlarmAt[key] && now - s.lastAlarmAt[key] < ALARM_COOLDOWN_MS) return;
    s.lastAlarmAt[key] = now;
    toast.warning(msg, { duration: 6500 });
    if (sirenOn && audioCtxRef.current && audioGainRef.current) {
      try { playSiren(audioCtxRef.current, audioGainRef.current); } catch {}
    }
  }, [sirenOn]);

  // Restore log on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setLog(parsed.log || []);
      }
    } catch {}
  }, []);

  // Persist log
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ log }));
  }, [log]);

  const pushLog = useCallback((e: LogEntry) => {
    setLog((l) => [e, ...l].slice(0, 60));
    // Mirror into local IndexedDB analytics store (device-only)
    const kindMap: Record<LogEntry["kind"], EventKind> = {
      focus: "focus", away: "away", drowsy: "drowsy", break: "break",
      note: "note", phone: "phone", people: "people", writing: "writing",
    };
    addEvent({ t: e.t, kind: kindMap[e.kind], note: e.note, seconds: e.seconds }).catch(() => {});
  }, []);

  const logStatusEvent = useCallback((s: Status, note?: string) => {
    // Add a rich event for object-aware statuses
    const map: Partial<Record<Status, EventKind>> = {
      reading: "reading", coding: "coding", watching: "watching",
    };
    const kind = map[s]; if (!kind) return;
    addEvent({ t: Date.now(), kind, note }).catch(() => {});
    setLog(l => [{ t: Date.now(), kind: "note" as LogEntry["kind"], note: note || kind }, ...l].slice(0, 60));
  }, []);

  const startCamera = useCallback(async () => {
    try {
      setLoadingMp(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      // Init audio context on user gesture
      if (!audioCtxRef.current) {
        const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          const g = ctx.createGain();
          g.gain.value = 0.6;
          g.connect(ctx.destination);
          audioCtxRef.current = ctx;
          audioGainRef.current = g;
        }
      }
      // Load MediaPipe from CDN once
      if (!faceMeshRef.current) {
        await loadScript(MP_FACEMESH_URL);
        const FaceMesh = (window as any).FaceMesh;
        if (!FaceMesh) throw new Error("FaceMesh not available");
        const fm = new FaceMesh({
          locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
        });
        fm.setOptions({
          maxNumFaces: 3,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        fm.onResults((results: any) => onResults(results));
        faceMeshRef.current = fm;
      }
      // Load coco-ssd for phone detection (best-effort)
      if (!cocoModelRef.current) {
        try {
          await loadScript(TFJS_URL);
          await loadScript(COCOSSD_URL);
          const cocoSsd = (window as any).cocoSsd;
          if (cocoSsd) {
            cocoModelRef.current = await cocoSsd.load({ base: "lite_mobilenet_v2" });
          }
        } catch (e) {
          console.warn("Object detection unavailable:", e);
        }
      }
      setCamOn(true);
      setLoadingMp(false);
      toast.success("Camera on — all activity is tracked locally on your device.");
      tick();
    } catch (err: any) {
      setLoadingMp(false);
      toast.error(err?.message || "Camera permission denied");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setCamOn(false);
    setStatus("idle");
  }, []);

  const onResults = useCallback((results: any) => {
    const now = performance.now();
    const s = stateRef.current;
    const faces = results.multiFaceLandmarks || [];
    const hasFace = faces.length > 0;
    s.faceCount = faces.length;

    // Draw overlay
    const cv = canvasRef.current;
    const vid = videoRef.current;
    if (cv && vid && vid.videoWidth) {
      cv.width = vid.videoWidth;
      cv.height = vid.videoHeight;
      const ctx = cv.getContext("2d")!;
      ctx.clearRect(0, 0, cv.width, cv.height);
      faces.forEach((lm: any, fi: number) => {
        ctx.strokeStyle = fi === 0 ? "rgba(59,130,246,0.9)" : "rgba(244,63,94,0.9)";
        ctx.lineWidth = 2;
        [LEFT_EYE, RIGHT_EYE].forEach((idx) => {
          ctx.beginPath();
          idx.forEach((i, k) => {
            const p = lm[i];
            const x = p.x * cv.width;
            const y = p.y * cv.height;
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          });
          ctx.closePath();
          ctx.stroke();
        });
      });
    }

    if (!s.running) return;

    // Multi-person → siren
    if (faces.length > 1) {
      if (!s.peopleSince) s.peopleSince = now;
      if (now - s.peopleSince > PEOPLE_HOLD_MS) {
        if (s.status !== "people") {
          s.status = "people"; setStatus("people");
          pushLog({ t: Date.now(), kind: "people", note: `${faces.length} people in frame` });
        }
        triggerAlarm("people", "🚨 Kisi third person se baat mat karo — focus par lauto!");
      }
    } else {
      s.peopleSince = 0;
    }

    if (hasFace) {
      s.lastFaceAt = now;
      const lm = faces[0];
      const leftEar = ear(lm, LEFT_EYE);
      const rightEar = ear(lm, RIGHT_EYE);
      const avg = (leftEar + rightEar) / 2;

      // Head-pose: is user looking DOWN? (writing/reading on desk)
      // Compare nose tip (1) Y vs eye midpoint Y, normalized by face height (10 forehead → 152 chin).
      const nose = lm[1], forehead = lm[10], chin = lm[152];
      const faceH = Math.max(0.001, chin.y - forehead.y);
      const noseRel = (nose.y - forehead.y) / faceH; // higher = looking down
      const lookingDown = noseRel > LOOKING_DOWN_RATIO;
      s.lookingDown = lookingDown;

      if (avg < EAR_CLOSED_THRESHOLD && !lookingDown) {
        if (!s.lastEyesClosedStart) s.lastEyesClosedStart = now;
        if (now - s.lastEyesClosedStart > DROWSY_HOLD_MS && s.status !== "drowsy") {
          s.status = "drowsy";
          setStatus("drowsy");
          pushLog({ t: Date.now(), kind: "drowsy", note: "Drowsiness detected" });
          triggerAlarm("drowsy", "😴 Aankhein band ho rahi hain — face wash karke aao, paani piyo!");
        }
      } else if (lookingDown) {
        s.lastEyesClosedStart = 0;
        if (s.status !== "writing" && s.status !== "phone") {
          s.status = "writing"; setStatus("writing");
        }
      } else {
        s.lastEyesClosedStart = 0;
        if (s.status !== "focused" && s.status !== "phone") {
          if (s.status === "away" || s.status === "people") {
            pushLog({ t: Date.now(), kind: "focus", note: "Back to desk" });
          }
          s.status = "focused";
          setStatus("focused");
        }
      }
    } else {
      if (now - s.lastFaceAt > AWAY_HOLD_MS && s.status !== "away") {
        s.status = "away";
        setStatus("away");
        pushLog({ t: Date.now(), kind: "away", note: "Left the desk" });
      }
    }
  }, [pushLog, triggerAlarm]);

  // Object detection loop (coco-ssd, ~every 800ms) — phone/book/laptop/keyboard/mouse
  const runPhoneDetect = useCallback(async () => {
    const model = cocoModelRef.current;
    const vid = videoRef.current;
    const s = stateRef.current;
    if (!model || !vid || vid.readyState < 2 || !s.running) return;
    try {
      const preds = await model.detect(vid, 10, 0.4);
      const classes = new Set<string>(preds.map((p: any) => p.class));
      s.detectedObjects = Array.from(classes);
      const now = performance.now();
      if (classes.has("book")) s.lastBookAt = now;
      if (classes.has("laptop")) s.lastLaptopAt = now;
      if (classes.has("keyboard")) s.lastKeyboardAt = now;
      if (classes.has("mouse")) s.lastMouseAt = now;
      // Occasionally log a snapshot of desk objects (once per minute at most)
      if (!s.lastAlarmAt.objSnap || now - s.lastAlarmAt.objSnap > 60_000) {
        const desk = ["book", "laptop", "keyboard", "mouse", "cup", "bottle"].filter(c => classes.has(c));
        if (desk.length) {
          s.lastAlarmAt.objSnap = now;
          addEvent({ t: Date.now(), kind: "object", note: "Desk objects", objects: desk }).catch(() => {});
        }
      }
      const phone = preds.find((p: any) => p.class === "cell phone");
      if (phone) {
        if (!s.phoneSince) s.phoneSince = performance.now();
        if (performance.now() - s.phoneSince > PHONE_HOLD_MS) {
          if (s.status !== "phone") {
            s.status = "phone"; setStatus("phone");
            pushLog({ t: Date.now(), kind: "phone", note: "Phone detected in frame" });
          }
          triggerAlarm("phone", "📵 Phone rakh do! Study time me phone allowed nahi.");
        }
      } else {
        s.phoneSince = 0;
      }
    } catch {}
  }, [pushLog, triggerAlarm]);

  // Animation / send-frames loop
  const tick = useCallback(() => {
    const loop = async () => {
      const vid = videoRef.current;
      const fm = faceMeshRef.current;
      const now = performance.now();
      const s = stateRef.current;

      // Accumulate seconds by status
      if (s.lastTick && s.running) {
        const dt = (now - s.lastTick) / 1000;
        if (s.status === "focused")      s.focusAcc += dt;
        else if (s.status === "reading") { s.focusAcc += dt; s.readingAcc += dt; }
        else if (s.status === "coding")  { s.focusAcc += dt; s.codingAcc += dt; }
        else if (s.status === "watching"){ s.focusAcc += dt; s.watchingAcc += dt; }
        else if (s.status === "writing") { s.focusAcc += dt; s.writingAcc += dt; }
        else if (s.status === "away")    s.awayAcc += dt;
        else if (s.status === "drowsy")  s.drowsyAcc += dt;
        else if (s.status === "phone")   s.phoneAcc += dt;
        else if (s.status === "people")  s.awayAcc += dt;
        else if (s.status === "idle")    s.idleAcc += dt;
        setFocusSec(Math.floor(s.focusAcc));
        setAwaySec(Math.floor(s.awayAcc));
        setDrowsySec(Math.floor(s.drowsyAcc));
        setPhoneSec(Math.floor(s.phoneAcc));
        setWritingSec(Math.floor(s.writingAcc));
        setReadingSec(Math.floor(s.readingAcc));
        setCodingSec(Math.floor(s.codingAcc));
        setWatchingSec(Math.floor(s.watchingAcc));
        setElapsed(Math.floor(s.focusAcc + s.awayAcc + s.drowsyAcc + s.phoneAcc + s.idleAcc));

        // Refine status: object-aware upgrade of "focused"/"writing" → reading/coding/watching
        const bookFresh    = now - s.lastBookAt    < 4000;
        const laptopFresh  = now - s.lastLaptopAt  < 4000;
        const kbFresh      = now - s.lastKeyboardAt < 4000;
        let refined: Status | null = null;
        if (s.status === "writing" && bookFresh) refined = "reading";
        else if (s.status === "focused" && (laptopFresh || kbFresh)) refined = "coding";
        else if (s.status === "focused" && !bookFresh && !laptopFresh && !kbFresh && !s.lookingDown) refined = "watching";
        if (refined && s.status !== refined) {
          s.status = refined; setStatus(refined);
        }
        if (s.status !== s.lastLogged && ["reading", "coding", "watching"].includes(s.status)) {
          s.lastLogged = s.status;
          logStatusEvent(s.status, s.status === "reading" ? "Reading (book detected)" : s.status === "coding" ? "Coding (laptop/keyboard detected)" : "Watching lecture");
        }

        // Daily rollup every 10s
        if (!s.lastRollupAt || now - s.lastRollupAt > 10_000) {
          s.lastRollupAt = now;
          const day = todayKey();
          const base = {
            day,
            studySecs: Math.floor(s.focusAcc + s.awayAcc + s.drowsyAcc + s.phoneAcc + s.idleAcc),
            focusSecs: Math.floor(s.focusAcc),
            readingSecs: Math.floor(s.readingAcc),
            writingSecs: Math.floor(s.writingAcc),
            codingSecs: Math.floor(s.codingAcc),
            watchingSecs: Math.floor(s.watchingAcc),
            phoneSecs: Math.floor(s.phoneAcc),
            awaySecs: Math.floor(s.awayAcc),
            drowsySecs: Math.floor(s.drowsyAcc),
            idleSecs: Math.floor(s.idleAcc),
            breakCount: 0,
            sessions: s.sessionsStartedToday,
          };
          getDay(day).then(prev => {
            const breakCount = Math.max(prev?.breakCount || 0, 0);
            const merged = { ...base, breakCount };
            const scored = scoreDay(merged);
            const roll: DayRollup = { ...merged, ...scored, summary: "", updatedAt: Date.now() };
            roll.summary = summarizeDay(roll);
            upsertDay(roll).catch(() => {});
          });
        }
      }
      s.lastTick = now;

      if (vid && vid.readyState >= 2 && fm && now - lastFrameRef.current > 120) {
        lastFrameRef.current = now;
        try { await fm.send({ image: vid }); } catch {}
      }
      if (now - lastCocoAt.current > 800) {
        lastCocoAt.current = now;
        runPhoneDetect();
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
  }, [runPhoneDetect]);

  useEffect(() => () => {
    stopCamera();
  }, [stopCamera]);

  const start = () => {
    if (!camOn) { toast.error("Turn the camera on first."); return; }
    stateRef.current.running = true;
    stateRef.current.lastFaceAt = performance.now();
    stateRef.current.lastTick = performance.now();
    stateRef.current.status = "focused";
    stateRef.current.sessionsStartedToday += 1;
    setStatus("focused");
    setRunning(true);
    pushLog({ t: Date.now(), kind: "focus", note: `Started ${goalMin}m session` });
  };
  const pause = () => {
    stateRef.current.running = false;
    setRunning(false);
    setBreakCount((c) => c + 1);
    pushLog({ t: Date.now(), kind: "break", note: "Manual break" });
    // Persist break in day rollup
    const day = todayKey();
    getDay(day).then(prev => {
      if (!prev) return;
      upsertDay({ ...prev, breakCount: (prev.breakCount || 0) + 1, updatedAt: Date.now() });
    });
  };
  const reset = () => {
    stateRef.current.running = false;
    stateRef.current.focusAcc = 0;
    stateRef.current.awayAcc = 0;
    stateRef.current.drowsyAcc = 0;
    stateRef.current.phoneAcc = 0;
    stateRef.current.writingAcc = 0;
    stateRef.current.readingAcc = 0;
    stateRef.current.codingAcc = 0;
    stateRef.current.watchingAcc = 0;
    stateRef.current.idleAcc = 0;
    stateRef.current.status = "idle";
    setRunning(false); setStatus("idle");
    setFocusSec(0); setAwaySec(0); setDrowsySec(0); setPhoneSec(0); setWritingSec(0);
    setReadingSec(0); setCodingSec(0); setWatchingSec(0); setElapsed(0); setBreakCount(0);
  };

  // Goal complete toast
  useEffect(() => {
    if (running && focusSec >= goalMin * 60) {
      toast.success(`🎯 ${goalMin}-min goal complete! Take a 5-min break, stretch, and hydrate.`);
      pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSec]);

  // Periodic hydration nudge every 20 min of focus
  useEffect(() => {
    if (running && focusSec > 0 && focusSec % 1200 === 0) {
      toast("💧 20-20-20 break: look 20 ft away for 20s and sip water.");
    }
  }, [focusSec, running]);

  const focusPct = elapsed > 0 ? Math.round((focusSec / elapsed) * 100) : 0;
  const advices = buildAdvice({ focusSec, awaySec, drowsySec, breakCount, goalMin });

  // Map current status → community-friendly label
  const communityStatus = (() => {
    if (!camOn) return "camoff";
    if (!running) return "break";
    return status;
  })();
  const liveStats: LiveStats = {
    status: communityStatus,
    studySecs: elapsed,
    focusScore: focusPct,
    phoneSecs: phoneSec,
    breakCount,
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/practice" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Back to Code Lab
          </Link>
          <div className="flex items-center gap-2">
            <TimerIcon className="w-4 h-4 text-primary" />
            <span className="font-display font-bold text-foreground">Focus Study</span>
            <Badge variant="outline" className="ml-2 text-[10px]">100% on-device</Badge>
          </div>
          <button
            onClick={() => setSirenOn(v => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            title={sirenOn ? "Siren on" : "Siren muted"}
          >
            {sirenOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">Siren {sirenOn ? "on" : "off"}</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="monitor" className="gap-1.5"><Eye className="w-3.5 h-3.5" /> Monitor</TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5"><BarChart3 className="w-3.5 h-3.5" /> Analytics</TabsTrigger>
            <TabsTrigger value="community" className="gap-1.5"><Users className="w-3.5 h-3.5" /> Community</TabsTrigger>
          </TabsList>

          <TabsContent value="monitor" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LEFT — Camera + Timer */}
        <section className="lg:col-span-2 space-y-4">
          <Card className="overflow-hidden border-border/50 bg-card/60 backdrop-blur">
            <div className="relative aspect-video bg-black">
              <video ref={videoRef} muted playsInline className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full scale-x-[-1] pointer-events-none" />
              {!camOn && (
                <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/10 via-transparent to-accent/10">
                  <div className="text-center px-6">
                    <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-primary/15 grid place-items-center">
                      <Camera className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-display text-xl font-semibold mb-1">Turn on your camera</h3>
                    <p className="text-sm text-muted-foreground max-w-md">
                      All activity — focus, reading, writing, coding, watching, phone, drowsiness — is analysed locally in your browser. No video ever leaves your device.
                    </p>
                  </div>
                </div>
              )}
              <div className="absolute top-3 left-3">
                <StatusPill status={status} />
              </div>
            </div>

            <div className="p-4 border-t border-border/40 flex flex-wrap items-center gap-2">
              {!camOn ? (
                <Button onClick={startCamera} disabled={loadingMp} className="gap-2">
                  <Camera className="w-4 h-4" />
                  {loadingMp ? "Loading tracker…" : "Enable camera"}
                </Button>
              ) : (
                <Button variant="outline" onClick={stopCamera} className="gap-2">
                  <CameraOff className="w-4 h-4" /> Stop camera
                </Button>
              )}
              {!running ? (
                <Button onClick={start} disabled={!camOn} className="gap-2 bg-gradient-to-r from-primary to-accent text-primary-foreground">
                  <Play className="w-4 h-4" /> Start session
                </Button>
              ) : (
                <Button variant="outline" onClick={pause} className="gap-2">
                  <Pause className="w-4 h-4" /> Take a break
                </Button>
              )}
              <Button variant="ghost" onClick={reset} className="gap-2 text-muted-foreground">
                <RotateCcw className="w-4 h-4" /> Reset
              </Button>
              <div className="ml-auto flex items-center gap-3 min-w-[220px]">
                <span className="text-xs text-muted-foreground shrink-0">Goal: {goalMin} min</span>
                <Slider min={5} max={120} step={5} value={[goalMin]} onValueChange={(v) => setGoalMin(v[0])} className="w-40" />
              </div>
            </div>
          </Card>

          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3">
            <Metric label="Focus" value={fmt(focusSec)} icon={Eye} tone="primary" />
            <Metric label="Reading" value={fmt(readingSec)} icon={BookOpen} tone="primary" />
            <Metric label="Writing" value={fmt(writingSec)} icon={PenLine} tone="primary" />
            <Metric label="Coding" value={fmt(codingSec)} icon={Code2} tone="primary" />
            <Metric label="Watching" value={fmt(watchingSec)} icon={Video} tone="primary" />
            <Metric label="Phone" value={fmt(phoneSec)} icon={Smartphone} tone="danger" />
            <Metric label="Drowsy" value={fmt(drowsySec)} icon={AlertTriangle} tone="danger" />
            <Metric label="Away" value={fmt(awaySec)} icon={EyeOff} tone="warning" />
          </div>

          {/* Focus Ring */}
          <Card className="p-5 border-border/50 bg-card/60 backdrop-blur">
            <div className="flex items-center gap-5">
              <FocusRing pct={focusPct} />
              <div className="min-w-0">
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Focus quality</div>
                <div className="text-3xl font-display font-bold text-foreground">{focusPct}%</div>
                <p className="text-sm text-muted-foreground mt-1">
                  Total session {fmt(elapsed)} · goal {goalMin} min.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* RIGHT — Advice + Log */}
        <aside className="space-y-4">
          <Card className="p-5 border-border/50 bg-card/60 backdrop-blur">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="font-display font-semibold">Coach tips</h3>
            </div>
            <ul className="space-y-2">
              {advices.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <a.icon className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <span className="text-muted-foreground">{a.text}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-border/50 bg-card/60 backdrop-blur">
            <div className="p-4 border-b border-border/40 flex items-center gap-2">
              <TimerIcon className="w-4 h-4 text-primary" />
              <h3 className="font-display font-semibold">Activity log</h3>
            </div>
            <div className="max-h-[420px] overflow-auto divide-y divide-border/30">
              <AnimatePresence initial={false}>
                {log.length === 0 && (
                  <p className="p-4 text-sm text-muted-foreground text-center">
                    Your activities will appear here.
                  </p>
                )}
                {log.map((e, i) => (
                  <motion.div
                    key={i + "-" + e.t}
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="p-3 flex items-start gap-3"
                  >
                    <LogIcon kind={e.kind} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-foreground">{e.note || labelForKind(e.kind)}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {new Date(e.t).toLocaleTimeString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Card>
        </aside>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-4">
            <AnalyticsPanel />
          </TabsContent>

          <TabsContent value="community" className="mt-4">
            <CommunityRoom live={liveStats} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatusPill({ status }: { status: Status }) {
  const map: Record<Status, { label: string; className: string; icon: any }> = {
    focused: { label: "Focused", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", icon: CheckCircle2 },
    writing: { label: "Writing", className: "bg-sky-500/15 text-sky-400 border-sky-500/30",             icon: PenLine },
    reading: { label: "Reading", className: "bg-sky-500/15 text-sky-400 border-sky-500/30",             icon: BookOpen },
    coding:  { label: "Coding",  className: "bg-violet-500/15 text-violet-400 border-violet-500/30",   icon: Code2 },
    watching:{ label: "Watching",className: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",   icon: Video },
    away:    { label: "Away",    className: "bg-amber-500/15 text-amber-400 border-amber-500/30",       icon: EyeOff },
    drowsy:  { label: "Drowsy",  className: "bg-rose-500/15 text-rose-400 border-rose-500/30",         icon: AlertTriangle },
    phone:   { label: "Phone",   className: "bg-rose-500/15 text-rose-400 border-rose-500/30",         icon: Smartphone },
    people:  { label: "Others",  className: "bg-rose-500/15 text-rose-400 border-rose-500/30",         icon: Users },
    idle:    { label: "Idle",    className: "bg-secondary/60 text-muted-foreground border-border/40",  icon: TimerIcon },
  };
  const { label, className, icon: Icon } = map[status];
  return (
    <div className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium backdrop-blur", className)}>
      <Icon className="w-3.5 h-3.5" /> {label}
    </div>
  );
}

function Metric({ label, value, icon: Icon, tone }: { label: string; value: string; icon: any; tone: "primary" | "warning" | "danger" | "muted" }) {
  const toneMap = {
    primary: "text-primary bg-primary/10",
    warning: "text-amber-400 bg-amber-500/10",
    danger: "text-rose-400 bg-rose-500/10",
    muted: "text-muted-foreground bg-secondary/60",
  } as const;
  return (
    <Card className="p-4 border-border/50 bg-card/60 backdrop-blur">
      <div className={cn("w-8 h-8 rounded-lg grid place-items-center mb-2", toneMap[tone])}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-display font-bold text-lg text-foreground tabular-nums">{value}</div>
    </Card>
  );
}

function FocusRing({ pct }: { pct: number }) {
  const size = 96, stroke = 10, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  return (
    <svg width={size} height={size} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="hsl(var(--border))" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2} cy={size / 2} r={r} stroke="url(#g)" strokeWidth={stroke} fill="none"
        strokeDasharray={`${dash} ${c - dash}`} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(var(--accent))" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function LogIcon({ kind }: { kind: LogEntry["kind"] }) {
  const map = {
    focus:  { Icon: CheckCircle2, cls: "bg-emerald-500/15 text-emerald-400" },
    writing:{ Icon: PenLine,      cls: "bg-sky-500/15 text-sky-400" },
    away:   { Icon: EyeOff,        cls: "bg-amber-500/15 text-amber-400" },
    drowsy: { Icon: AlertTriangle, cls: "bg-rose-500/15 text-rose-400" },
    phone:  { Icon: Smartphone,    cls: "bg-rose-500/15 text-rose-400" },
    people: { Icon: Users,         cls: "bg-rose-500/15 text-rose-400" },
    break:  { Icon: Coffee,        cls: "bg-primary/15 text-primary" },
    note:   { Icon: Sparkles,      cls: "bg-secondary text-muted-foreground" },
  } as const;
  const { Icon, cls } = map[kind];
  return <span className={cn("w-7 h-7 rounded-lg grid place-items-center shrink-0", cls)}><Icon className="w-4 h-4" /></span>;
}
function labelForKind(k: LogEntry["kind"]) {
  return ({ focus: "Focused", writing: "Writing / looking down", away: "Away from desk", drowsy: "Drowsiness", phone: "Phone in frame", people: "Third person detected", break: "Break", note: "Note" } as const)[k];
}

function buildAdvice({ focusSec, awaySec, drowsySec, breakCount, goalMin }: {
  focusSec: number; awaySec: number; drowsySec: number; breakCount: number; goalMin: number;
}) {
  const tips: { icon: any; text: string }[] = [];
  if (drowsySec > 20) tips.push({ icon: Droplet, text: "You looked drowsy. Splash cold water on your face and sip 200 ml of water before continuing." });
  if (awaySec > 180) tips.push({ icon: EyeOff, text: "You were away for a while. Try the Pomodoro rhythm — 25 min focus, 5 min break." });
  if (breakCount === 0 && focusSec > 25 * 60) tips.push({ icon: Coffee, text: "You haven't taken a break in 25+ min. Stand up, stretch your neck for 60 seconds." });
  if (focusSec > goalMin * 60 * 0.5) tips.push({ icon: Brain, text: "Halfway to your goal — repeat what you just learned out loud in one sentence to lock it in." });
  if (tips.length === 0) tips.push({ icon: Sparkles, text: "Start a session and I'll coach you in real time — hydration nudges every 20 min, drowsiness alerts, and posture reminders." });
  return tips.slice(0, 4);
}