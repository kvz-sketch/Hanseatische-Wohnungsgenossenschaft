import { Collapse } from "./Collapse";
import { CampaignFold } from "./CampaignFold";
import { useState } from "react";
import { Lightbox } from "./AdCard";
import { Kpi } from "./AgencySection";
import { useLinkedInReport, type LinkedInAd, type LinkedInCampaign, type LinkedInLeadMagnet, type LinkedInTotals } from "../../data/linkedinReport";

// LinkedIn campaign of the agency Worldclass Mediabuying: lead magnets
// (whitepapers) plus campaign and ad numbers typed in from the LinkedIn
// Campaign Manager. null = not yet entered, shown as "n. v." (not 0).

const fmtEur = (v: number) => v.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const fmtNum = (v: number) => v.toLocaleString("de-DE");
const fmtDate = (iso: string) => iso.split("-").reverse().join(".");
const nv = "n. v.";
const eurOr = (v: number | null) => (v != null ? fmtEur(v) : nv);
const numOr = (v: number | null) => (v != null ? fmtNum(v) : nv);
const ctr = (clicks: number | null, impressions: number | null) =>
  clicks != null && impressions ? `${((clicks / impressions) * 100).toFixed(2).replace(".", ",")} %` : nv;
const cpl = (spend: number | null, leads: number | null) => (spend != null && leads ? fmtEur(spend / leads) : nv);

const LINKEDIN = "#0a66c2";

function LeadMagnetCard({ m }: { m: LinkedInLeadMagnet }) {
  return (
    <a
      href={m.file}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 rounded-md border border-navy/8 bg-white p-4 transition-colors hover:border-[#0a66c2]/40"
    >
      <div className={`${m.landscape ? "w-36 sm:w-44" : "w-24 sm:w-28"} shrink-0 self-start overflow-hidden rounded-[3px] border border-navy/8 shadow-sm`}>
        {m.cover ? (
          <img src={m.cover} alt={`${m.title}, ${m.variant ?? ""}`} className={`${m.landscape ? "aspect-video" : "aspect-[1/1.414]"} w-full object-cover`} />
        ) : (
          <div className={`flex ${m.landscape ? "aspect-video" : "aspect-[1/1.414]"} w-full items-center justify-center bg-mist text-[10px] text-muted`}>PDF</div>
        )}
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: LINKEDIN }}>
          Lead-Magnet · Whitepaper
        </span>
        <span className="mt-1 text-[14px] font-bold leading-snug text-navy">{m.title}</span>
        {m.variant && <span className="text-[12px] text-muted">{m.variant}</span>}
        {m.description && <p className="mt-2 text-[12px] leading-relaxed text-muted">{m.description}</p>}
        <span className="mt-auto pt-3 text-[11px] font-bold uppercase tracking-[0.04em] text-koralle underline decoration-koralle/30 underline-offset-2 group-hover:decoration-koralle">
          PDF öffnen{m.pages ? ` · ${m.pages} Seiten` : ""} ↗
        </span>
      </div>
    </a>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-bold text-navy">{value}</div>
      <div className="text-[10px] text-muted">{label}</div>
    </div>
  );
}

function AdTile({ ad }: { ad: LinkedInAd }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-md border border-navy/8 bg-white p-3">
      {ad.image ? (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="block aspect-square w-full cursor-zoom-in overflow-hidden rounded-[3px] border border-navy/8"
          >
            <img src={ad.image} alt={ad.name} className="h-full w-full object-cover" />
          </button>
          {open && <Lightbox src={ad.image} alt={ad.name} onClose={() => setOpen(false)} />}
        </>
      ) : (
        <div className="flex aspect-square w-full items-center justify-center rounded-[3px] border border-dashed border-navy/15 text-[11px] text-muted">
          Motiv folgt
        </div>
      )}
      <div className="mt-2.5 text-[12px] font-bold leading-snug text-navy [overflow-wrap:anywhere]">{ad.name}</div>
      <div className="mt-2.5 grid grid-cols-3 gap-x-2 gap-y-1.5 border-t border-line pt-2.5 text-[11px] [font-variant-numeric:tabular-nums]">
        <Metric label="Ausgegeben" value={eurOr(ad.spend)} />
        <Metric label="Impressionen" value={numOr(ad.impressions)} />
        <Metric label="Klicks" value={numOr(ad.clicks)} />
        <Metric label="CTR" value={ctr(ad.clicks, ad.impressions)} />
        <Metric label="Leads" value={numOr(ad.leads)} />
        <Metric label="CPL" value={cpl(ad.spend, ad.leads)} />
      </div>
    </div>
  );
}

