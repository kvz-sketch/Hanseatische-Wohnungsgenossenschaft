import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "../router";
import { RoofIcon } from "../components/brandbook/RoofIcon";
import {
  BRAND_SUGGESTIONS,
  CHANNEL_SUGGESTIONS,
  ConflictError,
  LockedError,
  OPEN_STATUSES,
  PRIORITIES,
  STATUSES,
  api,
  contentOf,
  emptyEntry,
  fmtDate,
  fmtDateTime,
  fmtEuro,
  isOverdue,
  newTaskId,
  priorityMeta,
  statusMeta,
  useAuthorName,
  useEditAccess,
  type Entry,
  type EntryContent,
  type Priority,
  type Status,
} from "../lib/kampagnen";

// Kampagnen-Datenbank (/dashboard/kampagnen): every campaign idea and every
// open piece of campaign work in one place, as a status board or a list.
// Anyone can view; adding and editing needs the team password.

const inputCls =
  "w-full rounded-md border border-navy/15 bg-white px-3 py-2 text-[13px] text-navy placeholder:text-fog focus:border-navy focus:outline-none";
const labelCls = "mb-1 block text-[10px] font-bold uppercase tracking-[0.1em] text-muted";

function Header() {
  return (
    <header className="border-b border-navy/8 bg-white">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link to="/dashboard/kampagnen" className="flex min-w-0 items-center gap-2.5">
          <RoofIcon color="#141A46" className="h-6 w-6 shrink-0" />
          <span className="subheading truncate text-[13.5px] leading-none text-navy">Kampagnen-Datenbank</span>
        </Link>
        <Link to="/dashboard" className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted transition-colors hover:text-koralle">
          ← Dashboard
        </Link>
      </div>
    </header>
  );
}

