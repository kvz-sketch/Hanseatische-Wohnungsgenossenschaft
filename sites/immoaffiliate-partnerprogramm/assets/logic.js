// Reine Funktionen ohne DOM, damit sie sich testen lassen (logic.test.mjs).
globalThis.IMMO = (() => {
  const SATZ = 3 // Prozent

  const euro = (n) => `${Math.round(n).toLocaleString('de-DE')} €`
  const provision = (preis, anzahl) => (preis * anzahl * SATZ) / 100

  /** Herkunft aus der URL, begrenzt auf bekannte Parameter und harmlose Zeichen. */
  function herkunft(search) {
    const p = new URLSearchParams(search)
    const out = {}
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref']) {
      const v = (p.get(k) || '').replace(/[^\w .\-+]/g, '').slice(0, 100)
      if (v) out[k] = v
    }
    return out
  }

  return { euro, provision, herkunft }
})()
