/* Hanseatische Wohnungsgenossenschaft eG: Startseite. */
(function () {
  var root = document.documentElement
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches

  /* Header: Schatten nach dem ersten Scrollen; beim Runterscrollen weg, beim Hochscrollen wieder da. */
  var head = document.querySelector('.site-head')
  var lastY = scrollY
  function onScroll () {
    var y = scrollY
    head.classList.toggle('scrolled', y > 8)
    if (!root.classList.contains('menu-open')) head.classList.toggle('away', y > 320 && y > lastY + 2)
    if (y < lastY - 2) head.classList.remove('away')
    lastY = y
  }
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  /* Mobiles Menü */
  var menuBtn = document.querySelector('.menu-btn')
  function setMenu (open) {
    root.classList.toggle('menu-open', open)
    menuBtn.setAttribute('aria-expanded', String(open))
  }
  menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')) })
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false) }) })
  addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false) })

  /* Bewegung nur auf Bildern, Videos und Grafiken (.rise), gestaffelt; Grafiken zeichnen sich (.anim). */
  if (!reduce && 'IntersectionObserver' in window) {
    var STAGGER = 90, MAX = 540
    var io = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting })
        .map(function (e) { return e.target })
        .sort(function (a, b) { var r = a.getBoundingClientRect(), s = b.getBoundingClientRect(); return r.top - s.top || r.left - s.left })
        .forEach(function (el, i) {
          el.style.setProperty('--d', Math.min(i * STAGGER, MAX) + 'ms')
          el.classList.add('in')
          io.unobserve(el)
        })
    }, { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('.rise,.anim').forEach(function (el) {
      var r = el.getBoundingClientRect()
      if (r.top < innerHeight && r.bottom > 0 && el.classList.contains('rise')) return // schon sichtbar: nicht verstecken
      if (el.classList.contains('rise')) el.classList.add('armed')
      io.observe(el)
    })
    root.classList.add('motion')

    /* Zeitstrahl: goldene Linie füllt sich mit dem Scrollen */
    var tl = document.querySelector('.tl')
    function fill () {
      if (!tl) return
      var r = tl.getBoundingClientRect(), mid = innerHeight * 0.6
      var p = Math.max(0, Math.min(1, (mid - r.top) / r.height))
      tl.style.setProperty('--tl', p.toFixed(3))
    }
    addEventListener('scroll', fill, { passive: true }); addEventListener('resize', fill); fill()
  } else {
    document.querySelectorAll('.anim').forEach(function (el) { el.classList.remove('anim') })
  }

  /* YouTube erst nach Klick laden (youtube-nocookie) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.play'); if (!b) return
    var w = b.closest('.video'); var id = w && w.dataset.youtube; if (!id) return
    var img = w.querySelector('img'), f = document.createElement('iframe')
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0'
    f.title = (img && img.alt) || w.getAttribute('aria-label') || 'Video'
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
    f.allowFullscreen = true
    f.referrerPolicy = 'strict-origin-when-cross-origin'
    if (img) img.replaceWith(f); else w.appendChild(f)
    w.style.backgroundImage = 'none'
    b.remove()
  })

  /* Spotify-Player erst nach Klick laden */
  document.querySelectorAll('.spotify').forEach(function (box) {
    var btn = box.querySelector('.spotify-btn'); if (!btn) return
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe')
      f.src = box.dataset.src
      f.title = 'Podcast „Cashflow statt Cappuccino“ auf Spotify'
      f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
      f.allowFullscreen = true
      f.loading = 'lazy'
      box.innerHTML = ''
      box.appendChild(f)
    })
  })

  /* FAQ: alle Fragen ein-/ausblenden */
  var faq = document.querySelector('.faq-more'), allBtn = document.querySelector('.faq-all')
  if (faq && allBtn) {
    var n = faq.querySelectorAll('details').length
    allBtn.addEventListener('click', function () {
      var on = !faq.classList.contains('all')
      faq.classList.toggle('all', on)
      allBtn.textContent = on ? 'Weniger anzeigen' : 'Alle ' + n + ' Fragen anzeigen'
      allBtn.setAttribute('aria-expanded', String(on))
      if (!on) document.getElementById('faq').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    })
  }
})();

/* Hansea-Grow-Mockup: Website-Screen perspektivisch auf das Handy im Foto legen. */
(function () {
  var Q = [[574.0, 289.6], [909.8, 292.2], [891.8, 995.6], [561.9, 993.0]], W = 375, H = 786, BASE = 1100
  function solve (A, b) { var n = b.length, i, r, c, t, f; for (i = 0; i < n; i++) { var m = i; for (r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; t = A[i]; A[i] = A[m]; A[m] = t; t = b[i]; b[i] = b[m]; b[m] = t; for (r = i + 1; r < n; r++) { f = A[r][i] / A[i][i]; for (c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i] } } var x = new Array(n); for (i = n - 1; i >= 0; i--) { var s = b[i]; for (c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i] } return x }
  function matrix (k) {
    var src = [[0, 0], [W, 0], [W, H], [0, H]], A = [], b = []
    for (var i = 0; i < 4; i++) { var x = src[i][0], y = src[i][1], u = Q[i][0] * k, v = Q[i][1] * k; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v) }
    var h = solve(A, b)
    return 'matrix3d(' + [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].join(',') + ')'
  }
  function apply (m) { var s = m.querySelector('.hg-screen'); if (!s || !m.clientWidth) return; s.style.transform = matrix(m.clientWidth / BASE); s.classList.add('ready') }
  document.querySelectorAll('.hg-mock').forEach(function (m) {
    apply(m)
    if ('ResizeObserver' in window) new ResizeObserver(function () { apply(m) }).observe(m)
    else addEventListener('resize', function () { apply(m) })
  })
})();

