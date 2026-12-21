import { useState, type ReactNode } from "react";

// One campaign as a dropdown: closed it is a single header line (name, status, a
// short summary), open it shows the whole card. Closed by default.

export function CampaignFold({
  head,
  summary,
  thumb,
  children,
}: {
  /** Status dot, name and badges. */
  head: ReactNode;
  /** Key numbers shown next to the name, e.g. "1.234 € · 56 Leads". */
  summary?: ReactNode;
  /** Optional small image (best ad) before the name. */
  thumb?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-md border border-navy/8 bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-navy/[0.02] sm:px-5"
      >
        {thumb && (
          <img src={thumb} alt="" className="hidden h-10 w-10 shrink-0 rounded-[3px] border border-navy/8 object-cover sm:block" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">{head}</div>
          {summary && <div className="text-[11.5px] text-muted [font-variant-numeric:tabular-nums]">{summary}</div>}
        </div>
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-koralle">
          <span className="hidden sm:inline">{open ? "Schließen" : "Öffnen"}</span>
          <span className={`inline-block transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
            ▾
          </span>
        </span>
      </button>
      {open && <div className="border-t border-line p-5 sm:p-6">{children}</div>}
    </div>
  );
}
