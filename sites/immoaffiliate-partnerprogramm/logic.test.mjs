// node --test sites/immoaffiliate-partnerprogramm/
import test from 'node:test'
import assert from 'node:assert/strict'
import './assets/logic.js'
const { euro, provision, auswerten, herkunft } = globalThis.IMMO

test('Provision entspricht den Beispielen im Briefing', () => {
  for (const [preis, soll] of [[200000, 6000], [250000, 7500], [300000, 9000], [350000, 10500], [400000, 12000], [500000, 15000]])
    assert.equal(provision(preis, 1), soll)
  assert.equal(euro(provision(250000, 5)), '37.500 €')
})
test('Potenzial-Check', () => {
  const a = { kanal: 'beratung', thema: '3', reichweite: '3b', beziehung: '3', gewerbe: 'ja' }
  assert.equal(auswerten(a).stufe, 'hoch')
  assert.match(auswerten(a).text, /gesonderte Bedingungen/)
  const b = auswerten({ kanal: 'social', thema: '1', reichweite: '1', beziehung: '1', gewerbe: 'nein' })
  assert.equal(b.stufe, 'offen')
  assert.match(b.text, /gewerblich/)
})
test('Herkunft: nur bekannte Parameter, bereinigt', () => {
  assert.deepEqual(herkunft('?utm_source=linkedin&ref=IA-7K2M9Q&x=1&utm_term=<b>'), { utm_source: 'linkedin', utm_term: 'b', ref: 'IA-7K2M9Q' })
})
