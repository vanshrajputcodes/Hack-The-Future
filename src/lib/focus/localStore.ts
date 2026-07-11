// Local-only analytics store for Focus Mode. All data lives in IndexedDB on the user's device.
// No raw video, no camera frames, no server upload.

const DB_NAME = "htf-focus";
const DB_VERSION = 1;
const STORE_EVENTS = "events";
const STORE_DAYS = "days";

export type EventKind =
  | "focus" | "reading" | "writing" | "coding" | "watching"
  | "phone" | "people" | "drowsy" | "away" | "idle" | "break" | "note"
  | "object";

export interface FocusEvent {
  id?: number;
  t: number;            // epoch ms
  day: string;          // YYYY-MM-DD
  kind: EventKind;
  seconds?: number;     // duration attached to this event (optional)
  note?: string;
  objects?: string[];   // detected object classes when kind === 'object'
}

export interface DayRollup {
  day: string;                          // YYYY-MM-DD (PK)
  studySecs: number;                    // total session seconds
  focusSecs: number;
  readingSecs: number;
  writingSecs: number;
  codingSecs: number;
  watchingSecs: number;
  phoneSecs: number;
  awaySecs: number;
  drowsySecs: number;
  idleSecs: number;
  breakCount: number;
  sessions: number;
  focusScore: number;                   // 0-100
  productivityScore: number;            // 0-100
  summary?: string;                     // AI-style local summary
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_EVENTS)) {
        const s = db.createObjectStore(STORE_EVENTS, { keyPath: "id", autoIncrement: true });
        s.createIndex("day", "day");
        s.createIndex("t", "t");
      }
      if (!db.objectStoreNames.contains(STORE_DAYS)) {
        db.createObjectStore(STORE_DAYS, { keyPath: "day" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function addEvent(evt: Omit<FocusEvent, "id" | "day"> & { day?: string }): Promise<void> {
  const db = await openDB();
  const day = evt.day ?? todayKey(new Date(evt.t));
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_EVENTS, "readwrite");
    tx.objectStore(STORE_EVENTS).add({ ...evt, day });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getEventsForDay(day: string): Promise<FocusEvent[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_EVENTS, "readonly");
    const idx = tx.objectStore(STORE_EVENTS).index("day");
    const req = idx.getAll(IDBKeyRange.only(day));
    req.onsuccess = () => resolve((req.result as FocusEvent[]).sort((a, b) => b.t - a.t));
    req.onerror = () => reject(req.error);
  });
}

export async function getRecentEvents(limit = 200): Promise<FocusEvent[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_EVENTS, "readonly");
    const req = tx.objectStore(STORE_EVENTS).index("t").openCursor(null, "prev");
    const out: FocusEvent[] = [];
    req.onsuccess = () => {
      const c = req.result;
      if (c && out.length < limit) { out.push(c.value); c.continue(); } else resolve(out);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function upsertDay(rollup: DayRollup): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DAYS, "readwrite");
    tx.objectStore(STORE_DAYS).put({ ...rollup, updatedAt: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getDay(day: string): Promise<DayRollup | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DAYS, "readonly");
    const req = tx.objectStore(STORE_DAYS).get(day);
    req.onsuccess = () => resolve((req.result as DayRollup) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function getLastNDays(n = 30): Promise<DayRollup[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DAYS, "readonly");
    const req = tx.objectStore(STORE_DAYS).getAll();
    req.onsuccess = () => {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - (n - 1));
      const cut = todayKey(cutoff);
      const rows = (req.result as DayRollup[]).filter(r => r.day >= cut).sort((a, b) => a.day.localeCompare(b.day));
      resolve(rows);
    };
    req.onerror = () => reject(req.error);
  });
}

export function computeStreak(rows: DayRollup[]): number {
  if (!rows.length) return 0;
  const set = new Set(rows.filter(r => r.studySecs >= 300).map(r => r.day));
  let streak = 0;
  const d = new Date();
  for (;;) {
    const k = todayKey(d);
    if (set.has(k)) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
}

export function scoreDay(r: Omit<DayRollup, "focusScore" | "productivityScore" | "summary" | "updatedAt">): { focusScore: number; productivityScore: number } {
  const total = Math.max(1, r.studySecs);
  const productive = r.focusSecs + r.readingSecs + r.writingSecs + r.codingSecs + r.watchingSecs;
  const focusScore = Math.max(0, Math.min(100, Math.round((productive / total) * 100)));
  const penalty = Math.min(35, Math.round((r.phoneSecs / total) * 60) + Math.round((r.drowsySecs / total) * 40));
  const productivityScore = Math.max(0, Math.min(100, focusScore - penalty + Math.min(10, r.breakCount * 2)));
  return { focusScore, productivityScore };
}

export function summarizeDay(r: DayRollup): string {
  const mins = (s: number) => Math.round(s / 60);
  const bits: string[] = [];
  bits.push(`${mins(r.studySecs)} min studied across ${r.sessions} session${r.sessions === 1 ? "" : "s"}.`);
  if (r.codingSecs > 60) bits.push(`Coded ${mins(r.codingSecs)} min.`);
  if (r.readingSecs > 60) bits.push(`Read ${mins(r.readingSecs)} min.`);
  if (r.writingSecs > 60) bits.push(`Wrote ${mins(r.writingSecs)} min.`);
  if (r.watchingSecs > 60) bits.push(`Watched ${mins(r.watchingSecs)} min of lectures.`);
  if (r.phoneSecs > 30) bits.push(`⚠️ Phone was in frame ${mins(r.phoneSecs)} min — try leaving it in another room.`);
  if (r.drowsySecs > 20) bits.push(`Drowsiness ${mins(r.drowsySecs)} min — sleep earlier tonight.`);
  if (r.awaySecs > 300) bits.push(`Away ${mins(r.awaySecs)} min — plan breaks in advance.`);
  bits.push(`Focus score ${r.focusScore}/100, productivity ${r.productivityScore}/100.`);
  return bits.join(" ");
}

export async function exportAllJSON(): Promise<string> {
  const [events, days] = await Promise.all([getRecentEvents(10000), getLastNDays(365)]);
  return JSON.stringify({ exportedAt: Date.now(), events, days }, null, 2);
}

export async function wipeAllLocal(): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_EVENTS, STORE_DAYS], "readwrite");
    tx.objectStore(STORE_EVENTS).clear();
    tx.objectStore(STORE_DAYS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}