// Hansea Grow: mobile menu, header that hides on scroll down, reveal on scroll, form status.
(function () {
  document.documentElement.classList.add("js");

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Header hides while scrolling down, comes back when scrolling up.
  var lastY = window.scrollY;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (header) {
      var menuOpen = nav && nav.classList.contains("is-open");
      header.classList.toggle("is-hidden", !menuOpen && y > lastY && y > 400);
    }
    lastY = y;
  }, { passive: true });

  // Reveal blocks as they scroll into view.
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Result of the contact form (kontakt.php redirects back with ?anfrage=…).
  var status = document.getElementById("form-status");
  var result = new URLSearchParams(window.location.search).get("anfrage");
  if (status && result) {
    var ok = result === "gesendet";
    status.hidden = false;
    status.className = "form-status " + (ok ? "form-status--ok" : "form-status--err");
    status.textContent = ok
      ? "Vielen Dank! Deine Anfrage ist bei uns angekommen. Wir melden uns in Kürze bei dir."
      : "Deine Anfrage konnte nicht gesendet werden. Bitte prüfe deine Angaben oder schreib uns an info@hanseagrow.de.";
    if (history.replaceState) history.replaceState(null, "", window.location.pathname + "#kontakt");
    document.getElementById("kontakt").scrollIntoView();
  }
})();

// Erklärvideo: load the YouTube player only after a click (privacy-friendly)
document.querySelectorAll('[data-yt]').forEach(function (box) {
  var btn = box.querySelector('.vid__poster');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + box.getAttribute('data-yt') + '?autoplay=1&rel=0&modestbranding=1';
    f.title = 'Erklärvideo: Mit 100 € im Monat in Immobilien investieren';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    btn.replaceWith(f);
    f.focus();
  });
});

// Poll "100 € im Monat – was machst du damit?"
document.querySelectorAll('[data-poll]').forEach(function (card) {
  card.querySelectorAll('.poll__opt').forEach(function (btn) {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () {
      card.querySelectorAll('.poll__opt').forEach(function (b) { b.classList.remove('is-picked'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('is-picked'); btn.setAttribute('aria-pressed', 'true');
      var a = btn.getAttribute('data-answer');
      card.querySelectorAll('.poll__res p').forEach(function (p) { p.style.display = p.getAttribute('data-for') === a ? 'block' : 'none'; });
      card.classList.add('has-answer');
    });
  });
});
