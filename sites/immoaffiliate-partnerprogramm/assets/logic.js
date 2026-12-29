// Reine Funktionen ohne DOM, damit sie sich testen lassen (logic.test.mjs).
globalThis.IMMO = (() => {
  const SATZ = 3 // Prozent

  const euro = (n) => `${Math.round(n).toLocaleString('de-DE')} €`
  const provision = (preis, anzahl) => (preis * anzahl * SATZ) / 100

  /** Ergebnis des Potenzial-Checks: Text für den Besucher, Zusammenfassung fürs CRM. */
  function auswerten(a) {
    const punkte = ['thema', 'reichweite', 'beziehung'].reduce((s, k) => s + parseInt(a[k], 10), 0)
    const stufe = punkte >= 8 ? 'hoch' : punkte >= 6 ? 'mittel' : 'offen'
    const wege = {
      social: 'Am besten passt eine Content-Kooperation: Du erklärst Immobilien als Kapitalanlage in deinem Stil und verweist auf uns.',
      publisher: 'Am besten passt eine Publisher-Kooperation: Artikel, Newsletter oder ein fester Platz auf deiner Website.',
      netzwerk: 'Am besten passen persönliche Empfehlungen: Du stellst den Kontakt her, wir übernehmen das Gespräch.',
      beratung: 'Am besten passt eine Kooperation neben deiner Beratung. Dafür gelten gesonderte Bedingungen, die wir mit dir besprechen.',
      ads: 'Am besten passt eine Performance-Kooperation. Du nutzt eigene Anzeigen oder unsere Werbemittel und misst alles über deinen Affiliate-Link.',
    }
    const titel = {
      hoch: 'Das klingt nach einer sehr guten Grundlage.',
      mittel: 'Das klingt nach einer guten Grundlage.',
      offen: 'Lass uns gemeinsam schauen, ob es passt.',
    }
    let text = wege[a.kanal]
    if (stufe === 'offen') text += ' Ob dein Netzwerk zu unseren Immobilien passt, klären wir am besten in einem kurzen Gespräch.'
    if (a.gewerbe !== 'ja') text += ' Wichtig: Die Teilnahme richtet sich an gewerblich tätige Partner. Schreib in deiner Bewerbung dazu, was du planst.'
    const crm = `Stufe ${stufe} (${punkte}/9); Kanal: ${a.kanal}; Thema: ${a.thema}; Reichweite: ${a.reichweite}; Beziehung: ${a.beziehung}; Gewerbe: ${a.gewerbe}`
    return { stufe, punkte, titel: titel[stufe], text, crm }
  }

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

  return { euro, provision, auswerten, herkunft }
})()
