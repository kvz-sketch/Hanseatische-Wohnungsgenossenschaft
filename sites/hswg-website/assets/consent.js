/*
 * Google Tag Manager (GTM-TH3C3NBH), erst nach Zustimmung.
 *
 * Wie auf hanseainvest.de: kleiner Cookie-Hinweis mit gleichwertigen Knöpfen
 * „Ablehnen“ und „Akzeptieren“. Die Wahl liegt 12 Monate im eigenen Cookie
 * hswg_consent ("granted" oder "denied"). Google wird erst nach „Akzeptieren“
 * angefragt. Consent Mode startet mit allem auf "denied"; nach Zustimmung wird
 * analytics_storage freigegeben, Werbe-Speicher bleibt aus. Jeder Link auf
 * #cookie-einstellungen (Footer) öffnet den Hinweis wieder.
 */
(function () {
  var GTM = 'GTM-TH3C3NBH'
  var COOKIE = 'hswg_consent'
  window.dataLayer = window.dataLayer || []
  function gtag () { dataLayer.push(arguments) }
  window.gtag = window.gtag || gtag
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 })

  function read () { var m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=(granted|denied)')); return m ? m[1] : null }
  function store (v) { document.cookie = COOKIE + '=' + v + '; Max-Age=' + 60 * 60 * 24 * 365 + '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '') }
  function removeGoogleCookies () {
    var host = location.hostname.replace(/^www\./, '')
    document.cookie.split('; ').forEach(function (c) {
      var name = c.split('=')[0]
      if (/^(_ga|_gid|_gat|_gcl)/.test(name)) {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) { document.cookie = name + '=; Max-Age=0; Path=/' + d })
      }
    })
  }

  var loaded = false
  function load () {
    gtag('consent', 'update', { analytics_storage: 'granted' })
    if (loaded) return
    loaded = true
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    gtag('js', new Date())
    var s = document.createElement('script')
    s.async = true
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM
    document.head.appendChild(s)
  }

  var box
  function build () {
    box = document.createElement('div')
    box.className = 'hswg-consent'
    box.id = 'hswg-consent'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-modal', 'false')
    box.setAttribute('aria-labelledby', 'hswg-consent-title')
    box.hidden = true
    box.innerHTML =
      '<p class="hswg-consent__title" id="hswg-consent-title">Cookies für Statistik</p>' +
      '<p class="hswg-consent__text">Mit Deiner Zustimmung laden wir den Google Tag Manager, um zu verstehen, wie unsere Website genutzt wird. Du kannst Deine Wahl jederzeit unter „Cookie-Einstellungen“ ändern. Mehr dazu in der <a href="cookie-richtlinie.html">Cookie-Richtlinie</a>.</p>' +
      '<div class="hswg-consent__actions"><button type="button" data-consent="denied">Ablehnen</button><button type="button" data-consent="granted">Akzeptieren</button></div>'
    var st = document.createElement('style')
    st.textContent =
      '.hswg-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:440px;margin-left:auto;padding:22px 24px;border-radius:8px;background:#141a46;color:#e3e4ee;font:400 14px/1.55 Inter,system-ui,sans-serif;box-shadow:0 24px 60px -20px rgba(14,19,56,.6)}' +
      '.hswg-consent[hidden]{display:none}' +
      '.hswg-consent__title{margin:0 0 6px;color:#fff;font-weight:700;font-size:15px}' +
      '.hswg-consent__text{margin:0 0 16px}.hswg-consent__text a{color:#e6c978}' +
      '.hswg-consent__actions{display:flex;gap:10px}' +
      '.hswg-consent__actions button{flex:1;padding:11px 16px;border-radius:4px;border:2px solid #ddb851;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer}' +
      '.hswg-consent__actions [data-consent="denied"]{background:transparent;color:#fff}' +
      '.hswg-consent__actions [data-consent="granted"]{background:#ddb851;color:#141a46}' +
      '.hswg-consent__actions button:focus-visible{outline:2px solid #fff;outline-offset:2px}'
    document.head.appendChild(st)
    document.body.appendChild(box)
    box.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-consent')
      if (v) choose(v)
    })
  }
  function choose (v) {
    store(v)
    box.hidden = true
    if (v === 'granted') load()
    else { gtag('consent', 'update', { analytics_storage: 'denied' }); removeGoogleCookies() }
  }
  function open () { box.hidden = false; box.querySelector('button').focus() }

  var choice = read()
  if (choice === 'granted') load()

  function init () {
    build()
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href$="#cookie-einstellungen"]')
      if (!a) return
      e.preventDefault()
      open()
    })
    if (!choice) box.hidden = false
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})();
