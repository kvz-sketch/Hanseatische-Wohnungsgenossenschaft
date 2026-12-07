import { useState, type ReactNode } from "react";

// Folds a report section below its header: the header (eyebrow, title, "Stand", note)
// stays visible, everything else opens on click. The choice is remembered per section
// in this browser.

const KEY = "report-open:";

function readOpen(id: string): boolean {
  try {
    return localStorage.getItem(KEY + id) === "1";
  } catch {
    return false;
  }
}

export function Collapse({ id, children }: { id: string; children: ReactNode }) {
  const [open, setOpen] = useState(() => readOpen(id));
  const toggle = () => {
    const next = !open;
    setOpen(next);
    try {
      if (next) localStorage.setItem(KEY + id, "1");
      else localStorage.removeItem(KEY + id);
    } catch {
      /* storage unavailable: still works for this visit */
    }
  };
  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-koralle hover:underline"
      >
        {open ? "Details ausblenden" : "Details anzeigen"}
        <span className={`inline-block transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
          ▾
        </span>
      </button>
      {open && <div>{children}</div>}
    </>
  );
}