function CampaignCard({ c }: { c: LinkedInCampaign }) {
  const active = c.status === "active";
  return (
    <CampaignFold
      head={
        <>
          <span className={`h-2 w-2 rounded-full ${active ? "bg-[#1f8a5a]" : "bg-fog"}`} aria-hidden="true" />
          <span className="text-[14px] font-bold text-navy">{c.name}</span>
          <span
            className={`rounded-[2px] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] ${
              active ? "bg-[#1f8a5a]/10 text-[#1f8a5a]" : "bg-navy/[0.06] text-muted"
            }`}
          >
            {active ? "Aktiv" : "Aus"}
          </span>
          {(c.start || c.dailyBudget) && (
            <span className="text-[11.5px] text-muted">
              {c.start && `seit ${fmtDate(c.start)}`}
              {c.start && c.dailyBudget ? " · " : ""}
              {c.dailyBudget ? `${fmtEur(c.dailyBudget)} / Tag` : ""}
            </span>
          )}
        </>
      }
      summary={`${eurOr(c.spend)} · ${numOr(c.leads)} Leads · CPL ${cpl(c.spend, c.leads)}`}
    >
      <div className="grid grid-cols-2 gap-4 text-[12px] sm:grid-cols-3 lg:grid-cols-6 [font-variant-numeric:tabular-nums]">
        <Metric label="Ausgegeben" value={eurOr(c.spend)} />
        <Metric label="Impressionen" value={numOr(c.impressions)} />
        <Metric label="Klicks" value={numOr(c.clicks)} />
        <Metric label="CTR" value={ctr(c.clicks, c.impressions)} />
        <Metric label="Leads" value={numOr(c.leads)} />
        <Metric label="CPL" value={cpl(c.spend, c.leads)} />
      </div>
      {c.leadStatus && c.leadStatus.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-fog">
            Lead-Status{c.leadStatusSource ? ` (${c.leadStatusSource})` : ""}:
          </span>
          {c.leadStatus.map((s) => (
            <span
              key={s.label}
              className={`rounded-[2px] px-2 py-0.5 text-[11px] font-bold ${
                s.group === "closing"
                  ? "bg-[#1f8a5a]/10 text-[#1f8a5a]"
                  : s.group === "disqualified"
                    ? "bg-koralle/10 text-koralle"
                    : "bg-gold/15 text-[#7a5f1c]"
              }`}
            >
              {s.count} {s.label}
            </span>
          ))}
        </div>
      )}
      {c.note && <p className="mt-4 text-[12px] leading-relaxed text-muted">{c.note}</p>}
      {c.ads.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.ads.map((a) => (
            <AdTile key={a.id} ad={a} />
          ))}
        </div>
      )}
    </CampaignFold>
  );
}

const pct = (a: number | null, b: number | null) =>
  a != null && b ? `${((a / b) * 100).toFixed(2).replace(".", ",")} %` : nv;

