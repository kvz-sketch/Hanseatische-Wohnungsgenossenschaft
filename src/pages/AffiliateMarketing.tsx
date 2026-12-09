import { Fragment, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "../router";
import { RoofIcon } from "../components/brandbook/RoofIcon";
import { Overview, type Summary } from "./affiliate/Overview";

// Affiliate Marketing: the internal strategy paper, rendered as a page. It is not part of
// the build or the repository: public/api/affiliate.php serves the Markdown only with the
// team password (the one of the Videoplan, remembered under the same browser key). To put
// a new version on the server see the header of that file. Only the subset the paper
// uses is supported: #/##/### headings, paragraphs (two trailing spaces = line break),
// - and 1. lists, tables (---: = right-aligned), **bold**, [links](url), bare URLs, ---.

type Block =
  | { t: "h"; level: 1 | 2 | 3; text: string; id: string }
  | { t: "p"; lines: string[] }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "table"; head: string[]; align: ("left" | "right")[]; rows: string[][] }
  | { t: "hr" };

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

function parse(md: string): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      out.push({ t: "h", level: h[1].length as 1 | 2 | 3, text: h[2], id: slug(h[2]) });
      i++;
      continue;
    }
    if (/^---+\s*$/.test(line)) {
      out.push({ t: "hr" });
      i++;
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      const head = cells(rows[0]);
      const sep = cells(rows[1] ?? "");
      const align = head.map((_, k) => (/^-+:$/.test(sep[k] ?? "") ? "right" : "left") as "left" | "right");
      out.push({ t: "table", head, align, rows: rows.slice(2).map(cells) });
      continue;
    }
    if (/^- /.test(line) || /^\d+\. /.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : /^- /.test(lines[i]))) {
        items.push(lines[i].replace(ordered ? /^\d+\.\s+/ : /^-\s+/, ""));
        i++;
      }
      out.push({ t: ordered ? "ol" : "ul", items });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s|---+\s*$|- |\d+\. |\|)/.test(lines[i].trim())
    ) {
      para.push(lines[i]);
      i++;
    }
    out.push({ t: "p", lines: para });
  }
  return out;
}

const linkCls = "font-semibold text-koralle underline decoration-koralle/30 underline-offset-2 hover:decoration-koralle";

