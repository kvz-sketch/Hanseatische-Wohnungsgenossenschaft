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

document.querySelectorAll("form[data-mailto]:not([data-form])").forEach((form) => {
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

// ------------------------------------------------------------------ Tracking (nur mit Einwilligung)
// Events gehen an den dataLayer, den Google Tag Manager nach "Akzeptieren" auswertet.
const gigTrack = (event, params = {}) => {
  let ok = false;
  try { ok = localStorage.getItem("gig-consent") === "granted"; } catch { /* private mode */ }
  if (!ok) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
};

// UTM-Parameter und Herkunftsseite der Sitzung merken (für Anfragen).
(() => {
  try {
    const q = new URLSearchParams(location.search);
    const utm = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((k) => { if (q.get(k)) utm[k] = q.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem("gig-utm", JSON.stringify(utm));
    if (!sessionStorage.getItem("gig-ref")) {
      const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : "direkt";
      sessionStorage.setItem("gig-ref", ref);
    }
  } catch { /* storage blocked */ }
})();

// Weiterleitungen zu den Genossenschaften
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a) return;
  if (a.hostname.endsWith("hanseainvest.de")) gigTrack("outbound_hansea_invest", { link_url: a.href });
  else if (a.hostname.endsWith("hanseatische-wohnungsgenossenschaft.de")) gigTrack("outbound_hswg", { link_url: a.href });
});

// ------------------------------------------------------------------ Projektseite
(() => {
  const filterBar = document.querySelector(".pfilter");
  const form = document.querySelector('form[data-form="projekte"]');
  if (!filterBar && !form) return;

  // Filter
  const MATCH = {
    alle: () => true,
    aktuell: (s) => s === "entwicklung" || s === "vermarktung",
    entwicklung: (s) => s === "entwicklung",
    vermarktung: (s) => s === "vermarktung",
    abgeschlossen: (s) => s === "abgeschlossen" || s === "referenz",
  };
  const applyFilter = (f) => {
    const m = MATCH[f] || MATCH.alle;
    document.querySelectorAll("[data-groupwrap]").forEach((g) => {
      let n = 0;
      g.querySelectorAll("[data-status]").forEach((el) => { const on = m(el.dataset.status); el.hidden = !on; if (on) n++; });
      g.classList.toggle("is-empty", n === 0);
      const empty = g.querySelector(".pc-empty");
      if (empty) empty.hidden = n !== 0;
      const refs = g.querySelector(".refs");
      if (refs) {
        const vis = [...refs.children].some((li) => !li.hidden);
        refs.hidden = !vis;
        const t = refs.previousElementSibling;
        if (t && t.classList.contains("refs-title")) t.hidden = !vis;
      }
    });
    const skip = document.querySelector("[data-skip]");
    if (skip) skip.hidden = f !== "abgeschlossen";
    if (f === "abgeschlossen") document.getElementById("abgeschlossen")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };
  filterBar?.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    filterBar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    applyFilter(b.dataset.filter);
    gigTrack("project_filter", { filter: b.dataset.filter });
  }));

  // Projektkarten und Projektdetails
  document.querySelectorAll('[data-track="project_card_click"]').forEach((a) => a.addEventListener("click", () => {
    gigTrack("project_card_click", { project: a.dataset.project || "" });
  }));
  document.querySelectorAll(".pc-more").forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) gigTrack("project_details_view", { project: d.dataset.project });
  }));
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      gigTrack("project_details_view", { project: e.target.dataset.case });
      seen.unobserve(e.target);
    }), { threshold: 0.35 });
    document.querySelectorAll("[data-case]").forEach((el) => seen.observe(el));
  }
  document.querySelectorAll('[data-track="investment_cta_click"]').forEach((a) => a.addEventListener("click", () => {
    gigTrack("investment_cta_click", { target: a.dataset.interest || a.getAttribute("href") });
  }));

  if (!form) return;

  // Formular: Qualifizierungsfragen je nach Interesse
  const conds = [...form.querySelectorAll(".cond")];
  const sync = () => {
    const v = form.querySelector('input[name="interesse"]:checked')?.value;
    conds.forEach((c) => {
      const on = c.dataset.when === v;
      c.hidden = !on;
      c.querySelectorAll("input, select").forEach((i) => { i.disabled = !on; });
    });
  };
  form.querySelectorAll('input[name="interesse"]').forEach((r) => r.addEventListener("change", sync));
  const preselect = (interest, project) => {
    const r = form.querySelector(`input[name="interesse"][value="${CSS.escape(interest || "")}"]`);
    if (r) r.checked = true;
    sync();
    if (project) {
      const sel = form.querySelector('select[name="projekt"]');
      if (sel && [...sel.options].some((o) => o.value === project)) sel.value = project;
    }
  };
  document.querySelectorAll('a[href="#anfrage"][data-interest]').forEach((a) => a.addEventListener("click", () => {
    preselect(a.dataset.interest, a.dataset.project);
  }));
  const q = new URLSearchParams(location.search);
  if (q.get("interesse")) preselect(q.get("interesse"), q.get("projekt"));
  else sync();

  let started = false;
  form.addEventListener("focusin", () => {
    if (started) return;
    started = true;
    gigTrack("form_start", { form: "projekte" });
  });

  const status = form.querySelector(".form-status");
  const thanks = form.parentElement.querySelector(".pform-thanks");
  const show = (cls, text) => { status.className = `form-status full ${cls}`; status.textContent = text; status.hidden = false; };
  const labelOf = (name, d) => {
    const v = d.get(name);
    if (!v) return "";
    const el = form.querySelector(`[name="${name}"][value="${CSS.escape(v)}"]`);
    return el?.nextElementSibling?.textContent.trim() || v;
  };

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const interest = d.get("interesse");
    const sel = form.querySelector('select[name="projekt"]');
    const project = !sel.disabled && sel.value ? sel.options[sel.selectedIndex].text : "";
    let utm = {}, ref = "";
    try { utm = JSON.parse(sessionStorage.getItem("gig-utm") || "{}"); ref = sessionStorage.getItem("gig-ref") || ""; } catch { /* ignore */ }
    const lines = [
      `Leadquelle: ${form.dataset.leadsource}`,
      `Interesse: ${labelOf("interesse", d)}`,
      project && `Projekt: ${project}`,
      d.get("betrag") && `Investitionsbetrag: ${d.get("betrag")}`,
      d.get("eigenkapital") && `Eigenkapital: ${d.get("eigenkapital")}`,
      d.get("einkommen") && `Nettoeinkommen: ${d.get("einkommen")}`,
      `Erreichbarkeit: ${d.get("erreichbarkeit") || "keine Angabe"}`,
      `Marketing-Einwilligung: ${d.get("consent_marketing") ? "ja" : "nein"}`,
      Object.keys(utm).length && `UTM: ${Object.entries(utm).map(([k, v]) => `${k}=${v}`).join(", ")}`,
      ref && `Herkunft: ${ref}`,
      `Seite: ${location.href}`,
    ].filter(Boolean);
    const summary = [lines.join("\n"), d.get("message") || ""].join("\n\n").trim();
    const { hsPortal, hsForm, hsSubscription } = form.dataset;
    const done = () => {
      gigTrack("form_submit_success", { form: "projekte", interest, project });
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus();
    };

    if (hsPortal && hsForm) {
      // Das bestehende HubSpot-Formular kennt die Qualifizierungsfelder (noch) nicht:
      // sie stehen deshalb strukturiert in der Nachricht (siehe docs/gig-projektseite.md).
      const fields = ["firstname", "lastname", "email", "phone"].filter((n) => d.get(n)).map((n) => ({ name: n, value: d.get(n) }));
      fields.push({ name: "message", value: summary });
      const consent = { consentToProcess: true, text: form.querySelector('[name="consent_processing"]').nextElementSibling.textContent.trim() };
      if (hsSubscription && d.get("consent_marketing")) {
        consent.communications = [{ value: true, subscriptionTypeId: Number(hsSubscription),
          text: form.querySelector('[name="consent_marketing"]').nextElementSibling.textContent.trim() }];
      }
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        const res = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${hsPortal}/${hsForm}`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields, context: { pageUri: location.href, pageName: document.title, hutk: getCookie("hubspotutk") }, legalConsentOptions: { consent } }),
        });
        if (!res.ok) throw new Error(res.status);
        done();
      } catch {
        show("err", `Das hat leider nicht geklappt. Bitte schreiben Sie uns an ${form.dataset.mailto} oder rufen Sie uns an.`);
      } finally {
        btn.disabled = false;
      }
      return;
    }
    const subject = `Anfrage Projekte: ${labelOf("interesse", d)} (${d.get("firstname")} ${d.get("lastname")})`;
    const body = `Name: ${d.get("firstname")} ${d.get("lastname")}\nE-Mail: ${d.get("email")}\nTelefon: ${d.get("phone")}\n${summary}`;
    window.location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    show("info", "Ihr E-Mail-Programm öffnet sich mit der vorbereiteten Nachricht. Bitte senden Sie sie dort ab.");
  });
})();
