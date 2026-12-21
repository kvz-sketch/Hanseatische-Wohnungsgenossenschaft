// Mega menu (desktop) / accordion (mobile), figures that count up, blocks that rise in,
// and the contact form: sends to HubSpot when portal and form IDs are set, otherwise
// opens a prepared e-mail.
document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");
toggle?.addEventListener("click", () => {
  header.style.setProperty("--menu-top", `${header.getBoundingClientRect().bottom}px`);
  const open = header.classList.toggle("menu-open");
  toggle.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
});

const items = [...document.querySelectorAll(".nav-item")];
const closeAll = (except) => items.forEach((it) => {
  if (it === except) return;
  it.classList.remove("is-open");
  it.querySelector("button.nav-link")?.setAttribute("aria-expanded", "false");
});
items.forEach((item) => {
  const btn = item.querySelector("button.nav-link");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const open = !item.classList.contains("is-open");
    closeAll(item);
    item.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
  });
});
document.addEventListener("click", (e) => { if (!e.target.closest(".nav")) closeAll(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
// Links to anchors on the current page close the menu.
document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => {
  closeAll();
  header.classList.remove("menu-open");
  toggle?.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}));

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = new Intl.NumberFormat("de-DE");
function countUp(el) {
  const target = Number(el.dataset.count), suffix = el.dataset.suffix || "";
  if (reduced || !target) return;
  const t0 = performance.now(), dur = 1400;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt.format(Math.round(target * eased)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
}

// Contact form
const LABELS = {};
document.querySelectorAll(".choice").forEach((c) => {
  LABELS[c.querySelector("input").value] = c.querySelector("span").textContent;
});
const pre = new URLSearchParams(location.search).get("anliegen");
if (pre) document.querySelectorAll(`input[name="anliegen"][value="${CSS.escape(pre)}"]`).forEach((i) => { i.checked = true; });

function getCookie(name) {
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1];
}

document.querySelectorAll("form[data-mailto]").forEach((form) => {
  const status = form.querySelector(".form-status");
  const show = (cls, text) => { status.className = `form-status full ${cls}`; status.textContent = text; status.hidden = false; };

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const anliegen = d.get("anliegen");
    const { hsPortal, hsForm, hsSubscription } = form.dataset;

    if (hsPortal && hsForm) {
      // Das HubSpot-Formular kennt kein Feld "Anliegen": das Thema steht deshalb am Anfang der Nachricht.
      const fields = ["firstname", "lastname", "email", "phone"]
        .filter((n) => d.get(n)).map((n) => ({ name: n, value: d.get(n) }));
      fields.push({ name: "message", value: `Anliegen: ${LABELS[anliegen] || anliegen || "Kontakt"}\n\n${d.get("message") || ""}` });
      const consent = {
        consentToProcess: true,
        text: form.querySelector('[name="consent_processing"]').nextElementSibling.textContent.trim(),
      };
      if (hsSubscription && d.get("consent_marketing")) {
        consent.communications = [{
          value: true, subscriptionTypeId: Number(hsSubscription),
          text: form.querySelector('[name="consent_marketing"]').nextElementSibling.textContent.trim(),
        }];
      }
      const payload = {
        fields,
        context: { pageUri: location.href, pageName: document.title, hutk: getCookie("hubspotutk") },
        legalConsentOptions: { consent },
      };
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        const res = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${hsPortal}/${hsForm}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        show("ok", "Vielen Dank! Ihre Anfrage ist bei uns eingegangen. Wir melden uns zeitnah.");
      } catch {
        show("err", `Das hat leider nicht geklappt. Bitte schreiben Sie uns an ${form.dataset.mailto} oder rufen Sie uns an.`);
      } finally {
        btn.disabled = false;
      }
      return;
    }

    const body = [
      `Anliegen: ${LABELS[anliegen] || anliegen}`,
      `Name: ${d.get("firstname")} ${d.get("lastname")}`,
      `E-Mail: ${d.get("email")}`,
      `Telefon: ${d.get("phone") || "-"}`,
      `Marketing-Einwilligung: ${d.get("consent_marketing") ? "ja" : "nein"}`,
      "",
      d.get("message"),
    ].join("\n");
    const subject = `Anfrage: ${LABELS[anliegen] || "Kontakt"} (${d.get("firstname")} ${d.get("lastname")})`;
    window.location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    show("info", "Ihr E-Mail-Programm öffnet sich mit der vorbereiteten Nachricht. Bitte senden Sie sie dort ab.");
  });
});

// YouTube in privacy mode, loaded only after a click on the preview image.
document.querySelectorAll(".video[data-yt]").forEach((box) => {
  box.querySelector(".video-play")?.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
    f.title = "Was passiert mit Ihrem Geld? Erklärfilm der Hanseatischen Invest eG";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    box.replaceChildren(f);
  });
});

