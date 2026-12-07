import { Collapse } from "./Collapse";
import type { Campaign } from "../../data/performanceReport";
import { Kpi } from "./AgencySection";
import { CampaignRow } from "./CampaignRow";

// Taboola native ads: not part of the Meta campaigns, so shown on their own with
// their own totals. Numbers come from the Taboola account and are entered by hand
// (campaigns with platform "taboola" in performance-report.json).

const fmtEur = (v: number) => v.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const fmtNum = (v: number) => v.toLocaleString("de-DE");

export function TaboolaSection({ campaigns, asOf }: { campaigns: Campaign[]; asOf: string }) {
  if (campaigns.length === 0) return null;
  const spend = campaigns.reduce((s, c) => s + c.spend, 0);
  const leads = campaigns.reduce((s, c) => s + (c.metaResults || 0), 0);
  const impressions = campaigns.reduce((s, c) => s + c.impressions, 0);
  const active = campaigns.filter((c) => c.status === "active").length;
  const budget = campaigns.filter((c) => c.status === "active").reduce((s, c) => s + (c.dailyBudget || 0), 0);
  const all = () => true;

  return (
    <section className="border-t-4 border-[#004b7a]/40 bg-white px-5 py-10 sm:px-8 lg:px-11">
      <div className="mx-auto max-w-[1240px]">
        <span className="subheading text-[10.5px] uppercase tracking-[0.16em] text-[#004b7a]">
          Taboola · separat ausgewiesen
        </span>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif-display text-[26px] text-navy sm:text-[30px]">Native Ads: Taboola</h2>
          <span className="rounded-[2px] bg-navy/[0.06] px-3 py-1.5 text-[12px] font-bold text-navy">Stand: {asOf}</span>
        </div>
        <p className="mt-2 max-w-[820px] text-[12.5px] leading-relaxed text-muted">
          Nicht Teil der Meta-Kampagnen und nicht in den Kennzahlen oben enthalten. Ausgaben und Leads werden aus dem
          Taboola-Konto von Hand nachgetragen.
        </p>

        <Collapse id="taboola">

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi
            label="Ausgegeben"
            value={fmtEur(spend)}
            sub={`${active} aktiv${budget ? ` · ${fmtEur(budget)} / Tag` : ""}`}
          />
          <Kpi label="Leads (Taboola)" value={fmtNum(leads)} sub="laut Taboola-Konto" accent />
          <Kpi label="CPL" value={leads > 0 ? fmtEur(spend / leads) : "n. v."} />
          <Kpi label="Impressionen" value={impressions ? fmtNum(impressions) : "n. v."} />
        </div>

        <div className="mt-6 flex flex-col gap-4">
          {campaigns.map((c) => (
            <CampaignRow key={c.id} campaign={c} inPeriod={all} isFiltered={false} />
          ))}
        </div>
        </Collapse>
      </div>
    </section>
  );
}