/* Kontaktformular: sendet an das HubSpot-Formular 612d4d58… (Portal 19607021) über die Forms-API, Optik bleibt unsere eigene. */
(function () {
  var PORTAL = '19607021', FORM = '612d4d58-0b0e-4dac-8a31-ab873e03c340', SUB_TYPE = 12241387
  var URL = 'https://api.hsforms.com/submissions/v3/integration/submit/' + PORTAL + '/' + FORM
  var TXT_PROCESS = 'Mit dem Absenden willige ich ein, dass die angegebenen personenbezogenen Daten verarbeitet werden, um meine Anfrage zu bearbeiten und mir die angeforderten Inhalte bereitzustellen.'
  var TXT_COMM = 'Ich willige ein, dass die Gerlach Verwaltungs- und Beteiligungsgesellschaft mbH sowie die mit ihr verbundenen Unternehmen (§§ 15 ff. AktG) meine Kontaktdaten nutzen, um mich per E-Mail und Telefon zu kontaktieren.'
  var CALL = 'Bitte versuche es erneut oder ruf uns an: +49 40 22862372-0.'
  function cookie (n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : '' }
  function showError (f, msg) { f.querySelector('.hsf-error').textContent = msg || '' }
  function validate (f) {
    var bad = null
    f.querySelectorAll('.hsf-in').forEach(function (i) {
      var v = i.value.trim(), ok = !!v
      if (ok && i.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      if (ok && i.type === 'tel') ok = /^\+?[\d\s()\-./x]{6,}$/.test(v)
      i.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = i
    })
    if (bad) { bad.focus(); showError(f, 'Bitte fülle alle Pflichtfelder korrekt aus.'); return false }
    return true
  }
  document.addEventListener('input', function (e) {
    if (!e.target.classList || !e.target.classList.contains('hsf-in')) return
    e.target.removeAttribute('aria-invalid')
    var f = e.target.form; if (f && !f.querySelector('[aria-invalid="true"]')) showError(f, '')
  })
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.classList || !f.classList.contains('hsf')) return
    e.preventDefault(); showError(f, '')
    if (!validate(f)) return
    var v = function (n) { return f.elements[n].value.trim() }
    var body = {
      submittedAt: Date.now(),
      fields: [
        { objectTypeId: '0-1', name: 'firstname', value: v('firstname') },
        { objectTypeId: '0-1', name: 'lastname', value: v('lastname') },
        { objectTypeId: '0-1', name: 'email', value: v('email') },
        { objectTypeId: '0-1', name: 'weitere_telefonnummer', value: v('weitere_telefonnummer').replace(/[\s/]/g, '') }
      ],
      context: { pageUri: location.href, pageName: document.title || 'Hanseatische Wohnungsgenossenschaft eG' },
      legalConsentOptions: { consent: { consentToProcess: true, text: TXT_PROCESS,
        communications: [{ value: !!f.elements.kommunikation.checked, subscriptionTypeId: SUB_TYPE, text: TXT_COMM }] } }
    }
    var hutk = cookie('hubspotutk'); if (hutk) body.context.hutk = hutk
    var btn = f.querySelector('.hsf-submit'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Wird gesendet …'
    fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {} }).then(function (j) { return { ok: r.ok, j: j } }) })
      .then(function (res) {
        if (!res.ok) {
          var errs = (res.j && res.j.errors) || []
          var msg = errs.some(function (x) { return /EMAIL/.test(x.errorType || '') || /email/.test(x.message || '') }) ? 'Bitte prüfe Deine E-Mail-Adresse.'
            : errs.some(function (x) { return /phone|telefon/i.test(x.message || '') }) ? 'Bitte prüfe Deine Telefonnummer.'
              : 'Das hat leider nicht geklappt. ' + CALL
          throw new Error(msg)
        }
        var w = f.closest('.hsf-wrap'), done = w && w.querySelector('.hsf-done')
        if (w) w.classList.add('is-sent'); if (done) { done.setAttribute('tabindex', '-1'); done.focus() }
      })
      .catch(function (err) { showError(f, err && err.message && !/fetch/i.test(err.message) ? err.message : 'Keine Verbindung. ' + CALL) })
      .then(function () { btn.disabled = false; btn.textContent = label })
  })
})();

/* Siegel: Klick vergrößert */
(function () {
  var box = document.querySelector('.seal-box')
  if (!box || typeof box.showModal !== 'function') return
  var img = box.querySelector('img'), cap = box.querySelector('p')
  document.querySelectorAll('.seal').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.querySelector('img')
      img.src = i.currentSrc || i.src; img.alt = i.alt
      cap.innerHTML = b.querySelector('span').innerHTML
      box.showModal()
    })
  })
  box.querySelector('.seal-close').addEventListener('click', function () { box.close() })
  box.addEventListener('click', function (e) {
    var r = box.getBoundingClientRect()
    if (e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) box.close()
  })
})();