/** Team password field, or the "editing unlocked" state with the author's name. */
function EditBar({ hint }: { hint?: string | null }) {
  const { canEdit, unlock, lock } = useEditAccess();
  const [author, setAuthor] = useAuthorName();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (canEdit) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-[#1f8a5a]/25 bg-[#1f8a5a]/[0.07] px-4 py-2.5">
        <span className="text-[12.5px] font-semibold text-[#1f6a46]">🔓 Bearbeitungsmodus</span>
        <label className="flex items-center gap-2 text-[12px] text-ink">
          Dein Name
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="für die Änderungshistorie"
            maxLength={80}
            className="w-44 rounded-md border border-navy/15 bg-white px-2.5 py-1 text-[12.5px] text-navy placeholder:text-fog focus:border-navy focus:outline-none"
          />
        </label>
        <button type="button" onClick={lock} className="ml-auto text-[11px] font-bold uppercase tracking-[0.06em] text-muted hover:text-navy">
          Sperren
        </button>
      </div>
    );
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError(null);
    try {
      await unlock(password);
      setPassword("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={submit}
      className={`flex flex-wrap items-center gap-3 rounded-md border px-4 py-2.5 ${hint ? "border-koralle/40 bg-koralle/[0.07]" : "border-navy/10 bg-white"}`}
    >
      <span className="flex-1 basis-[240px] text-[12.5px] text-ink">
        <span className="font-bold text-navy">🔒 Ansichtsmodus.</span>{" "}
        {hint ?? "Ansehen kann jede:r. Zum Eintragen und Bearbeiten das Team-Passwort eingeben (dasselbe wie im Videoplan)."}
      </span>
      <input
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Team-Passwort"
        className="w-44 rounded-md border border-navy/15 px-3 py-1.5 text-[12.5px] text-navy placeholder:text-fog focus:border-navy focus:outline-none"
      />
      <button
        type="submit"
        disabled={busy || !password}
        className="rounded-md bg-navy px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-white hover:bg-navy-light disabled:opacity-50"
      >
        {busy ? "Prüft …" : "Entsperren"}
      </button>
      {error && <span className="w-full text-[11.5px] font-semibold text-[#b8402f]">{error}</span>}
    </form>
  );
}

// ---------- small pieces ----------

function Chip({ children, color, soft }: { children: ReactNode; color?: string; soft?: string }) {
  return (
    <span
      className="inline-flex items-center rounded-[2px] px-1.5 py-0.5 text-[10.5px] font-bold leading-tight"
      style={{ color: color ?? "#141a46", background: soft ?? "rgba(20,26,70,0.06)" }}
    >
      {children}
    </span>
  );
}

function StatusPill({ status }: { status: Status }) {
  const m = statusMeta(status);
  return (
    <Chip color={m.color === "#ddb851" ? "#8a6d17" : m.color} soft={m.soft}>
      {m.id === "idee" ? "Idee" : m.label}
    </Chip>
  );
}

function PriorityDot({ priority }: { priority: Priority }) {
  const m = priorityMeta(priority);
  return (
    <span className="inline-flex items-center gap-1 text-[10.5px] font-bold" style={{ color: m.color }} title={`Priorität: ${m.label}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />
      {m.label}
    </span>
  );
}

/** Chips plus a free-text input with suggestions; Enter or comma adds. */
function LabelInput({
  value,
  onChange,
  suggestions,
  placeholder,
  listId,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  suggestions: string[];
  placeholder: string;
  listId: string;
}) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const v = raw.trim().replace(/,$/, "").trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setDraft("");
  };
  const open = suggestions.filter((s) => !value.includes(s));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-navy/15 bg-white px-2 py-1.5 focus-within:border-navy">
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-[2px] bg-navy/[0.07] px-2 py-0.5 text-[12px] font-semibold text-navy">
            {v}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} className="text-muted hover:text-koralle" aria-label={`${v} entfernen`}>
              ×
            </button>
          </span>
        ))}
        <input
          list={listId}
          value={draft}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) add(v);
            else if (suggestions.includes(v)) add(v);
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => draft && add(draft)}
          placeholder={value.length ? "" : placeholder}
          className="min-w-[120px] flex-1 border-0 bg-transparent px-1 py-0.5 text-[13px] text-navy placeholder:text-fog focus:outline-none"
        />
        <datalist id={listId}>
          {open.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>
    </div>
  );
}

// ---------- entry dialog ----------

function EntryDialog({
  entry,
  initial,
  owners,
  onClose,
  onSaved,
  onDeleted,
}: {
  entry: Entry | null;
  initial: EntryContent;
  owners: string[];
  onClose: () => void;
  onSaved: (e: Entry) => void;
  onDeleted: (id: string) => void;
}) {
  const { canEdit } = useEditAccess();
  const [author] = useAuthorName();
  const [form, setForm] = useState<EntryContent>(initial);
  const [base, setBase] = useState<Entry | null>(entry);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newTask, setNewTask] = useState("");
  const readOnly = !canEdit;

  const set = <K extends keyof EntryContent>(key: K, value: EntryContent[K]) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    setBusy(true);
    setError(null);
    try {
      const pendingTask = newTask.trim();
      const content: EntryContent = {
        ...form,
        title: form.title.trim(),
        tasks: pendingTask ? [...form.tasks, { id: newTaskId(), text: pendingTask, done: false, owner: "", due: "" }] : form.tasks,
        links: form.links.filter((l) => l.url.trim()),
      };
      const res = base ? await api.save(base.id, base.version, content, author) : await api.create(content, author);
      onSaved(res.entry);
    } catch (err) {
      if (err instanceof ConflictError) {
        setBase(err.entry);
        setError(
          `${err.message} Deine Änderungen sind noch im Formular. „Speichern“ überschreibt die Version von ${err.entry.updatedBy || "einer Kollegin / einem Kollegen"}; „Abbrechen“ verwirft deine.`,
        );
      } else {
        setError((err as Error).message);
      }
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!base || !window.confirm(`„${base.title}“ wirklich löschen?`)) return;
    setBusy(true);
    try {
      await api.remove(base.id, author);
      onDeleted(base.id);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const doneCount = form.tasks.filter((t) => t.done).length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy/50 p-4 sm:py-10" onMouseDown={onClose}>
      <form onSubmit={submit} onMouseDown={(e) => e.stopPropagation()} className="w-full max-w-[860px] rounded-lg bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-navy/8 px-6 py-5">
          <div className="min-w-0 flex-1">
            <span className={labelCls}>{base ? "Eintrag" : form.status === "idee" ? "Neue Idee" : "Neuer Eintrag"}</span>
            <input
              autoFocus={!base}
              required
              maxLength={160}
              readOnly={readOnly}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="z. B. Weihnachtsaktion Hansea Invest – Meta Ads"
              className="font-serif-display w-full border-0 bg-transparent p-0 text-[24px] text-navy placeholder:text-fog focus:outline-none"
            />
          </div>
          <button type="button" onClick={onClose} className="text-[22px] leading-none text-muted hover:text-navy" aria-label="Schließen">
            ×
          </button>
        </div>

        <fieldset disabled={readOnly || busy} className="grid grid-cols-1 gap-x-5 gap-y-4 px-6 py-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <span className={labelCls}>Status</span>
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => set("status", s.id)}
                  className={`rounded-md border px-3 py-1.5 text-[12px] font-bold transition-colors ${
                    form.status === s.id ? "text-white" : "border-navy/12 text-navy/70 hover:border-navy/40"
                  }`}
                  style={form.status === s.id ? { background: s.color, borderColor: s.color } : undefined}
                >
                  {s.id === "idee" ? "Idee" : s.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className={labelCls}>Priorität</span>
            <select value={form.priority} onChange={(e) => set("priority", e.target.value as Priority)} className={inputCls}>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelCls}>Verantwortlich</span>
            <input list="kdb-owners" maxLength={80} value={form.owner} onChange={(e) => set("owner", e.target.value)} placeholder="Name" className={inputCls} />
            <datalist id="kdb-owners">
              {owners.map((o) => (
                <option key={o} value={o} />
              ))}
            </datalist>
          </label>

          <div>
            <span className={labelCls}>Marke(n)</span>
            <LabelInput listId="kdb-brands" value={form.brands} onChange={(v) => set("brands", v)} suggestions={BRAND_SUGGESTIONS} placeholder="Marke wählen oder eintippen" />
          </div>
          <div>
            <span className={labelCls}>Kanäle</span>
            <LabelInput listId="kdb-channels" value={form.channels} onChange={(v) => set("channels", v)} suggestions={CHANNEL_SUGGESTIONS} placeholder="Kanal wählen oder eintippen" />
          </div>

          <label className="block">
            <span className={labelCls}>Ziel</span>
            <input maxLength={200} value={form.goal} onChange={(e) => set("goal", e.target.value)} placeholder="z. B. 40 qualifizierte Leads, Bekanntheit" className={inputCls} />
          </label>
          <label className="block">
            <span className={labelCls}>Zielgruppe</span>
            <input maxLength={200} value={form.audience} onChange={(e) => set("audience", e.target.value)} placeholder="z. B. Angestellte ab 3.000 € netto" className={inputCls} />
          </label>

          <div className="grid grid-cols-2 gap-3 md:col-span-2 md:grid-cols-4">
            <label className="block">
              <span className={labelCls}>Fällig bis</span>
              <input type="date" value={form.due} onChange={(e) => set("due", e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className={labelCls}>Start</span>
              <input type="date" value={form.start} onChange={(e) => set("start", e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className={labelCls}>Ende</span>
              <input type="date" value={form.end} onChange={(e) => set("end", e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className={labelCls}>Budget (€)</span>
              <input
                type="number"
                min={0}
                step={50}
                value={form.budget ?? ""}
                onChange={(e) => set("budget", e.target.value === "" ? null : Number(e.target.value))}
                placeholder="optional"
                className={inputCls}
              />
            </label>
          </div>

          <label className="block md:col-span-2">
            <span className={labelCls}>Beschreibung / Idee</span>
            <textarea
              maxLength={8000}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Worum geht es? Kernbotschaft, Angebot, Hook, Inspiration …"
              className={`${inputCls} min-h-[110px]`}
            />
          </label>

          <label className="block md:col-span-2">
            <span className={labelCls}>Nächster Schritt</span>
            <input maxLength={300} value={form.nextStep} onChange={(e) => set("nextStep", e.target.value)} placeholder="Was muss als Nächstes passieren?" className={inputCls} />
          </label>

          <div className="md:col-span-2">
            <span className={labelCls}>
              To-dos {form.tasks.length > 0 && `· ${doneCount}/${form.tasks.length} erledigt`}
            </span>
            <div className="space-y-1.5">
              {form.tasks.map((t, i) => (
                <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-md border border-navy/10 px-2.5 py-1.5">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={(e) => set("tasks", form.tasks.map((x, j) => (j === i ? { ...x, done: e.target.checked } : x)))}
                    className="h-4 w-4 accent-[#1f8a5a]"
                  />
                  <input
                    value={t.text}
                    maxLength={300}
                    onChange={(e) => set("tasks", form.tasks.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                    className={`min-w-[160px] flex-1 border-0 bg-transparent text-[13px] focus:outline-none ${t.done ? "text-muted line-through" : "text-navy"}`}
                  />
                  <input
                    list="kdb-owners"
                    value={t.owner}
                    maxLength={80}
                    placeholder="Wer?"
                    onChange={(e) => set("tasks", form.tasks.map((x, j) => (j === i ? { ...x, owner: e.target.value } : x)))}
                    className="w-28 rounded border border-navy/10 px-2 py-0.5 text-[12px] text-navy placeholder:text-fog focus:border-navy focus:outline-none"
                  />
                  <input
                    type="date"
                    value={t.due}
                    onChange={(e) => set("tasks", form.tasks.map((x, j) => (j === i ? { ...x, due: e.target.value } : x)))}
                    className="rounded border border-navy/10 px-2 py-0.5 text-[12px] text-navy focus:border-navy focus:outline-none"
                  />
                  <button type="button" onClick={() => set("tasks", form.tasks.filter((_, j) => j !== i))} className="px-1 text-muted hover:text-koralle" aria-label="To-do entfernen">
                    ×
                  </button>
                </div>
              ))}
              {!readOnly && (
                <input
                  value={newTask}
                  maxLength={300}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (newTask.trim()) {
                        set("tasks", [...form.tasks, { id: newTaskId(), text: newTask.trim(), done: false, owner: "", due: "" }]);
                        setNewTask("");
                      }
                    }
                  }}
                  placeholder="+ To-do hinzufügen (Enter)"
                  className={inputCls}
                />
              )}
            </div>
          </div>

          <div className="md:col-span-2">
            <span className={labelCls}>Links (Briefing, Creatives, Drive, Landingpage …)</span>
            <div className="space-y-1.5">
              {form.links.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={l.label}
                    maxLength={120}
                    placeholder="Bezeichnung"
                    onChange={(e) => set("links", form.links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                    className={`${inputCls} w-1/3`}
                  />
                  <input
                    type="url"
                    value={l.url}
                    placeholder="https://…"
                    onChange={(e) => set("links", form.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                    className={inputCls}
                  />
                  {readOnly && l.url ? (
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="self-center whitespace-nowrap text-[12px] font-bold text-koralle">
                      Öffnen ↗
                    </a>
                  ) : (
                    <button type="button" onClick={() => set("links", form.links.filter((_, j) => j !== i))} className="px-1 text-muted hover:text-koralle" aria-label="Link entfernen">
                      ×
                    </button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <button type="button" onClick={() => set("links", [...form.links, { label: "", url: "" }])} className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-navy hover:text-koralle">
                  + Link hinzufügen
                </button>
              )}
            </div>
          </div>

          <div>
            <span className={labelCls}>Schlagworte</span>
            <LabelInput listId="kdb-tags" value={form.tags} onChange={(v) => set("tags", v)} suggestions={[]} placeholder="z. B. Weihnachten, Testimonial" />
          </div>
          <label className="block">
            <span className={labelCls}>Ergebnisse / Learnings</span>
            <textarea
              maxLength={4000}
              value={form.results}
              onChange={(e) => set("results", e.target.value)}
              placeholder="Was hat funktioniert, was nicht? Zahlen, CPL …"
              className={`${inputCls} min-h-[42px]`}
            />
          </label>
        </fieldset>

        {base && (
          <p className="px-6 text-[11px] text-muted">
            Angelegt {fmtDateTime(base.createdAt)}
            {base.createdBy ? ` von ${base.createdBy}` : ""} · zuletzt geändert {fmtDateTime(base.updatedAt)}
            {base.updatedBy ? ` von ${base.updatedBy}` : ""}
          </p>
        )}
        {error && <p className="mx-6 mt-3 rounded-md bg-koralle/10 px-3 py-2 text-[12.5px] font-semibold text-[#b8402f]">{error}</p>}
        {readOnly && (
          <p className="mx-6 mt-3 rounded-md bg-navy/[0.05] px-3 py-2 text-[12.5px] text-ink">
            Nur Ansicht. Zum Bearbeiten oben auf der Seite das Team-Passwort eingeben.
          </p>
        )}

        <div className="mt-4 flex items-center gap-3 border-t border-navy/8 px-6 py-4">
          {base && !readOnly && (
            <button type="button" onClick={remove} disabled={busy} className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#b8402f] hover:underline disabled:opacity-50">
              Löschen
            </button>
          )}
          <div className="ml-auto flex gap-3">
            <button type="button" onClick={onClose} className="rounded-md px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted hover:text-navy">
              {readOnly ? "Schließen" : "Abbrechen"}
            </button>
            {!readOnly && (
              <button
                type="submit"
                disabled={busy || !form.title.trim()}
                className="rounded-md bg-koralle px-5 py-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-white hover:brightness-95 disabled:opacity-50"
              >
                {busy ? "Speichert …" : base ? "Speichern" : "Anlegen"}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

// ---------- board ----------

function EntryCard({ entry, onOpen, draggable, onDragStart }: { entry: Entry; onOpen: () => void; draggable: boolean; onDragStart: () => void }) {
  const overdue = isOverdue(entry);
  const tasks = entry.tasks ?? [];
  const done = tasks.filter((t) => t.done).length;
  return (
    <button
      type="button"
      onClick={onOpen}
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", entry.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      className={`block w-full rounded-md border bg-white p-3 text-left shadow-[0_1px_4px_rgba(20,26,70,0.06)] transition-shadow hover:shadow-[0_6px_18px_rgba(20,26,70,0.12)] ${
        overdue ? "border-[#b8402f]/40" : "border-navy/10"
      } ${draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13.5px] font-bold leading-snug text-navy">{entry.title}</span>
        <PriorityDot priority={entry.priority} />
      </div>
      {entry.description && <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-muted">{entry.description}</p>}
      {(entry.brands.length > 0 || entry.channels.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {entry.brands.map((b) => (
            <Chip key={b} color="#8a6d17" soft="#fbf3dc">
              {b}
            </Chip>
          ))}
          {entry.channels.map((c) => (
            <Chip key={c}>{c}</Chip>
          ))}
        </div>
      )}
      {entry.nextStep && (
        <p className="mt-2 text-[11.5px] leading-snug text-ink">
          <span className="font-bold text-navy">→ </span>
          {entry.nextStep}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
        {entry.owner && <span>👤 {entry.owner}</span>}
        {entry.due && <span className={overdue ? "font-bold text-[#b8402f]" : ""}>📅 {fmtDate(entry.due)}{overdue ? " · überfällig" : ""}</span>}
        {tasks.length > 0 && (
          <span className={done === tasks.length ? "text-[#1f8a5a]" : ""}>
            ☑ {done}/{tasks.length}
          </span>
        )}
      </div>
    </button>
  );
}

function QuickAdd({ status, onAdd }: { status: Status; onAdd: (title: string, status: Status) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await onAdd(title.trim(), status);
      setTitle("");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={busy}
        maxLength={160}
        placeholder={status === "idee" ? "+ Idee schnell notieren (Enter)" : "+ Eintrag (Enter)"}
        className="w-full rounded-md border border-dashed border-navy/20 bg-white/70 px-3 py-2 text-[12.5px] text-navy placeholder:text-muted/80 focus:border-navy focus:bg-white focus:outline-none"
      />
    </form>
  );
}

function BoardView({
  entries,
  statuses,
  canEdit,
  onOpen,
  onMove,
  onQuickAdd,
}: {
  entries: Entry[];
  statuses: Status[];
  canEdit: boolean;
  onOpen: (e: Entry) => void;
  onMove: (id: string, status: Status) => void;
  onQuickAdd: (title: string, status: Status) => Promise<void>;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Status | null>(null);
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
      <div className="flex min-w-max gap-4">
        {statuses.map((sid) => {
          const s = statusMeta(sid);
          const col = entries.filter((e) => e.status === sid);
          return (
            <div
              key={sid}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                setOver(sid);
              }}
              onDragLeave={() => setOver((o) => (o === sid ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain") || dragId;
                setOver(null);
                setDragId(null);
                if (id) onMove(id, sid);
              }}
              className={`flex w-[290px] shrink-0 flex-col rounded-lg p-2.5 transition-colors ${over === sid ? "ring-2 ring-navy/30" : ""}`}
              style={{ background: s.soft }}
            >
              <div className="mb-2.5 flex items-center justify-between px-1">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                    <span className="text-[13px] font-bold text-navy">{s.label}</span>
                    <span className="rounded-full bg-white/80 px-2 text-[11px] font-bold text-muted">{col.length}</span>
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-muted">{s.hint}</div>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {canEdit && (sid === "idee" || sid === "geplant") && <QuickAdd status={sid} onAdd={onQuickAdd} />}
                {col.map((e) => (
                  <EntryCard key={e.id} entry={e} onOpen={() => onOpen(e)} draggable={canEdit} onDragStart={() => setDragId(e.id)} />
                ))}
                {col.length === 0 && <div className="rounded-md border border-dashed border-navy/10 px-3 py-6 text-center text-[11.5px] text-muted">Keine Einträge</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- list ----------

type SortKey = "title" | "status" | "priority" | "due" | "owner" | "updatedAt";

function ListView({ entries, onOpen }: { entries: Entry[]; onOpen: (e: Entry) => void }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "updatedAt", dir: -1 });
  const sorted = useMemo(() => {
    const statusIdx = (s: Status) => STATUSES.findIndex((x) => x.id === s);
    const prioIdx = (p: Priority) => PRIORITIES.findIndex((x) => x.id === p);
    const val = (e: Entry): string | number => {
      switch (sort.key) {
        case "status":
          return statusIdx(e.status);
        case "priority":
          return prioIdx(e.priority);
        case "due":
          return e.due || (sort.dir === 1 ? "9999" : "");
        case "owner":
          return e.owner.toLowerCase();
        case "title":
          return e.title.toLowerCase();
        default:
          return e.updatedAt;
      }
    };
    return [...entries].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      return x < y ? -sort.dir : x > y ? sort.dir : 0;
    });
  }, [entries, sort]);

  const th = (key: SortKey, label: string, cls = "") => (
    <th className={`px-3 py-2.5 text-left ${cls}`}>
      <button
        type="button"
        onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === "updatedAt" ? -1 : 1 }))}
        className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted hover:text-navy"
      >
        {label} {sort.key === key ? (sort.dir === 1 ? "↑" : "↓") : ""}
      </button>
    </th>
  );

  return (
    <div className="overflow-x-auto rounded-md border border-navy/10 bg-white">
      <table className="w-full min-w-[900px] text-[12.5px]">
        <thead className="border-b border-navy/10 bg-navy/[0.02]">
          <tr>
            {th("title", "Titel")}
            {th("status", "Status")}
            {th("priority", "Priorität")}
            <th className="px-3 py-2.5 text-left text-[10px] font-bold uppercase tracking-[0.1em] text-muted">Marke / Kanal</th>
            {th("owner", "Verantwortlich")}
            {th("due", "Fällig")}
            <th className="px-3 py-2.5 text-left text-[10px] font-bold uppercase tracking-[0.1em] text-muted">To-dos</th>
            {th("updatedAt", "Geändert")}
          </tr>
        </thead>
        <tbody>
          {sorted.map((e) => {
            const overdue = isOverdue(e);
            const done = e.tasks.filter((t) => t.done).length;
            return (
              <tr key={e.id} onClick={() => onOpen(e)} className="cursor-pointer border-b border-navy/[0.06] last:border-0 hover:bg-gold/[0.06]">
                <td className="px-3 py-2.5">
                  <div className="font-bold text-navy">{e.title}</div>
                  {e.nextStep && <div className="mt-0.5 line-clamp-1 text-[11.5px] text-muted">→ {e.nextStep}</div>}
                </td>
                <td className="px-3 py-2.5">
                  <StatusPill status={e.status} />
                </td>
                <td className="px-3 py-2.5">
                  <PriorityDot priority={e.priority} />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex max-w-[260px] flex-wrap gap-1">
                    {e.brands.map((b) => (
                      <Chip key={b} color="#8a6d17" soft="#fbf3dc">
                        {b}
                      </Chip>
                    ))}
                    {e.channels.map((c) => (
                      <Chip key={c}>{c}</Chip>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-2.5 text-ink">{e.owner}</td>
                <td className={`px-3 py-2.5 whitespace-nowrap ${overdue ? "font-bold text-[#b8402f]" : "text-ink"}`}>{fmtDate(e.due)}</td>
                <td className="px-3 py-2.5 text-ink">{e.tasks.length ? `${done}/${e.tasks.length}` : ""}</td>
                <td className="px-3 py-2.5 whitespace-nowrap text-muted">
                  {fmtDateTime(e.updatedAt)}
                  {e.updatedBy && <div className="text-[11px]">{e.updatedBy}</div>}
                </td>
              </tr>
            );
          })}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={8} className="px-3 py-10 text-center text-muted">
                Keine Einträge für diese Auswahl.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ---------- page ----------

type Dialog = { entry: Entry | null; initial: EntryContent } | null;
type Scope = "alle" | "ideen" | "offen" | "live" | "archiv";

const SCOPES: { id: Scope; label: string }[] = [
  { id: "alle", label: "Alles Aktive" },
  { id: "ideen", label: "Nur Ideen" },
  { id: "offen", label: "Offene Arbeit" },
  { id: "live", label: "Live" },
  { id: "archiv", label: "Erledigt & verworfen" },
];

const scopeStatuses = (scope: Scope): Status[] => {
  switch (scope) {
    case "ideen":
      return ["idee"];
    case "offen":
      return OPEN_STATUSES;
    case "live":
      return ["live"];
    case "archiv":
      return ["erledigt", "verworfen"];
    default:
      return ["idee", "geplant", "in_arbeit", "freigabe", "live", "erledigt"];
  }
};

export function KampagnenDatenbank() {
  const { canEdit } = useEditAccess();
  const [author] = useAuthorName();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [view, setView] = useState<"board" | "liste">(() => (localStorage.getItem("gig-kdb-view") === "liste" ? "liste" : "board"));
  const [scope, setScope] = useState<Scope>("alle");
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [channel, setChannel] = useState("");
  const [owner, setOwner] = useState("");
  const [priority, setPriority] = useState<"" | Priority>("");

  const load = useCallback(() => {
    api
      .list()
      .then((d) => {
        setEntries(d.entries);
        setError(null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
    // Pick up colleagues' changes when coming back to the tab.
    const onFocus = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  }, [load]);

  useEffect(() => {
    try {
      localStorage.setItem("gig-kdb-view", view);
    } catch {
      // Not remembered.
    }
  }, [view]);

  const all = useMemo(() => entries ?? [], [entries]);
  const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
  const brands = useMemo(() => uniq([...BRAND_SUGGESTIONS, ...all.flatMap((e) => e.brands)]), [all]);
  const channels = useMemo(() => uniq([...CHANNEL_SUGGESTIONS, ...all.flatMap((e) => e.channels)]), [all]);
  const owners = useMemo(() => uniq([...all.map((e) => e.owner), ...all.flatMap((e) => e.tasks.map((t) => t.owner))]), [all]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((e) => {
      if (brand && !e.brands.includes(brand)) return false;
      if (channel && !e.channels.includes(channel)) return false;
      if (owner && e.owner !== owner && !e.tasks.some((t) => t.owner === owner)) return false;
      if (priority && e.priority !== priority) return false;
      if (!q) return true;
      return [e.title, e.description, e.nextStep, e.goal, e.audience, e.owner, e.results, ...e.tags, ...e.brands, ...e.channels, ...e.tasks.map((t) => t.text)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [all, query, brand, channel, owner, priority]);

  const statuses = scopeStatuses(scope);
  const inScope = filtered.filter((e) => statuses.includes(e.status));

  const stats = useMemo(
    () => ({
      ideen: all.filter((e) => e.status === "idee").length,
      offen: all.filter((e) => OPEN_STATUSES.includes(e.status)).length,
      live: all.filter((e) => e.status === "live").length,
      ueberfaellig: all.filter(isOverdue).length,
      offeneTodos: all
        .filter((e) => e.status !== "erledigt" && e.status !== "verworfen")
        .reduce((n, e) => n + e.tasks.filter((t) => !t.done).length, 0),
      budget: all.filter((e) => OPEN_STATUSES.includes(e.status) || e.status === "live").reduce((n, e) => n + (e.budget ?? 0), 0),
    }),
    [all],
  );

  const needEdit = (msg: string) => {
    setHint(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const upsert = (e: Entry) => setEntries((xs) => [e, ...(xs ?? []).filter((x) => x.id !== e.id)]);

  const openNew = (status: Status = "idee") => {
    if (!canEdit) return needEdit("Zum Eintragen bitte zuerst das Team-Passwort eingeben.");
    setDialog({ entry: null, initial: emptyEntry(status) });
  };

  const quickAdd = async (title: string, status: Status) => {
    try {
      const { entry } = await api.create({ ...emptyEntry(status), title }, author);
      upsert(entry);
    } catch (err) {
      if (err instanceof LockedError) needEdit(err.message);
      else setNotice((err as Error).message);
      throw err;
    }
  };

  const move = async (id: string, status: Status) => {
    const e = all.find((x) => x.id === id);
    if (!e || e.status === status) return;
    setEntries((xs) => (xs ?? []).map((x) => (x.id === id ? { ...x, status } : x)));
    try {
      const { entry } = await api.save(e.id, e.version, { ...contentOf(e), status }, author);
      upsert(entry);
      setNotice(null);
    } catch (err) {
      if (err instanceof ConflictError) {
        upsert(err.entry);
        setNotice(`„${e.title}“ wurde inzwischen von ${err.entry.updatedBy || "jemand anderem"} geändert. Die aktuelle Version wird angezeigt, bitte noch einmal verschieben.`);
      } else {
        setEntries((xs) => (xs ?? []).map((x) => (x.id === id ? e : x)));
        if (err instanceof LockedError) needEdit(err.message);
        else setNotice((err as Error).message);
      }
    }
  };

  const filtersActive = !!(query || brand || channel || owner || priority);
  const selectCls = "rounded-md border border-navy/15 bg-white px-2.5 py-1.5 text-[12.5px] text-navy focus:border-navy focus:outline-none";

  return (
    <div className="min-h-screen bg-mist">
      <Header />
      <section className="bg-navy px-5 py-12 sm:px-8 lg:px-11">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-end justify-between gap-4">
          <div>
            <span className="subheading text-[10.5px] uppercase tracking-[0.16em] text-gold">Gerlach Immobilien Gruppe · Intern</span>
            <h1 className="font-serif-display mt-3 text-[30px] text-white sm:text-[38px]">Kampagnen-Datenbank</h1>
            <p className="mt-2 max-w-[640px] text-[13.5px] leading-relaxed text-fog">
              Alle Kampagnen-Ideen und alle offenen Arbeiten an einem Ort: Ideen sammeln, einplanen, umsetzen, freigeben und auswerten, für jede Marke der Gruppe.
            </p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => openNew("idee")} className="rounded-md border border-gold/60 px-5 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-gold hover:bg-gold/10">
              + Idee
            </button>
            <button type="button" onClick={() => openNew("geplant")} className="rounded-md bg-gold px-5 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-navy hover:brightness-95">
              + Kampagne / Aufgabe
            </button>
          </div>
        </div>
      </section>

      <section className="px-5 py-8 sm:px-8 lg:px-11">
        <div className="mx-auto max-w-[1600px]">
          <EditBar hint={hint} />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(
              [
                ["Ideen", stats.ideen, "ideen", "#8a6d17"],
                ["Offene Arbeit", stats.offen, "offen", "#f97768"],
                ["Live", stats.live, "live", "#1f8a5a"],
                ["Überfällig", stats.ueberfaellig, null, stats.ueberfaellig ? "#b8402f" : "#141a46"],
                ["Offene To-dos", stats.offeneTodos, null, "#141a46"],
                ["Budget offen + live", stats.budget ? fmtEuro(stats.budget) : "–", null, "#141a46"],
              ] as const
            ).map(([label, value, target, color]) => (
              <button
                key={label}
                type="button"
                disabled={!target}
                onClick={() => target && setScope(target as Scope)}
                className={`rounded-md border bg-white px-4 py-3 text-left ${target && scope === target ? "border-navy ring-1 ring-navy" : "border-navy/10"} ${target ? "hover:border-navy/40" : "cursor-default"}`}
              >
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">{label}</div>
                <div className="mt-1 text-[22px] font-bold leading-none" style={{ color }}>
                  {value}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <div className="flex rounded-md border border-navy/15 bg-white p-0.5">
              {(["board", "liste"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={`rounded px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.06em] ${view === v ? "bg-navy text-white" : "text-muted hover:text-navy"}`}
                >
                  {v === "board" ? "Board" : "Liste"}
                </button>
              ))}
            </div>
            <select value={scope} onChange={(e) => setScope(e.target.value as Scope)} className={selectCls}>
              {SCOPES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Suchen …"
              className="w-48 rounded-md border border-navy/15 bg-white px-3 py-1.5 text-[12.5px] text-navy placeholder:text-fog focus:border-navy focus:outline-none"
            />
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className={selectCls}>
              <option value="">Alle Marken</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className={selectCls}>
              <option value="">Alle Kanäle</option>
              {channels.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select value={owner} onChange={(e) => setOwner(e.target.value)} className={selectCls}>
              <option value="">Alle Personen</option>
              {owners.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value as "" | Priority)} className={selectCls}>
              <option value="">Jede Priorität</option>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            {filtersActive && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setBrand("");
                  setChannel("");
                  setOwner("");
                  setPriority("");
                }}
                className="text-[11px] font-bold uppercase tracking-[0.06em] text-koralle hover:underline"
              >
                Filter zurücksetzen
              </button>
            )}
            <span className="ml-auto text-[11.5px] text-muted">
              {inScope.length} {inScope.length === 1 ? "Eintrag" : "Einträge"}
            </span>
          </div>

          {notice && (
            <p className="mt-4 flex items-start justify-between gap-3 rounded-md bg-gold/15 px-4 py-2.5 text-[12.5px] text-ink">
              {notice}
              <button type="button" onClick={() => setNotice(null)} className="text-muted hover:text-navy">
                ×
              </button>
            </p>
          )}
          {error && <p className="mt-6 rounded-md bg-koralle/10 px-4 py-3 text-[13px] font-semibold text-[#b8402f]">{error}</p>}
          {entries === null && !error && <p className="mt-8 text-[13px] text-muted">Lädt …</p>}

          {entries && (
            <div className="mt-5">
              {entries.length === 0 && (
                <p className="mb-4 rounded-md border border-navy/10 bg-white px-4 py-3 text-[13px] text-ink">
                  Noch keine Einträge. Notiere die erste Idee direkt in der Spalte „Ideen“ oder lege mit „+ Kampagne / Aufgabe“ eine geplante Kampagne mit To-dos an.
                </p>
              )}
              {view === "board" ? (
                <BoardView
                  entries={inScope}
                  statuses={statuses}
                  canEdit={canEdit}
                  onOpen={(e) => setDialog({ entry: e, initial: contentOf(e) })}
                  onMove={move}
                  onQuickAdd={quickAdd}
                />
              ) : (
                <ListView entries={inScope} onOpen={(e) => setDialog({ entry: e, initial: contentOf(e) })} />
              )}
              {view === "board" && canEdit && (
                <p className="mt-2 text-[11.5px] text-muted">Tipp: Karten per Drag & Drop in eine andere Spalte ziehen, um den Status zu ändern.</p>
              )}
            </div>
          )}
        </div>
      </section>

      {dialog && (
        <EntryDialog
          key={dialog.entry?.id ?? "new"}
          entry={dialog.entry}
          initial={dialog.initial}
          owners={owners}
          onClose={() => setDialog(null)}
          onSaved={(e) => {
            upsert(e);
            setDialog(null);
          }}
          onDeleted={(id) => {
            setEntries((xs) => (xs ?? []).filter((x) => x.id !== id));
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}