/** Ad spend → lead → Termin → closing → deal, with each step's rate against the step before. */
function Funnel({ t, source }: { t: LinkedInTotals; source?: string }) {
  const reached = t.setterCalls != null && t.notReached != null ? t.setterCalls - t.notReached : null;
  const steps: { label: string; value: string; rate?: string; sub?: string }[] = [
    { label: "Klicks", value: numOr(t.clicks), sub: `CPC ${t.spend != null && t.clicks ? fmtEur(t.spend / t.clicks) : nv}` },
    { label: "Leads", value: numOr(t.leads), rate: `CVR ${pct(t.leads, t.clicks)}`, sub: `CPL ${cpl(t.spend, t.leads)}` },
    {
      label: "Termine vereinbart",
      value: numOr(t.termine),
      rate: `Terminquote ${pct(t.termine, t.leads)}`,
      sub: `${t.spend != null && t.termine ? fmtEur(t.spend / t.termine) : nv} je Termin`,
    },
    {
      label: "Setter-Anrufe",
      value: numOr(t.setterCalls),
      rate: `Erreichbarkeit ${pct(reached, t.setterCalls)}`,
      sub: t.notReached != null ? `${fmtNum(t.notReached)} nicht erreicht` : undefined,
    },
    { label: "Qualifiziert → Closing Call", value: numOr(t.qualified), rate: `Qualifizierungsquote ${pct(t.qualified, t.termine)}` },
    {
      label: "Closings",
      value: t.closingsHeld != null && t.closingsPlanned != null ? `${fmtNum(t.closingsHeld)} von ${fmtNum(t.closingsPlanned)}` : nv,
      rate: `Show-up-Rate ${pct(t.closingsHeld, t.closingsPlanned)}`,
      sub: "stattgefunden von geplant",
    },
    { label: "Abschlüsse", value: numOr(t.deals), rate: `Abschlussrate ${pct(t.deals, t.closingsHeld)}` },
  ];
  return (
    <div className="mt-6 rounded-md border border-navy/8 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[14px] font-bold text-navy">Funnel · {t.period}</span>
        {source && <span className="text-[11px] text-muted">{source}</span>}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-navy/8 bg-navy/8 sm:grid-cols-4 lg:grid-cols-7">
        {steps.map((s) => (
          <div key={s.label} className="flex flex-col bg-white p-3.5 last:col-span-2 lg:last:col-span-1 [font-variant-numeric:tabular-nums]">
            <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-fog">{s.label}</span>
            <span className="mt-1.5 font-serif-display text-[20px] text-navy">{s.value}</span>
            {s.rate && (
              <span className="mt-1 text-[11px] font-bold" style={{ color: LINKEDIN }}>
                {s.rate}
              </span>
            )}
            {s.sub && <span className="mt-0.5 text-[10.5px] text-muted">{s.sub}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function BrandHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-navy/10 pb-2 first:mt-8">
      <h3 className="font-serif-display text-[20px] text-navy">{title}</h3>
      <span className="text-[12px] text-muted">{sub}</span>
    </div>
  );
}

export function LinkedInAgencySection() {
  const report = useLinkedInReport();
  const { campaigns, totals } = report;
  const sum = (k: "spend" | "impressions" | "clicks" | "leads") => {
    if (totals) return totals[k];
    const vals = campaigns.map((c) => c[k]).filter((v): v is number => v != null);
    return vals.length ? vals.reduce((s, v) => s + v, 0) : null;
  };
  const spend = sum("spend");
  const leads = sum("leads");
  const revenue = totals?.revenueNet ?? null;

  return (
    <section className="border-t-4 border-[#0a66c2]/50 bg-white px-5 py-10 sm:px-8 lg:px-11">
      <div className="mx-auto max-w-[1240px]">
        <span className="subheading text-[10.5px] uppercase tracking-[0.16em]" style={{ color: LINKEDIN }}>
          {report.platform} · Agentur · separat ausgewiesen
        </span>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif-display text-[26px] text-navy sm:text-[30px]">Agentur-Kampagnen: {report.agency}</h2>
          <span className="rounded-[2px] bg-navy/[0.06] px-3 py-1.5 text-[12px] font-bold text-navy">Stand: {report.asOf}</span>
        </div>
        <p className="mt-2 max-w-[820px] text-[12.5px] leading-relaxed text-muted">
          Nicht in den Kennzahlen oben enthalten. {report.note}
        </p>

        <Collapse id="worldclass">

        <BrandHead title="Hansea Invest" sub="Whitepaper-Leitfaden zur Genossenschaftsbeteiligung" />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Ausgegeben" value={eurOr(spend)} sub={totals ? `Adspend ${totals.period}` : undefined} />
          <Kpi label="Leads" value={numOr(leads)} sub={`CPL ${cpl(spend, leads)}`} accent />
          <Kpi
            label="Abschlüsse"
            value={numOr(totals?.deals ?? null)}
            sub={totals?.termine != null ? `aus ${fmtNum(totals.termine)} Terminen` : undefined}
          />
          <Kpi
            label="Netto-Umsatz"
            value={eurOr(revenue)}
            sub={
              revenue != null && spend
                ? `ROAS ${(revenue / spend).toFixed(2).replace(".", ",")} · 1. Rate ${eurOr(totals?.firstInstallment ?? null)}`
                : undefined
            }
          />
        </div>

        {totals && <Funnel t={totals} source={report.totalsSource} />}

        {report.months && report.months.length > 0 && (
          <div className="mt-6 overflow-x-auto rounded-md border border-navy/8 bg-white">
            <table className="w-full min-w-[560px] text-left text-[12px] [font-variant-numeric:tabular-nums]">
              <thead>
                <tr className="border-b border-line text-[10px] font-bold uppercase tracking-[0.06em] text-fog">
                  <th className="px-4 py-2.5">Monat</th>
                  <th className="px-4 py-2.5 text-right">Adspend</th>
                  <th className="px-4 py-2.5 text-right">Budget</th>
                  <th className="px-4 py-2.5 text-right">Klicks</th>
                  <th className="px-4 py-2.5 text-right">CPC</th>
                  <th className="px-4 py-2.5 text-right">Leads</th>
                  <th className="px-4 py-2.5 text-right">CPL</th>
                </tr>
              </thead>
              <tbody>
                {report.months.map((m) => (
                  <tr key={m.label} className="border-b border-line last:border-0">
                    <td className="px-4 py-2.5 font-bold text-navy">{m.label}</td>
                    <td className="px-4 py-2.5 text-right">{fmtEur(m.spend)}</td>
                    <td className="px-4 py-2.5 text-right text-muted">{m.budget != null ? fmtEur(m.budget) : "n. v."}</td>
                    <td className="px-4 py-2.5 text-right">{fmtNum(m.clicks)}</td>
                    <td className="px-4 py-2.5 text-right">{m.clicks ? fmtEur(m.spend / m.clicks) : "n. v."}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-navy">{fmtNum(m.leads)}</td>
                    <td className="px-4 py-2.5 text-right">{cpl(m.spend, m.leads)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {report.leadMagnets.some((m) => m.brand !== "hswg") && (
          <div className="mt-8">
            <span className="text-[14px] font-bold text-navy">Lead-Magneten</span>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              {report.leadMagnets.filter((m) => m.brand !== "hswg").map((m) => (
                <LeadMagnetCard key={m.id} m={m} />
              ))}
            </div>
          </div>
        )}

        <BrandHead title="Hanseatische Wohnungsgenossenschaft (HSWG)" sub="Lead-Magnet „Die Hanseatische Methode – 9 Schritte zur Kapitalanlagewohnung“" />
        {report.leadMagnets.some((m) => m.brand === "hswg") && (
          <div className="mt-4">
            <span className="text-[14px] font-bold text-navy">Lead-Magnet</span>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              {report.leadMagnets.filter((m) => m.brand === "hswg").map((m) => (
                <LeadMagnetCard key={m.id} m={m} />
              ))}
            </div>
          </div>
        )}
        <div className="mt-4">
          {campaigns.length === 0 ? (
            <div className="mt-3 rounded-md border border-dashed border-navy/15 bg-white p-6 text-[12.5px] text-muted">
              Die Zahlen zur HSWG-Kampagne folgen, sobald die Agentur sie liefert.
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-4">
              {campaigns.map((c) => (
                <CampaignCard key={c.id} c={c} />
              ))}
            </div>
          )}
        </div>
        </Collapse>
      </div>
    </section>
  );
}
