import { useState, type ReactNode } from "react";

// Visual one-page overview of the Affiliate strategy. The content (Summary) is not in
// the repository: public/api/affiliate.php serves it from the server, together with
// the full text (shown collapsed as "Langfassung").

export type Summary = {
  title: string;
  subtitle?: string;
  asOf?: string;
  keyFacts: { value: string; label: string; sub?: string }[];
  goals?: string[];
  brands?: { name: string; short: string; tone: "go" | "caution"; verdict: string; points: string[] }[];
  ladder?: { title: string; steps: { label: string; who: string; value: string }[]; note?: string };
  benchmarks?: { name: string; model: string; type: string }[];
  benchmarkNote?: string;
  influencers?: { rank: number; name: string; handle?: string; brand: string; focus: string; idea: string; url?: string }[];
  moreInfluencers?: string[];
  influencerNote?: string;
  agencies?: { name: string; note: string; top?: boolean }[];
  tiers?: { name: string; term: string; pay: string }[];
  tierNote?: string;
  ambassador?: { title: string; text: string; journey?: string[]; event?: { title: string; text: string } };
  budget?: { title: string; scenarios: { label: string; provision: number; fees: number }[]; fixed?: string; cap?: string; note?: string };
  channels?: {
    title: string;
    groups: { name: string; sub?: string; items: { name: string; priority: string; url?: string; why: string; rules: string[]; fees?: { headline: string; lines?: string[] } }[] }[];
    general?: string[];
    feeNote?: string;
  };
  model?: { steps: { label: string; value: string; strong?: boolean }[]; results: { value: string; label: string }[]; note?: string };
  phases?: { when: string; title: string; items: string[] }[];
  tracking?: { flow: string[]; note?: string };
  guardrails?: string[];
  team?: { who: string; what: string }[];
  decisions?: string[];
};

const eur = (n: number) => n.toLocaleString("de-DE") + " €";

