document.querySelectorAll('.project').forEach(function (card) {
  var more = card.querySelector('.more-text');
  var btn = card.querySelector('.more-btn');
  var dots = card.querySelector('.dots');
  // Button nur zeigen, wenn wirklich weiterer Text hinterlegt ist
  if (!more || !more.textContent.trim()) { btn.style.display = 'none'; return; }
  btn.addEventListener('click', function () {
    var open = more.hidden;
    more.hidden = !open;
    if (dots) dots.hidden = open;
    btn.textContent = open ? 'Weniger anzeigen' : 'Mehr anzeigen';
    btn.setAttribute('aria-expanded', String(open));
  });
});
(function(){
  /* GOOGLE ANALYTICS: Mess-ID hier eintragen (z. B. 'G-ABC123XYZ'). Leer = kein Analytics, keine Statistik-Option. */
  var GA_ID = '';
  var KEY = 'ian-consent-v1';
  var cc = document.getElementById('cc');
  var opts = document.getElementById('cc-options');
  var chkExt = document.getElementById('cc-external');
  var chkStats = document.getElementById('cc-stats');
  if (!GA_ID) document.querySelectorAll('[data-stats-only]').forEach(function(e){ e.remove(); });

  function read(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } }
  function save(c){ c.ts = new Date().toISOString(); try { localStorage.setItem(KEY, JSON.stringify(c)); } catch(e){} }

  var hsLoaded = false;
  function loadHubSpot(){
    if (hsLoaded) return; hsLoaded = true;
    var gate = document.getElementById('formGate'); if (gate) gate.hidden = true;
    var f = document.querySelector('.hs-form-frame'); if (f) f.hidden = false;
    var s = document.createElement('script'); s.src = 'https://js.hsforms.net/forms/embed/19607021.js'; s.defer = true;
    document.body.appendChild(s);
  }
  var gaLoaded = false;
  function loadGA(){
    if (!GA_ID || gaLoaded) return; gaLoaded = true;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA_ID);
  }
  function apply(c){ if (c.external) loadHubSpot(); if (c.stats) loadGA(); }
  function show(withOptions){
    var c = read() || {};
    chkExt.checked = !!c.external; if (chkStats) chkStats.checked = !!c.stats;
    opts.hidden = !withOptions;
    cc.querySelector('[data-cc="save"]').hidden = !withOptions;
    cc.querySelector('[data-cc="settings"]').hidden = withOptions;
    cc.hidden = false;
  }
  function decide(c){ save(c); cc.hidden = true; apply(c); }

  cc.addEventListener('click', function(e){
    var b = e.target.closest('[data-cc]'); if (!b) return;
    var a = b.getAttribute('data-cc');
    if (a === 'all') decide({ external: true, stats: !!GA_ID });
    if (a === 'none') decide({ external: false, stats: false });
    if (a === 'settings') show(true);
    if (a === 'save') {
      var c = { external: chkExt.checked, stats: chkStats ? chkStats.checked : false };
      var withdraw = (hsLoaded && !c.external) || (gaLoaded && !c.stats);
      decide(c);
      if (withdraw) location.reload(); /* bereits geladene Dienste entfernen */
    }
  });
  document.querySelectorAll('[data-consent-open]').forEach(function(b){ b.addEventListener('click', function(){ show(true); }); });
  document.querySelectorAll('[data-consent-load]').forEach(function(b){ b.addEventListener('click', function(){
    var c = read() || { stats: false }; c.external = true; save(c); loadHubSpot();
  }); });

  var c = read();
  if (c) apply(c); else show(false);
})();
