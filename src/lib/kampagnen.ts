import { useCallback, useEffect, useState } from "react";

// Kampagnen-Datenbank: every campaign idea and every open piece of campaign
// work, stored by /api/kampagnen.php. Viewing is open; editing needs the same
// team password as the Videoplan and Prozesse, remembered under the same
// browser key so one unlock covers all three pages.

export type Status = "idee" | "geplant" | "in_arbeit" | "freigabe" | "live" | "erledigt" | "verworfen";
export type Priority = "hoch" | "mittel" | "niedrig";

export type Task = { id: string; text: string; done: boolean; owner: string; due: string };
export type EntryLink = { label: string; url: string };

/** The editable part of an entry, what "save" sends. Dates are YYYY-MM-DD or "". */
export type EntryContent = {
  title: string;
  status: Status;
  priority: Priority;
  brands: string[];
  channels: string[];
  tags: string[];
  goal: string;
  audience: string;
  owner: string;
  start: string;
  end: string;
  due: string;
  budget: number | null;
  description: string;
  nextStep: string;
  results: string;
  links: EntryLink[];
  tasks: Task[];
};

export type Entry = EntryContent & {
  id: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
  createdBy?: string;
};

export const STATUSES: { id: Status; label: string; hint: string; color: string; soft: string }[] = [
  { id: "idee", label: "Ideen", hint: "Gesammelt, noch nicht entschieden", color: "#ddb851", soft: "#fbf3dc" },
  { id: "geplant", label: "Geplant", hint: "Entschieden, noch nicht begonnen", color: "#3b6fd8", soft: "#e6eefb" },
  { id: "in_arbeit", label: "In Arbeit", hint: "Konzept, Creatives, Setup", color: "#f97768", soft: "#feeae7" },
  { id: "freigabe", label: "Freigabe", hint: "Wartet auf Abnahme", color: "#8b5cf6", soft: "#efe9fe" },
  { id: "live", label: "Live", hint: "Läuft gerade", color: "#1f8a5a", soft: "#e3f2ea" },
  { id: "erledigt", label: "Erledigt", hint: "Abgeschlossen und ausgewertet", color: "#141a46", soft: "#e8e9f0" },
  { id: "verworfen", label: "Verworfen", hint: "Bewusst nicht umgesetzt", color: "#8a8fa6", soft: "#f0f1f5" },
];

export const statusMeta = (s: Status) => STATUSES.find((x) => x.id === s) ?? STATUSES[0];

/** Statuses that count as open work. */
export const OPEN_STATUSES: Status[] = ["geplant", "in_arbeit", "freigabe"];

export const PRIORITIES: { id: Priority; label: string; color: string }[] = [
  { id: "hoch", label: "Hoch", color: "#b8402f" },
  { id: "mittel", label: "Mittel", color: "#c6a248" },
  { id: "niedrig", label: "Niedrig", color: "#8a8fa6" },
];

export const priorityMeta = (p: Priority) => PRIORITIES.find((x) => x.id === p) ?? PRIORITIES[1];

/** Suggestions only; any other brand, channel or tag can be typed in. */
export const BRAND_SUGGESTIONS = [
  "GIG",
  "Hanseatische Wohnungsgenossenschaft",
  "Hansea Invest",
  "Hansea Grow",
  "Hansea Living",
  "Hansea Home",
  "kapitalanlagevertrieb.de",
  "ImmoMarketer",
];

export const CHANNEL_SUGGESTIONS = [
  "Meta Ads",
  "Instagram organisch",
  "LinkedIn",
  "Google Ads",
  "YouTube",
  "TikTok",
  "Taboola",
  "E-Mail / Newsletter",
  "Landingpage",
  "Video",
  "Print",
  "Event",
  "PR / Presse",
];

export const emptyEntry = (status: Status = "idee"): EntryContent => ({
  title: "",
  status,
  priority: "mittel",
  brands: [],
  channels: [],
  tags: [],
  goal: "",
  audience: "",
  owner: "",
  start: "",
  end: "",
  due: "",
  budget: null,
  description: "",
  nextStep: "",
  results: "",
  links: [],
  tasks: [],
});