// Gründer-Video: lädt erst beim Klick, dann mit nativen Bedienelementen.
document.querySelectorAll(".founder-video").forEach((box) => {
  const v = box.querySelector("video");
  box.querySelector(".founder-play")?.addEventListener("click", () => {
    box.classList.add("is-playing");
    v.controls = true;
    v.play().catch(() => {});
  });
});

// Einstieg nach Zielgruppe: Reiter wechseln Bild und Text (Pfeiltasten werden unterstützt).
document.querySelectorAll(".chooser").forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const imgs = [...box.querySelectorAll(".chooser-card img")];
  const panels = [...box.querySelectorAll('[role="tabpanel"]')];
  const show = (i, focus) => {
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    imgs.forEach((im, k) => im.classList.toggle("on", k === i));
    panels.forEach((p, k) => { p.hidden = k !== i; });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(i));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show((i + 1) % tabs.length, true);
      if (e.key === "ArrowLeft") show((i - 1 + tabs.length) % tabs.length, true);
    });
  });
});
document.querySelectorAll('.chooser [role="tab"]').forEach((t) => t.addEventListener("click", () => t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })));

// Header bekommt beim Scrollen einen Schatten.
(() => {
  const h = document.querySelector(".site-header");
  if (!h) return;
  const on = () => h.classList.toggle("is-scrolled", window.scrollY > 8);
  on(); window.addEventListener("scroll", on, { passive: true });
})();

/* Team-Fotos vergrößern */
(function () {
  var imgs = document.querySelectorAll(".member .photo img, .awards img");
  if (!imgs.length) return;
  var last;
  function close(box) {
    box.classList.remove("is-open");
    document.removeEventListener("keydown", box._key);
    setTimeout(function () { box.remove(); }, 250);
    if (last) last.focus();
  }
  imgs.forEach(function (img) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    function open() {
      last = img;
      var card = img.closest(".member");
      var name = card && card.querySelector("h3") ? card.querySelector("h3").textContent : img.alt;
      var role = card && card.querySelector(".body p") ? card.querySelector(".body p").textContent : "";
      var box = document.createElement("div");
      box.className = "lightbox";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", name);
      box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Schließen">×</button>' +
        '<figure><img alt=""><figcaption></figcaption></figure>';
      box.querySelector("img").src = img.dataset.full || img.currentSrc || img.src;
      if (!card) box.classList.add("lightbox--award");
      box.querySelector("img").alt = img.alt;
      box.querySelector("figcaption").innerHTML = "";
      var b = document.createElement("b"); b.textContent = name;
      var sm = document.createElement("small"); sm.textContent = role;
      box.querySelector("figcaption").append(b, sm);
      box.addEventListener("click", function (e) { if (e.target === box || e.target.closest(".lightbox-close")) close(box); });
      box._key = function (e) { if (e.key === "Escape") close(box); };
      document.addEventListener("keydown", box._key);
      document.body.appendChild(box);
      requestAnimationFrame(function () { box.classList.add("is-open"); });
      box.querySelector(".lightbox-close").focus();
    }
    img.addEventListener("click", open);
    img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
})();

// YouTube: load the player only after the visitor presses play (privacy-enhanced mode)
document.querySelectorAll(".yt[data-yt]").forEach((box) => {
  box.querySelector(".yt-play").addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(box.dataset.yt)}?autoplay=1&rel=0&modestbranding=1`;
    f.title = box.dataset.title || "YouTube-Video";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    box.replaceChildren(f);
    box.classList.add("is-playing");
    f.focus();
  });
});

// Spotify: load the player only after the visitor clicks
document.querySelectorAll(".pod-player[data-spotify]").forEach((box) => {
  box.querySelector(".pod-play").addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = `https://open.spotify.com/embed/show/${encodeURIComponent(box.dataset.spotify)}?utm_source=generator&autoplay=1`;
    f.title = box.dataset.title || "Spotify-Player";
    f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    f.allowFullscreen = true;
    f.loading = "lazy";
    box.replaceChildren(f);
    box.classList.add("is-playing");
  });
});

// Consent: Google Tag Manager (ID on <html data-gtm>) loads only after "Akzeptieren".
// The choice is kept in localStorage; "Cookie-Einstellungen" reopens the banner.
(() => {
  const gtmId = document.documentElement.dataset.gtm;
  const box = document.getElementById("cookie-box");
  if (!gtmId || !box) return;
  const KEY = "gig-consent";
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };
  let loaded = false;
  const loadGtm = () => {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(s);
  };
  const open = () => { box.hidden = false; box.querySelector('[data-consent="granted"]')?.focus({ preventScroll: true }); };
  box.querySelectorAll("[data-consent]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.consent;
    const was = read();
    save(v);
    box.hidden = true;
    if (v === "granted") loadGtm();
    else if (was === "granted") location.reload(); // withdraw: stop the running tags
  }));
  document.querySelectorAll("[data-consent-open]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(); }));
  const choice = read();
  if (choice === "granted") loadGtm();
  else if (choice !== "denied") box.hidden = false;
})();