function Section({ kicker, title, children, aside }: { kicker: string; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-md border border-navy/8 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-koralle">{kicker}</span>
          <h2 className="mt-1 font-serif-display text-[21px] leading-tight text-navy sm:text-[24px]">{title}</h2>
        </div>
        {aside}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

const Note = ({ children }: { children?: ReactNode }) =>
  children ? <p className="mt-4 text-[12px] leading-relaxed text-muted [overflow-wrap:anywhere]">{children}</p> : null;

const prioTone = (p: string) =>
  /sehr hoch/i.test(p) ? "bg-koralle text-white" : /^hoch/i.test(p) ? "bg-navy text-white" : /niedrig/i.test(p) ? "bg-mist text-muted" : "bg-navy/10 text-navy";

const brandTone = (b: string) =>
  b === "HWG" ? "bg-navy text-white" : b === "Beide" ? "bg-gold text-navy" : "bg-koralle/15 text-koralle";

export function Overview({ s, longVersion }: { s: Summary; longVersion: ReactNode }) {
  const [showLong, setShowLong] = useState(false);
  const maxScenario = Math.max(1, ...(s.budget?.scenarios.map((x) => x.provision + x.fees) ?? [1]));

  return (
    <>
      {/* Hero */}
      <section className="bg-navy px-5 pb-10 pt-9 text-white sm:px-8 lg:px-11">
        <div className="mx-auto max-w-[1240px]">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-koralle">
            Konzept · Entwurf zur Freigabe{s.asOf ? ` · Stand ${s.asOf}` : ""}
          </span>
          <h1 className="mt-2 max-w-[900px] font-serif-display text-[28px] leading-tight sm:text-[40px]">{s.title}</h1>
          {s.subtitle && <p className="mt-3 max-w-[820px] text-[13.5px] leading-relaxed text-white/70">{s.subtitle}</p>}
          <div className={`mt-7 grid gap-3 ${s.keyFacts.length === 1 ? "max-w-[560px]" : "grid-cols-2 lg:grid-cols-4"}`}>
            {s.keyFacts.map((k) => (
              <div key={k.label} className="rounded-md bg-white/[0.07] p-4 ring-1 ring-white/10">
                <div className="font-serif-display text-[24px] leading-none text-gold sm:text-[30px] [font-variant-numeric:tabular-nums]">{k.value}</div>
                <div className="mt-2 text-[12.5px] font-bold leading-snug">{k.label}</div>
                {k.sub && <div className="mt-1 text-[11.5px] leading-snug text-white/55">{k.sub}</div>}
              </div>
            ))}
          </div>
          {s.goals && (
            <div className="mt-6 flex flex-wrap gap-2">
              {s.goals.map((g) => (
                <span key={g} className="rounded-full bg-white/10 px-3 py-1 text-[11.5px] text-white/85">
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-5 py-8 sm:px-8 lg:px-11">
        {/* Brands */}
        {s.brands && (
          <div className="grid gap-5 md:grid-cols-2">
            {s.brands.map((b) => (
              <div key={b.name} className={`min-w-0 rounded-md border-t-4 bg-white p-5 sm:p-6 ${b.tone === "go" ? "border-emerald-500" : "border-gold"}`}>
                <div className="flex items-start justify-between gap-3">
                  <h2 lang="de" className="min-w-0 font-serif-display text-[21px] leading-tight text-navy hyphens-auto [overflow-wrap:anywhere]">{b.name}</h2>
                  <span className="shrink-0 rounded-full bg-navy/5 px-2.5 py-1 text-[11px] font-bold text-navy">{b.short}</span>
                </div>
                <div className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${b.tone === "go" ? "bg-emerald-50 text-emerald-700" : "bg-gold/20 text-navy"}`}>
                  {b.tone === "go" ? "✓" : "!"} {b.verdict}
                </div>
                <ul className="mt-4 space-y-2 text-[13px] leading-snug text-navy/85">
                  {b.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-koralle" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Channels */}
        {s.channels && (
          <Section kicker="Kanäle & Plattformen" title={s.channels.title}>
            <div className="flex flex-col gap-6">
              {s.channels.groups.map((g) => (
                <div key={g.name}>
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-navy">{g.name}</h3>
                    {g.sub && <span className="text-[12px] text-muted">{g.sub}</span>}
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {g.items.map((c) => (
                      <div key={c.name} className="flex flex-col rounded-md border border-navy/10 p-4">
                        <div className="flex items-start justify-between gap-2">
                          {c.url ? (
                            <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-[15px] font-bold leading-tight text-navy hover:text-koralle">
                              {c.name}
                            </a>
                          ) : (
                            <span className="text-[15px] font-bold leading-tight text-navy">{c.name}</span>
                          )}
                          <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-bold ${prioTone(c.priority)}`}>{c.priority}</span>
                        </div>
                        <div className="mt-3 text-[10.5px] font-bold uppercase tracking-[0.1em] text-koralle">Warum</div>
                        <p className="mt-1 text-[12.5px] leading-snug text-navy/85">{c.why}</p>
                        {c.fees && (
                          <div className="mt-3 rounded-md bg-mist px-3 py-2">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted">Gebühren</span>
                              <span className="text-right text-[12.5px] font-bold text-navy">{c.fees.headline}</span>
                            </div>
                            {c.fees.lines && (
                              <ul className="mt-1 space-y-0.5 text-[11.5px] leading-snug text-muted">
                                {c.fees.lines.map((l) => (
                                  <li key={l}>· {l}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                        <div className="mt-3 text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted">Regeln</div>
                        <ul className="mt-1 space-y-1 text-[12px] leading-snug text-muted">
                          {c.rules.map((r) => (
                            <li key={r} className="flex gap-1.5">
                              <span className="text-navy/40">✓</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Note>{s.channels.feeNote}</Note>
            {s.channels.general && (
              <div className="mt-6 rounded-md bg-gold/15 p-4">
                <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-navy">Gilt für alle Kanäle</div>
                <ul className="mt-2 grid gap-1.5 text-[12.5px] leading-snug text-navy/85 md:grid-cols-2">
                  {s.channels.general.map((g) => (
                    <li key={g} className="flex gap-2">
                      <span className="font-bold text-navy">§</span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* Pay ladder + budget */}
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          {s.ladder && (
            <Section kicker="Vergütung HWG" title={s.ladder.title}>
              <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-4">
                {s.ladder.steps.map((st, i) => (
                  <div key={st.label} className="flex flex-col">
                    <div className="text-center font-serif-display text-[17px] leading-tight text-navy sm:text-[19px] [font-variant-numeric:tabular-nums]">{st.value}</div>
                    <div
                      className="mt-2 rounded-t-[4px] bg-gradient-to-t from-navy to-navy-light"
                      style={{ height: 28 + i * 26, opacity: 0.55 + i * 0.15 }}
                    />
                    <div className="mt-2 text-[12px] font-bold leading-snug text-navy">{st.label}</div>
                    <div className="text-[11px] leading-snug text-muted">{st.who}</div>
                  </div>
                ))}
              </div>
              <Note>{s.ladder.note}</Note>
            </Section>
          )}
          {s.budget && (
            <Section kicker="Kosten" title={s.budget.title}>
              <div className="space-y-3">
                {s.budget.scenarios.map((sc) => {
                  const total = sc.provision + sc.fees;
                  return (
                    <div key={sc.label}>
                      <div className="flex justify-between gap-3 text-[13px]">
                        <span className="font-bold text-navy">{sc.label}</span>
                        <span className="whitespace-nowrap font-bold text-navy [font-variant-numeric:tabular-nums]">{eur(total)}</span>
                      </div>
                      <div className="mt-1.5 flex h-3 overflow-hidden rounded-full bg-mist" style={{ width: `${(total / maxScenario) * 100}%` }}>
                        <div className="bg-navy" style={{ width: `${(sc.provision / total) * 100}%` }} />
                        <div className="flex-1 bg-koralle" />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-4 text-[11px] text-muted">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-navy" />Provisionen</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-koralle" />Netzwerkgebühr</span>
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {s.budget.cap && (
                  <div className="rounded-md bg-navy p-3 text-[12px] leading-snug text-white/85">
                    <div className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-gold">Kostendeckel</div>
                    {s.budget.cap}
                  </div>
                )}
                {s.budget.fixed && (
                  <div className="rounded-md bg-mist p-3 text-[12px] leading-snug text-navy/85">
                    <div className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted">Fixkosten</div>
                    {s.budget.fixed}
                  </div>
                )}
              </div>
              <Note>{s.budget.note}</Note>
            </Section>
          )}
        </div>

        {/* Model calculation */}
        {s.model && (
          <Section kicker="Modellrechnung" title="Was ein qualifizierter Lead kosten würde">
            <div className="grid gap-5 md:grid-cols-[1fr_1.2fr] md:items-center">
              <div className="space-y-1.5 text-[13px]">
                {s.model.steps.map((st) => (
                  <div key={st.label} className={`flex justify-between gap-3 ${st.strong ? "border-t border-navy/15 pt-2 font-bold text-navy" : "text-navy/80"}`}>
                    <span>{st.label}</span>
                    <span className="whitespace-nowrap [font-variant-numeric:tabular-nums]">{st.value}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {s.model.results.map((r, i) => (
                  <div key={r.label} className={`rounded-md p-3 text-center sm:p-4 ${i === s.model!.results.length - 1 ? "bg-koralle text-white" : "bg-mist text-navy"}`}>
                    <div className="font-serif-display text-[22px] leading-none sm:text-[28px] [font-variant-numeric:tabular-nums]">{r.value}</div>
                    <div className={`mt-2 text-[11px] leading-snug ${i === s.model!.results.length - 1 ? "text-white/85" : "text-muted"}`}>{r.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <Note>{s.model.note}</Note>
          </Section>
        )}

        {/* Benchmarks */}
        {s.benchmarks && (
          <Section kicker="Wettbewerb" title="Was andere pro Ergebnis zahlen">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {s.benchmarks.map((b) => (
                <div key={b.name} className="rounded-md bg-mist px-3.5 py-2.5">
                  <div className="flex justify-between gap-2 text-[12.5px]">
                    <span className="font-bold text-navy">{b.name}</span>
                    <span className="text-right text-[11px] text-muted">{b.type}</span>
                  </div>
                  <div className="mt-0.5 text-[13px] font-semibold text-koralle">{b.model}</div>
                </div>
              ))}
            </div>
            <Note>{s.benchmarkNote}</Note>
          </Section>
        )}

        {/* Influencers */}
        {s.influencers && (
          <Section kicker="Finfluencer" title="Top 5 für die erste Ansprache">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {s.influencers.map((f) => (
                <a
                  key={f.name}
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col rounded-md border border-navy/10 p-4 transition-colors hover:border-koralle"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy font-serif-display text-[14px] text-white">{f.rank}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${brandTone(f.brand)}`}>{f.brand}</span>
                  </div>
                  <div className="mt-3 text-[14px] font-bold leading-tight text-navy group-hover:text-koralle">{f.name}</div>
                  {f.handle && <div className="text-[11.5px] text-muted">{f.handle}</div>}
                  <div className="mt-2 text-[12px] leading-snug text-navy/80">{f.focus}</div>
                  <div className="mt-auto pt-3 text-[11.5px] italic leading-snug text-muted">„{f.idea}“</div>
                </a>
              ))}
            </div>
            {s.moreInfluencers && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="mr-1 self-center text-[11px] font-bold uppercase tracking-[0.08em] text-navy/50">Weitere</span>
                {s.moreInfluencers.map((m) => (
                  <span key={m} className="rounded-full bg-mist px-2.5 py-1 text-[11.5px] text-navy/80">
                    {m}
                  </span>
                ))}
              </div>
            )}
            {s.agencies && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="mr-1 self-center text-[11px] font-bold uppercase tracking-[0.08em] text-navy/50">Agenturen & Tools</span>
                {s.agencies.map((a) => (
                  <span key={a.name} className={`rounded-md px-2.5 py-1.5 text-[11.5px] ${a.top ? "bg-navy text-white" : "bg-mist text-navy/80"}`}>
                    <b>{a.name}</b> · {a.note}
                  </span>
                ))}
              </div>
            )}
            <Note>{s.influencerNote}</Note>
          </Section>
        )}

        {/* Ambassador */}
        {(s.tiers || s.ambassador) && (
          <Section kicker="Brand Ambassadors" title={s.ambassador?.title ?? "Partnerstufen"}>
            {s.tiers && (
              <div className="grid gap-3 sm:grid-cols-3">
                {s.tiers.map((t, i) => (
                  <div key={t.name} className="rounded-md p-4" style={{ background: `rgba(20,26,70,${0.04 + i * 0.05})` }}>
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-koralle">Stufe {i + 1}</div>
                    <div className="mt-1 text-[15px] font-bold text-navy">{t.name}</div>
                    <div className="mt-2 text-[12px] text-navy/80">{t.term}</div>
                    <div className="text-[12px] text-muted">{t.pay}</div>
                  </div>
                ))}
              </div>
            )}
            <Note>{s.tierNote}</Note>
            {s.ambassador && (
              <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div>
                  <p className="text-[13px] leading-relaxed text-navy/85">{s.ambassador.text}</p>
                  {s.ambassador.journey && (
                    <ol className="mt-4 flex flex-wrap items-center gap-y-2 text-[11.5px]">
                      {s.ambassador.journey.map((j, i) => (
                        <li key={j} className="flex items-center">
                          <span className="rounded-full border border-navy/15 px-2.5 py-1 text-navy">{j}</span>
                          {i < s.ambassador!.journey!.length - 1 && <span className="px-1 text-koralle">→</span>}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
                {s.ambassador.event && (
                  <div className="rounded-md bg-navy p-4 text-white">
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-gold">Event</div>
                    <div className="mt-1 font-serif-display text-[18px]">{s.ambassador.event.title}</div>
                    <p className="mt-2 text-[12px] leading-relaxed text-white/75">{s.ambassador.event.text}</p>
                  </div>
                )}
              </div>
            )}
          </Section>
        )}

        {/* Timeline */}
        {s.phases && (
          <Section kicker="Zeitplan" title="In vier Schritten zur Entscheidung">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {s.phases.map((ph, i) => (
                <div key={ph.title} className="relative">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-koralle text-[13px] font-bold text-white">{i + 1}</span>
                    <div className="hidden h-[2px] flex-1 bg-koralle/25 lg:block" />
                  </div>
                  <div className="mt-3 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{ph.when}</div>
                  <div className="text-[15px] font-bold text-navy">{ph.title}</div>
                  <ul className="mt-2 space-y-1 text-[12px] leading-snug text-navy/80">
                    {ph.items.map((it) => (
                      <li key={it}>· {it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {s.tracking && (
              <div className="mt-6 rounded-md bg-mist p-4">
                <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-navy/60">Tracking</div>
                <div className="mt-2 flex flex-wrap items-center gap-y-2 text-[11.5px]">
                  {s.tracking.flow.map((f, i) => (
                    <span key={f} className="flex items-center">
                      <span className="rounded-md bg-white px-2.5 py-1 font-semibold text-navy ring-1 ring-navy/10">{f}</span>
                      {i < s.tracking!.flow.length - 1 && <span className="px-1 text-koralle">→</span>}
                    </span>
                  ))}
                </div>
                <Note>{s.tracking.note}</Note>
              </div>
            )}
          </Section>
        )}

        {/* Guardrails + decisions */}
        <div className={`grid gap-5 ${s.guardrails && s.decisions ? "lg:grid-cols-2" : ""}`}>
          {s.guardrails && (
            <Section kicker="Leitplanken" title="Recht & Qualität">
              <ul className="space-y-2.5 text-[13px] leading-snug text-navy/85">
                {s.guardrails.map((g) => (
                  <li key={g} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/25 text-[11px] font-bold text-navy">§</span>
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {s.decisions && (
            <Section kicker="Nächster Schritt" title="Entscheidungen der Geschäftsführung">
              <ul className="space-y-2.5 text-[13px] leading-snug text-navy/85">
                {s.decisions.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <span className="mt-0.5 h-5 w-5 shrink-0 rounded-[4px] border-2 border-koralle" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        {s.team && (
          <Section kicker="Team" title="Wer was übernimmt">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {s.team.map((t) => (
                <div key={t.who} className="rounded-md bg-mist px-3 py-2.5">
                  <div className="text-[12.5px] font-bold text-navy">{t.who}</div>
                  <div className="text-[11.5px] leading-snug text-muted">{t.what}</div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Long version */}
        <div className="flex flex-col items-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => setShowLong((v) => !v)}
            className="rounded-[3px] border border-navy/15 bg-white px-5 py-2.5 text-[12.5px] font-bold text-navy hover:border-koralle hover:text-koralle"
          >
            {showLong ? "Langfassung ausblenden ▴" : "Langfassung mit allen Details anzeigen ▾"}
          </button>
          {showLong && <div className="w-full max-w-[900px]">{longVersion}</div>}
        </div>
      </div>
    </>
  );
}
