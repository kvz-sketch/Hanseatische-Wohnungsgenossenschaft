import { useEffect, useState } from "react";
import bundledReport from "./linkedin-report.json";

// LinkedIn campaign run by the agency Worldclass Mediabuying — kept separate
// from the in-house Meta report, like ./agencyReport.ts. There is no LinkedIn
// connection: numbers are typed in from the LinkedIn Campaign Manager. Empty
// (null) means "not yet entered", not 0. Published as /data/linkedin-report.json.
// A lead magnet's `cover` and an ad's `image` are filename stems in
// src/assets/leadmagnets/ and src/assets/ads/, resolved here.

const stems = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([p, url]) => [p.slice(p.lastIndexOf("/") + 1, -".jpg".length), url]));
const covers = stems(import.meta.glob<string>("../assets/leadmagnets/*.jpg", { eager: true, import: "default" }));
const adImages = stems(import.meta.glob<string>("../assets/ads/*.jpg", { eager: true, import: "default" }));

export type LinkedInLeadMagnet = {
  id: string;
  title: string;
  variant?: string;
  description?: string;
  pages?: number;
  /** PDF served from public/, e.g. "/leadmagnets/….pdf". */
  file: string;
  cover?: string;
  /** Cover in landscape format (slide-style PDF). */
  landscape?: boolean;
  /** Brand whose campaign uses it; default Hansea Invest. */
  brand?: "hansea-invest" | "hswg";
};

export type LinkedInAd = {
  id: string;
  name: string;
  status: "active" | "off";
  image?: string;
  leadMagnet?: string;
  spend: number | null;
  impressions: number | null;
  clicks: number | null;
  leads: number | null;
};

export type LinkedInCampaign = {
  id: string;
  name: string;
  status: "active" | "off";
  objective?: string;
  start?: string;
  dailyBudget?: number | null;
  leadMagnet?: string;
  spend: number | null;
  impressions: number | null;
  clicks: number | null;
  leads: number | null;
  note?: string;
  /** Lead status per HubSpot stage (counts only), e.g. [{label:"Neue Leads", group:"open", count:4}]. */
  leadStatus?: { label: string; group: "closing" | "open" | "disqualified"; count: number }[];
  leadStatusSource?: string;
  ads: LinkedInAd[];
};

/** Funnel totals from the agency's reporting, ad spend to closed deal. Rates are derived in the UI. */
export type LinkedInTotals = {
  period: string;
  spend: number | null;
  impressions: number | null;
  clicks: number | null;
  leads: number | null;
  /** Termine vereinbart */
  termine: number | null;
  /** Anrufe der Setter, and how many of them did not reach the lead */
  setterCalls: number | null;
  notReached: number | null;
  /** Qualifiziert → Closing Call */
  qualified: number | null;
  closingsPlanned: number | null;
  closingsHeld: number | null;
  /** Abschlüsse */
  deals: number | null;
  revenueNet: number | null;
  /** 1. Rate (cash received so far) */
  firstInstallment: number | null;
};

export type LinkedInReport = {
  asOf: string;
  updatedAt: string;
  agency: string;
  platform: string;
  note: string;
  totalsSource?: string;
  totals?: LinkedInTotals;
  /** Hansea Invest totals per month (spend, clicks, leads, monthly budget). */
  months?: { label: string; spend: number; clicks: number; leads: number; budget?: number }[];
  leadMagnets: LinkedInLeadMagnet[];
  campaigns: LinkedInCampaign[];
};

function resolve(r: LinkedInReport): LinkedInReport {
  return {
    ...r,
    leadMagnets: r.leadMagnets.map((m) => ({ ...m, cover: m.cover ? covers[m.cover] : undefined })),
    campaigns: r.campaigns.map((c) => ({ ...c, ads: c.ads.map((a) => ({ ...a, image: a.image ? adImages[a.image] : undefined })) })),
  };
}

function isLinkedInReport(raw: unknown): raw is LinkedInReport {
  const r = raw as Partial<LinkedInReport> | null;
  return !!r && typeof r.asOf === "string" && Array.isArray(r.leadMagnets) && Array.isArray(r.campaigns);
}

/** The bundled report right away, swapped for the live /data/linkedin-report.json once it loads. */
export function useLinkedInReport(): LinkedInReport {
  const [report, setReport] = useState(() => resolve(bundledReport as LinkedInReport));
  useEffect(() => {
    let cancelled = false;
    fetch("/data/linkedin-report.json", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        if (!cancelled && isLinkedInReport(raw)) setReport(resolve(raw));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return report;
}