function inline(text: string, key = "i"): ReactNode[] {
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s)]+)/g;
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) out.push(<strong key={k} className="font-bold text-navy">{inline(m[1], k)}</strong>);
    else if (m[2] !== undefined)
      out.push(
        <a key={k} href={m[3]} target="_blank" rel="noopener noreferrer" className={linkCls}>
          {m[2]}
        </a>,
      );
    else {
      const url = m[4].replace(/[.,;:]+$/, "");
      out.push(
        <a key={k} href={url} target="_blank" rel="noopener noreferrer" className={`${linkCls} break-all`}>
          {url}
        </a>,
      );
      if (url.length < m[4].length) out.push(m[4].slice(url.length));
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function BlockView({ b, k }: { b: Block; k: number }) {
  switch (b.t) {
    case "h":
      if (b.level === 2)
        return (
          <h2 id={b.id} className="mt-14 scroll-mt-24 border-t border-navy/10 pt-8 font-serif-display text-[24px] text-navy first:mt-0 first:border-t-0 first:pt-0 sm:text-[27px]">
            {inline(b.text)}
          </h2>
        );
      return <h3 className="mt-8 text-[16px] font-bold text-navy">{inline(b.text)}</h3>;
    case "hr":
      return <hr className="my-10 border-navy/10" />;
    case "p":
      return (
        <p className="mt-4 text-[14.5px] leading-[1.7] text-navy/85 [overflow-wrap:anywhere]">
          {b.lines.map((l, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {inline(l.replace(/\s+$/, ""), `${k}-${j}`)}
            </Fragment>
          ))}
        </p>
      );
    case "ul":
    case "ol": {
      const Tag = b.t;
      return (
        <Tag className={`mt-4 space-y-1.5 pl-5 text-[14.5px] leading-[1.6] text-navy/85 ${b.t === "ul" ? "list-disc marker:text-koralle" : "list-decimal marker:font-bold marker:text-navy"}`}>
          {b.items.map((it, j) => (
            <li key={j} className="pl-1 [overflow-wrap:anywhere]">
              {inline(it, `${k}-${j}`)}
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        <div className="mt-5 overflow-x-auto rounded-md border border-navy/10 bg-white">
          <table className="w-full min-w-[520px] border-collapse text-left text-[13px] [font-variant-numeric:tabular-nums]">
            <thead>
              <tr className="bg-navy/[0.04]">
                {b.head.map((h, j) => (
                  <th key={j} className={`px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.05em] text-navy/70 ${b.align[j] === "right" ? "text-right" : ""}`}>
                    {inline(h, `${k}-h${j}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j} className="border-t border-navy/8 align-top">
                  {r.map((c, x) => (
                    <td key={x} className={`px-4 py-2.5 text-navy/85 ${x === 0 ? "font-semibold text-navy" : ""} ${b.align[x] === "right" ? "whitespace-nowrap text-right" : ""}`}>
                      {inline(c, `${k}-${j}-${x}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

const PASS_KEY = "gig-videoplan-pass";
const readPass = () => {
  try {
    return localStorage.getItem(PASS_KEY) ?? "";
  } catch {
    return "";
  }
};

type Load = { state: "locked" | "loading" | "ready" | "error"; markdown?: string; summary?: Summary | null; error?: string };

async function fetchPaper(password: string): Promise<{ markdown?: string; summary?: Summary | null; status: number; error?: string }> {
  try {
    const r = await fetch("/api/affiliate.php", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Edit-Password": password },
      body: JSON.stringify({ action: "read" }),
      cache: "no-store",
    });
    const j = await r.json().catch(() => ({}));
    return { markdown: j.markdown, summary: j.summary, status: r.status, error: j.error };
  } catch {
    return { status: 0, error: "Server nicht erreichbar." };
  }
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-navy/8 bg-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 sm:px-8 lg:px-11">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <RoofIcon color="#141A46" className="h-6 w-9" />
            <span className="subheading text-[13px] leading-none text-navy">Affiliate Marketing</span>
          </Link>
          <Link to="/dashboard" className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted transition-colors hover:text-koralle">
            ← Dashboard
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}

export function AffiliateMarketing() {
  const [load, setLoad] = useState<Load>(() => ({ state: readPass() ? "loading" : "locked" }));
  const [pw, setPw] = useState("");

  async function open(password: string, remember: boolean) {
    setLoad({ state: "loading" });
    const r = await fetchPaper(password);
    if (r.markdown) {
      if (remember) {
        try {
          localStorage.setItem(PASS_KEY, password);
        } catch {
          /* not remembered: unlock again next time */
        }
      }
      setLoad({ state: "ready", markdown: r.markdown, summary: r.summary });
    } else if (r.status === 403) {
      if (!remember) {
        try {
          localStorage.removeItem(PASS_KEY);
        } catch {
          /* ignore */
        }
      }
      setLoad({ state: "locked", error: remember ? r.error ?? "Falsches Passwort." : undefined });
    } else setLoad({ state: r.status === 429 ? "locked" : "error", error: r.error ?? "Laden fehlgeschlagen." });
  }

  useEffect(() => {
    const saved = readPass();
    if (saved) void open(saved, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (load.state !== "ready" || !load.markdown) {
    const submit = (e: FormEvent) => {
      e.preventDefault();
      if (pw) void open(pw, true);
    };
    return (
      <Shell>
        <section className="px-5 py-16 sm:px-8 lg:px-11">
          <div className="mx-auto max-w-[460px] rounded-md border border-navy/8 bg-white p-7">
            <span className="subheading text-[10.5px] uppercase tracking-[0.16em] text-koralle">Intern · nur für das Team</span>
            <h1 className="mt-2 font-serif-display text-[26px] leading-tight text-navy">Strategiekonzept Affiliate Marketing</h1>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Das Konzept enthält interne Budgets, rechtliche Einschätzungen und Kontaktdaten. Bitte das Team-Passwort eingeben
              (dasselbe wie beim Videoplan und Redaktionsplan).
            </p>
            {load.state === "loading" ? (
              <p className="mt-6 text-[13px] text-muted">Wird geladen …</p>
            ) : load.state === "error" ? (
              <p className="mt-6 text-[13px] text-koralle">{load.error}</p>
            ) : (
              <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
                <input
                  type="password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  placeholder="Team-Passwort"
                  autoComplete="current-password"
                  autoFocus
                  className="rounded-[3px] border border-navy/15 px-3 py-2.5 text-[14px] text-navy outline-none focus:border-koralle"
                />
                {load.error && <span className="text-[12.5px] text-koralle">{load.error}</span>}
                <button type="submit" className="rounded-[3px] bg-navy px-4 py-2.5 text-[13px] font-bold text-white hover:bg-koralle">
                  Öffnen
                </button>
              </form>
            )}
          </div>
        </section>
      </Shell>
    );
  }
  if (load.summary)
    return (
      <Shell>
        <Overview s={load.summary} longVersion={<LongVersion markdown={load.markdown} />} />
      </Shell>
    );
  return <Paper markdown={load.markdown} />;
}

function LongVersion({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => parse(markdown), [markdown]);
  const firstHr = blocks.findIndex((b) => b.t === "hr");
  return (
    <article className="min-w-0 rounded-md border border-navy/8 bg-white px-5 py-8 sm:px-10 sm:py-10">
      {blocks.slice(firstHr + 1).map((b, j) => (
        <BlockView key={j} b={b} k={j} />
      ))}
    </article>
  );
}

function Paper({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => parse(markdown), [markdown]);
  // Hero: the title and the lines up to the first rule; the rest is the body.
  const firstHr = blocks.findIndex((b) => b.t === "hr");
  const hero = blocks.slice(0, firstHr);
  const body = blocks.slice(firstHr + 1);
  const title = hero.find((b) => b.t === "h" && b.level === 1) as Extract<Block, { t: "h" }> | undefined;
  const meta = hero.filter((b) => b.t === "p");
  const toc = body.filter((b): b is Extract<Block, { t: "h" }> => b.t === "h" && b.level === 2);

  return (
    <Shell>

      <section className="border-b border-navy/8 bg-white px-5 py-10 sm:px-8 lg:px-11">
        <div className="mx-auto max-w-[1240px]">
          <span className="subheading text-[10.5px] uppercase tracking-[0.16em] text-koralle">Strategiekonzept · Entwurf zur Freigabe</span>
          <h1 className="mt-2 max-w-[900px] font-serif-display text-[30px] leading-tight text-navy sm:text-[40px]">
            {title ? title.text.replace(/^Strategiekonzept:\s*/, "") : "Affiliate Marketing"}
          </h1>
          <div className="mt-4 flex flex-col gap-1 text-[13px] text-muted">
            {meta.map((b, j) => (
              <BlockView key={j} b={b} k={1000 + j} />
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-11">
        <nav aria-label="Inhalt" className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-fog">Inhalt</span>
          <ol className="mt-3 space-y-1.5 text-[12.5px] leading-snug">
            {toc.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="text-navy/75 hover:text-koralle">
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="min-w-0 max-w-[860px] rounded-md border border-navy/8 bg-white px-5 py-8 sm:px-10 sm:py-10">
          {body.map((b, j) => (
            <BlockView key={j} b={b} k={j} />
          ))}
        </article>
      </div>
    </Shell>
  );
}
