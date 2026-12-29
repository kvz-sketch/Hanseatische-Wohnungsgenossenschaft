const cfg = window.IMMO_CONFIG || {}
const $ = (id) => document.getElementById(id)

// Links aus config.js. Ohne Adresse: in der Navigation ausgeblendet, im Text reiner Text.
for (const a of document.querySelectorAll('[data-link]')) {
  const url = cfg[a.dataset.link]
  if (!url) continue
  a.href = url
  a.hidden = false
  a.target = '_blank'
  a.rel = 'noopener'
}

const nav = $('nav')
const menu = document.querySelector('.menu')
const setMenu = (open) => {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false))
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false))

// Fester Button auf dem Handy: weg, solange Hero oder Formular zu sehen sind.
const sticky = document.querySelector('.stickycta')
const visible = new Set()
const io = new IntersectionObserver((entries) => {
  for (const e of entries) visible[e.isIntersecting ? 'add' : 'delete'](e.target)
  sticky.classList.toggle('away', visible.size > 0)
})
io.observe($('start'))
io.observe($('partner-werden'))

// Provisionsrechner
function rechne() {
  const preis = Number($('preis').value)
  const anzahl = Number($('anzahl').value)
  $('preis-out').textContent = IMMO.euro(preis)
  $('anzahl-out').textContent = anzahl
  $('summe').textContent = IMMO.euro(IMMO.provision(preis, anzahl))
  $('formel').textContent = `${anzahl} × ${IMMO.euro(preis)} × 3 %`
}
$('rechner').addEventListener('input', rechne)
$('rechner').addEventListener('submit', (e) => e.preventDefault())
rechne()

// Partner-Potenzial-Check
const check = $('check')
const fragen = [...check.querySelectorAll('fieldset')]
let schritt = 0
let checkErgebnis = ''
function zeige(n, focus) {
  schritt = n
  const fertig = n >= fragen.length
  fragen.forEach((f, i) => (f.hidden = i !== n))
  $('check-back').hidden = n === 0
  $('check-result').hidden = !fertig
  $('check-progress').textContent = fertig ? 'Dein Ergebnis' : `Frage ${n + 1} von ${fragen.length}`
  if (fertig) {
    const r = IMMO.auswerten(Object.fromEntries(new FormData(check)))
    $('check-result').querySelector('h4').textContent = r.titel
    $('check-result').querySelector('p').textContent = r.text
    checkErgebnis = r.crm
    $('check-result').focus()
  } else {
    checkErgebnis = ''
    if (focus) (fragen[n].querySelector('input:checked') || fragen[n].querySelector('input')).focus()
  }
}
// Klick und Enter/Leertaste gehen weiter; Pfeiltasten wechseln nur die Auswahl.
check.addEventListener('click', (e) => {
  if (e.target.matches('input[type=radio]') && e.detail > 0) zeige(schritt + 1, true)
})
check.addEventListener('keydown', (e) => {
  if (!e.target.matches('input[type=radio]') || (e.key !== 'Enter' && e.key !== ' ')) return
  e.preventDefault()
  e.target.checked = true
  zeige(schritt + 1, true)
})
check.addEventListener('submit', (e) => e.preventDefault())
$('check-back').addEventListener('click', () => zeige(schritt - 1, true))
zeige(0, false)

// Bewerbung
const form = $('bewerbung')
// Ohne HubSpot-Formular kann nichts gesendet werden: stattdessen E-Mail und Termin anbieten.
form.hidden = !cfg.hubspotFormId
$('bewerbung-kontakt').hidden = !!cfg.hubspotFormId
const meldungen = {
  firstname: 'Bitte gib deinen Vornamen an.',
  lastname: 'Bitte gib deinen Nachnamen an.',
  email: 'Bitte gib eine gültige E-Mail-Adresse an.',
  phone: 'Bitte gib eine Telefonnummer mit mindestens 6 Ziffern an.',
  affiliate_vermarktung: 'Bitte wähle aus, wie du empfehlen möchtest.',
}
function gueltig(el) {
  if (!el.value.trim() || !el.validity.valid) return false
  return el.name !== 'phone' || el.value.replace(/\D/g, '').length >= 6
}
function pruefe(el) {
  const ok = gueltig(el)
  const id = `${el.id}-err`
  let p = $(id)
  if (!p && !ok) {
    p = document.createElement('p')
    p.id = id
    p.className = 'err'
    el.after(p)
  }
  if (p) p.textContent = ok ? '' : meldungen[el.name]
  el.setAttribute('aria-invalid', !ok)
  if (ok) el.removeAttribute('aria-describedby')
  else el.setAttribute('aria-describedby', id)
  return ok
}
form.addEventListener('input', (e) => e.target.getAttribute('aria-invalid') === 'true' && pruefe(e.target))

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  const fehler = $('form-error')
  fehler.textContent = ''
  const falsch = [...form.querySelectorAll('[required]')].filter((el) => !pruefe(el))
  if (falsch.length) return falsch[0].focus()
  if ($('fax').value) return void (location.href = 'danke.html') // Honeypot

  const mail = 'support@immoaffiliate.de'
  const daten = Object.fromEntries([...new FormData(form)].filter(([k, v]) => k !== 'fax' && v.trim()))
  if (checkErgebnis) daten.affiliate_potenzial_check = checkErgebnis
  // Wortlaut und Zeitpunkt gehören zum Nachweis der Einwilligung.
  if ($('werbung').checked) {
    daten.affiliate_werbeeinwilligung = `${new Date().toISOString()} | ${$('werbung-text').textContent.trim()}`
  }
  const h = IMMO.herkunft(location.search)
  if (Object.keys(h).length) daten.affiliate_herkunft = new URLSearchParams(h).toString()

  const knopf = form.querySelector('button[type=submit]')
  const text = knopf.textContent
  knopf.disabled = true
  knopf.textContent = 'Wird gesendet …'
  try {
    const res = await fetch(
      `https://api.hsforms.com/submissions/v3/integration/submit/${cfg.hubspotPortalId}/${cfg.hubspotFormId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: Object.entries(daten).map(([name, value]) => ({ objectTypeId: '0-1', name, value })),
          context: { pageUri: location.origin + location.pathname, pageName: document.title },
        }),
      },
    )
    if (!res.ok) throw new Error(`HubSpot ${res.status}`)
    location.href = 'danke.html'
  } catch (err) {
    console.error(err)
    fehler.textContent = `Deine Bewerbung konnte nicht gesendet werden. Bitte versuche es noch einmal oder schreib uns an ${mail}.`
    knopf.disabled = false
    knopf.textContent = text
  }
})

// Vorschaubilder der Kampagnen vergrößern
const box = $('lightbox')
for (const b of document.querySelectorAll('.zoom')) {
  b.addEventListener('click', () => {
    const quelle = b.querySelector('img')
    const ziel = box.querySelector('img')
    ziel.src = quelle.src
    ziel.alt = quelle.alt
    box.showModal()
  })
}
box.addEventListener('click', (e) => e.target === box && box.close())