/** The editable fields of a stored entry. */
export const contentOf = (e: Entry): EntryContent => ({
  title: e.title,
  status: e.status,
  priority: e.priority,
  brands: e.brands ?? [],
  channels: e.channels ?? [],
  tags: e.tags ?? [],
  goal: e.goal ?? "",
  audience: e.audience ?? "",
  owner: e.owner ?? "",
  start: e.start ?? "",
  end: e.end ?? "",
  due: e.due ?? "",
  budget: e.budget ?? null,
  description: e.description ?? "",
  nextStep: e.nextStep ?? "",
  results: e.results ?? "",
  links: e.links ?? [],
  tasks: e.tasks ?? [],
});

export const newTaskId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// ---------- dates ----------

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Open and past its due date. */
export const isOverdue = (e: Entry) =>
  !!e.due && e.due < todayIso() && e.status !== "erledigt" && e.status !== "verworfen" && e.status !== "live";

export const fmtDate = (iso: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
};

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const fmtEuro = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// ---------- API ----------

const API = "/api/kampagnen.php";
const PASS_KEY = "gig-videoplan-pass";
const NAME_KEY = "gig-videoplan-name";

export class LockedError extends Error {}
/** Save rejected because a colleague saved first; carries their version. */
export class ConflictError extends Error {
  entry: Entry;
  constructor(message: string, entry: Entry) {
    super(message);
    this.entry = entry;
  }
}

const listeners = new Set<(p: string) => void>();
let editPassword = (() => {
  try {
    return localStorage.getItem(PASS_KEY) ?? "";
  } catch {
    return "";
  }
})();

function setEditPassword(next: string) {
  editPassword = next;
  try {
    if (next) localStorage.setItem(PASS_KEY, next);
    else localStorage.removeItem(PASS_KEY);
  } catch {
    // Not remembered: the visitor unlocks again next time.
  }
  listeners.forEach((l) => l(next));
}

async function call<T>(body?: unknown, password?: string): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (password) headers["X-Edit-Password"] = password;
  const res = await fetch(API, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ error: "Server nicht erreichbar." }));
  if (res.status === 403) {
    if (password && password === editPassword) setEditPassword("");
    throw new LockedError(data.error ?? "Zum Bearbeiten bitte das Team-Passwort eingeben.");
  }
  if (res.status === 409 && data.entry) throw new ConflictError(data.error, data.entry as Entry);
  if (!res.ok || data.error) throw new Error(data.error ?? `Fehler ${res.status}`);
  return data as T;
}

const edit = <T,>(body: unknown) => call<T>(body, editPassword);

export const api = {
  list: () => call<{ entries: Entry[]; editingConfigured: boolean }>(),
  create: (entry: EntryContent, author: string) => edit<{ entry: Entry }>({ action: "create", entry, author }),
  save: (id: string, version: number, entry: EntryContent, author: string) =>
    edit<{ entry: Entry }>({ action: "save", id, version, entry, author }),
  remove: (id: string, author: string) => edit<{ ok: true }>({ action: "delete", id, author }),
};

/** Whether this browser holds the team password, plus unlock/lock actions. */
export function useEditAccess() {
  const [pass, setPass] = useState(editPassword);
  useEffect(() => {
    listeners.add(setPass);
    return () => {
      listeners.delete(setPass);
    };
  }, []);
  const unlock = useCallback(async (password: string) => {
    await call({ action: "unlock" }, password);
    setEditPassword(password);
  }, []);
  const lock = useCallback(() => setEditPassword(""), []);
  return { canEdit: pass !== "", unlock, lock };
}

/** The visitor's name (shared with the Videoplan), used as author of changes. */
const nameListeners = new Set<(n: string) => void>();
let authorName = (() => {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
})();

export function useAuthorName(): [string, (name: string) => void] {
  const [name, setName] = useState(authorName);
  useEffect(() => {
    nameListeners.add(setName);
    return () => {
      nameListeners.delete(setName);
    };
  }, []);
  const save = useCallback((next: string) => {
    authorName = next;
    try {
      localStorage.setItem(NAME_KEY, next);
    } catch {
      // Not remembered in private mode.
    }
    nameListeners.forEach((l) => l(next));
  }, []);
  return [name, save];
}
