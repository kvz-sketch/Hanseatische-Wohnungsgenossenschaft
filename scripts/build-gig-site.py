#!/usr/bin/env python3
"""Build the static Gerlach Immobilien Gruppe (GIG) website in sites/gig/.

Relaunch structure (umbrella group / real-estate ecosystem):
Start, Unternehmen, Geschäftsbereiche, Projekte, Partnerschaften, Insights & Wissen,
Karriere, Kontakt. CI: Navy #141A46, Light Grey #DFE7E9, Gold #DDB851, White, Inter.
Header, mega menu and footer live here once; run the script after changing any text:

    python3 scripts/build-gig-site.py

While the site is a preview, every page carries noindex (see PREVIEW).
"""

import hashlib
import json
from html import escape
import os
from pathlib import Path

ROOT = Path(os.environ.get("GIG_OUT") or Path(__file__).resolve().parent.parent / "sites/gig")

# Preview mode: noindex on every page, robots.txt disallow, a visible banner.
# Set to False only for the go-live on the production domain.
PREVIEW = os.environ.get("GIG_PREVIEW", "1") != "0"   # GIG_PREVIEW=0 baut die Live-Fassung
GTM_ID = "GTM-PCP4W3S3"   # Google Tag Manager, lädt erst nach Einwilligung (assets/gig.js)
SITE_URL = "https://gerlachgroup.de"   # canonical base of the finished site

# HubSpot form (Forms API v3). Leave empty to fall back to a prepared e-mail.
HUBSPOT_PORTAL_ID = "19607021"   # Portal der GIG (wie auf der bisherigen gerlachgroup.de)
HUBSPOT_FORM_ID = "a48a5038-3ef7-4156-9a17-8258ce121554"   # Kontaktformular der bisherigen gerlachgroup.de
HUBSPOT_MARKETING_SUBSCRIPTION_ID = "12241387"   # subscription type for the optional marketing consent

PHONE = "+49 40 22862372-0"
PHONE_HREF = "tel:+4940228623720"
EMAIL = "info@gerlachgroup.de"
STREET = "Langenhorner Chaussee 155"
CITY = "22415 Hamburg"
ADDRESS = f"{STREET}, {CITY}"
LINKEDIN = "https://de.linkedin.com/company/gerlach-immobilien-gruppe"
JOBS = "https://gerlach-immobilien-gruppe.jobs.personio.de/?language=de"
JOBS_INITIATIV = "https://gerlach-immobilien-gruppe.jobs.personio.de/job/1789032?display=de"
MAPS = "https://www.openstreetmap.org/search?query=Langenhorner%20Chaussee%20155%2C%2022415%20Hamburg"
B = "{{BASE}}"          # replaced per page with the relative path to the site root
LEGAL = {
    "Impressum": B + "impressum/",
    "Datenschutz": B + "datenschutz/",
}
IMG = B + "assets/img/"

URL = {
    "hswg": "https://hanseatische-wohnungsgenossenschaft.de/",
    "invest": "https://hanseainvest.de/",
    "grow": "https://www.hanseagrow.de/",
    "kav": "https://kapitalanlagevertrieb.de/",
    "wod": "https://wiroptimierendeinhaus.de/",
    "wmd": "https://wirmietendeinhaus.de/",
    "monteur": "https://monteurhero.de/",
    "club": "https://www.clubderkapitalanleger.de/",
    "sponsor": "https://wirsponserndeinteam.de/",
}

# Main navigation: (path, label, panel intro, [(href, title, hint)])
NAV = [
    ("unternehmen/", "Unternehmen",
     "Die Gerlach Immobilien Gruppe aus Hamburg: Menschen, Haltung und Verantwortung.", [
         ("unternehmen/#oekosystem", "Unser Ökosystem", "So greifen unsere Unternehmen ineinander"),
         ("ueber-uns/", "Über uns", "Abteilungen, Team und Standorte"),
         ("unternehmen/#team", "Geschäftsführung &amp; Team", "Die Menschen hinter unseren Werten"),
         ("unternehmen/#verantwortung", "Verantwortung &amp; Engagement", "Nachhaltigkeit und Sponsoring"),
         ("unternehmen/#auszeichnungen", "Auszeichnungen", "Siegel und Anerkennung"),
     ]),
    ("geschaeftsbereiche/", "Geschäftsbereiche",
     "Immobilienkompetenz aus einer Hand: vom Ankauf bis zur Bewirtschaftung.", [
         ("geschaeftsbereiche/#ankauf", "Immobilienankauf", "Mehrfamilienhäuser und Wohnungspakete"),
         ("geschaeftsbereiche/#entwicklung", "Projektentwicklung &amp; Sanierung", "Bestand wertsteigernd modernisieren"),
         ("geschaeftsbereiche/#vertrieb", "Aufteilung &amp; Immobilienvertrieb", "Aufteilen und einzeln verkaufen"),
         ("geschaeftsbereiche/#investments", "Investments &amp; Vermögensaufbau", "Lösungen für private und institutionelle Anleger"),
         ("geschaeftsbereiche/#vermietung", "Vermietung &amp; Verwaltung", "Bestände langfristig betreuen"),
         ("geschaeftsbereiche/#marken", "Unsere Unternehmen &amp; Marken", "Die Gruppe im Überblick"),
     ]),
    ("projekte/", "Projekte", None, None),
    ("partner/", "Partnerschaften",
     "Gemeinsam mehr erreichen: Zusammenarbeit mit der Gerlach Immobilien Gruppe.", [
         ("partner/#vertriebspartner", "Vertriebspartner", "Für Finanz- und Immobilienberater"),
         ("partner/#affiliate", "Affiliate-Partner", "Empfehlen und Reichweite teilen"),
         ("partner/#makler", "Makler &amp; Projektentwickler", "Objekte anbieten, Projekte gemeinsam umsetzen"),
         ("partner/#institutionell", "Institutionelle Investoren", "Kooperationen und Co-Investments"),
     ]),
    ("insights/", "Insights &amp; Wissen",
     "Wissen rund um Immobilien als Kapitalanlage: Bücher, Presse und mehr.", [
         ("insights/#buch", "Bücher &amp; Hörbücher", "Der SPIEGEL-Bestseller von Stephan Gerlach"),
         ("insights/#presse", "Presse &amp; News", "Die GIG in den Medien"),
         ("insights/#themen", "Reports, Blog &amp; Videos", "In Vorbereitung"),
     ]),
    ("karriere/", "Karriere", None, None),
]

CHEVRON = ('<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" '
           'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def nav_html(base, slug):
    out = []
    for path, label, intro, items in NAV:
        current = slug.startswith(path)
        if not items:
            cur = ' aria-current="page"' if current else ""
            out.append(f'      <div class="nav-item"><a class="nav-link" href="{base}{path}"{cur}>{label}</a></div>')
            continue
        links = "\n".join(
            f'            <li><a href="{base}{href}"><strong>{t}</strong><span>{h}</span></a></li>' for href, t, h in items)
        out.append(f"""      <div class="nav-item{' is-current' if current else ''}">
        <button class="nav-link" type="button" aria-expanded="false">{label} {CHEVRON}</button>
        <div class="nav-panel">
          <div class="wrap">
            <div class="nav-panel-intro">
              <h3>{label}</h3>
              <p>{intro}</p>
              <a class="more" href="{base}{path}">Zur Übersicht</a>
            </div>
            <ul>
{links}
            </ul>
          </div>
        </div>
      </div>""")
    return "\n".join(out)


def asset_version(name):
    return hashlib.sha1((ROOT / "assets" / name).read_bytes()).hexdigest()[:8]


def page(slug, title, description, body, jsonld=None):
    depth = slug.count("/")
    base = "../" * depth
    robots = '\n  <meta name="robots" content="noindex, nofollow">' if PREVIEW else ""
    banner = ('<div class="preview-bar">Vorschau der neuen Website. Inhalte und Kennzahlen werden derzeit '
              'abgestimmt und sind noch nicht freigegeben.</div>\n') if PREVIEW else ""
    ld = ""
    for block in jsonld or []:
        ld += f'\n  <script type="application/ld+json">{json.dumps(block, ensure_ascii=False)}</script>'
    legal = "".join(f'<a href="{u.replace(B, base)}">{l}</a>' for l, u in LEGAL.items())

    def col(title, rows):
        lis = "\n".join(f"          <li>{r}</li>" for r in rows)
        return f'      <div>\n        <span class="footer-label">{title}</span>\n        <ul>\n{lis}\n        </ul>\n      </div>'

    areas = [f'<a href="{base}{h}">{t}</a>' for h, t, _ in NAV[1][3][:5]]
    brands = [f'<a href="{URL[k]}" rel="noopener" target="_blank">{n}</a>' for k, n in [
        ("hswg", "Hanseatische Wohnungsgenossenschaft eG"), ("invest", "Hanseatische Invest eG"),
        ("grow", "Hansea Grow"), ("kav", "Kapitalanlagevertrieb.de")]] + [f'<a href="{base}geschaeftsbereiche/#marken">Alle Marken</a>']
    company = [f'<a href="{base}{p}">{l}</a>' for p, l in [
        ("ueber-uns/", "Über uns"), ("projekte/", "Projekte"), ("partner/", "Partnerschaften"),
        ("insights/", "Insights &amp; Wissen"), ("karriere/", "Karriere"), ("kontakt/", "Kontakt")]]
    contact = [f"{STREET}<br>{CITY}", f'<a href="{PHONE_HREF}">{PHONE}</a>', f'<a href="mailto:{EMAIL}">{EMAIL}</a>',
               f'<a href="{LINKEDIN}" rel="noopener" target="_blank">LinkedIn</a>']
    canonical = f"{SITE_URL}/{slug}"
    html = f"""<!DOCTYPE html>
<html lang="de" data-gtm="{GTM_ID}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="business-profile-verification" content="XJHsPC35_oCrAWo7fLtJFw4xQqua3BDpISuKNO2ASG0">
  <title>{escape(title)}</title>
  <meta name="description" content="{escape(description)}">{robots}
  <link rel="canonical" href="{canonical}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_DE">
  <meta property="og:title" content="{escape(title)}">
  <meta property="og:description" content="{escape(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{SITE_URL}/assets/img/hero-hamburg.jpg">
  <meta name="theme-color" content="#141a46">
  <link rel="icon" type="image/png" href="{base}assets/img/logo-gig-mark.png">
  <link rel="preload" href="{base}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{base}assets/gig.css?v={asset_version('gig.css')}">
  <script src="{base}assets/gig.js?v={asset_version('gig.js')}" defer></script>{ld}
</head>
<body>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
{banner}<header class="site-header">
  <div class="wrap">
    <a class="brand" href="{base}" aria-label="Gerlach Immobilien Gruppe, Startseite">
      <img src="{base}assets/img/logo-gig-mark.png" alt="" width="583" height="395">
      <span class="brand-name">Gerlach<br>Immobilien Gruppe</span>
    </a>
    <nav class="nav" aria-label="Hauptnavigation">
{nav_html(base, slug)}
    </nav>
    <a class="btn btn--navy header-cta" href="{base}kontakt/">Kontakt</a>
    <button class="menu-toggle" type="button" aria-label="Menü" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
<main id="inhalt">
{body.replace(B, base)}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div>
        <div class="brand"><img src="{base}assets/img/logo-gig-mark-weiss.png" alt="" width="583" height="395" loading="lazy"><span class="brand-name">Gerlach<br>Immobilien Gruppe</span></div>
        <p>Die Hamburger Immobiliengruppe für Ankauf, Entwicklung, Vermarktung und Bewirtschaftung von Wohnimmobilien und Investmentlösungen für private und institutionelle Anleger.</p>
      </div>
{col("Geschäftsbereiche", areas)}
{col("Marken", brands)}
{col("Unternehmen", company)}
{col("Kontakt", contact)}
    </div>
    <div class="footer-bottom">
      <span>© Gerlach Immobilien Gruppe · Hamburg</span>
      <span class="footer-legal">{legal}<a href="#" data-consent-open>Cookie-Einstellungen</a></span>
    </div>
  </div>
</footer>
<div class="cookie-box" id="cookie-box" role="dialog" aria-labelledby="cookie-title" aria-describedby="cookie-text" hidden>
  <p class="cookie-title" id="cookie-title">Ihre Privatsphäre</p>
  <p id="cookie-text">Mit Ihrer Einwilligung nutzen wir Google Tag Manager und Google Analytics, um zu verstehen, wie unsere Website genutzt wird. Dabei können Daten an Google, auch in die USA, übertragen werden. Ihre Wahl können Sie jederzeit unter „Cookie-Einstellungen“ im Footer ändern. Mehr in der <a href="{base}datenschutz/#analyse-tools-und-werbung">Datenschutzerklärung</a>.</p>
  <div class="cookie-actions">
    <button type="button" class="btn btn--line" data-consent="denied">Ablehnen</button>
    <button type="button" class="btn btn--navy" data-consent="granted">Akzeptieren</button>
  </div>
</div>
</body>
</html>
"""
    out = ROOT / slug / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(ROOT.parent.parent))


def img(name, alt, w, h, lazy=True, cls=None):
    c = f' class="{cls}"' if cls else ""
    loading = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    return f'<img{c} src="{IMG}{name}" alt="{escape(alt)}" width="{w}" height="{h}"{loading}>'


def yt_embed(vid, title, poster):
    """Click-to-load YouTube player: nothing is loaded from YouTube until the visitor presses play."""
    return f"""<div class="yt" data-yt="{vid}" data-title="{escape(title)}">
          {img(poster, title, 1280, 720)}
          <button class="yt-play" type="button" aria-label="Video abspielen: {escape(title)}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          </button>
        </div>"""


def page_hero(kicker, title, text, image=None, crumb=None):
    p = f"\n    <p>{text}</p>" if text else ""
    style = f' style="--img:url(\'{IMG}{image}\')"' if image else ""
    cls = "page-hero page-hero--img" if image else "page-hero"
    crumbs = f'\n    <nav class="crumbs" aria-label="Brotkrumen"><a href="{B}">Start</a><span>/</span>{crumb or kicker}</nav>'
    return f"""<section class="{cls}"{style}>
  <div class="wrap">{crumbs}
    <p class="kicker">{kicker}</p>
    <h1>{title}</h1>{p}
  </div>
</section>"""


def ticks(items):
    return '<ul class="ticks">' + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


QUOTES = [
    ("", "Ich hatte schon lange den Wunsch, in Immobilien zu investieren, zögerte jedoch wegen des erwarteten Aufwands "
         "und des nötigen Fachwissens. Mein erster Kauf hat mich vollends überzeugt und alle Bedenken zerstreut.",
     "Sebastian W.", "38, München"),
    ("quote--gold", "Anfangs war meine Frau skeptisch. Dank der geduldigen Beratung haben wir das Konzept vollständig "
                    "verstanden und besitzen jetzt drei Wohnungen, die unsere Altersvorsorge sichern.",
     "Manfred K.", "45, Hamburg"),
    ("quote--navy", "In meinem Umfeld besaß niemand Eigentum, und ich bin stolz, diesen Schritt gemeistert zu haben. "
                    "Von der Finanzierung bis zur Schlüsselübergabe vergingen nur 9 Wochen.",
     "Sophia D.", "36, Bremen"),
]

def testimonials():
    cards = []
    for tone, text, name, meta in QUOTES:
        initials = "".join(w[0] for w in name.replace(".", "").split()[:2])
        cards.append(f"""<figure class="tm {tone or 'quote--white'} reveal">
        <svg class="tm-mark" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 24V14C0 6 4.5 1.2 12 0l1.4 3.2C9 4.6 7 7.6 6.8 11H12v13H0zm19 0V14c0-8 4.5-12.8 12-14l1 3.2c-4.4 1.4-6.4 4.4-6.6 7.8H31v13H19z" fill="currentColor"/></svg>
        <blockquote>„{text}“</blockquote>
        <figcaption><span class="tm-avatar" aria-hidden="true">{initials}</span><span><b>{name}</b>{meta}</span></figcaption>
      </figure>""")
    return f"""<section class="section section--soft" id="kundenstimmen">
  <div class="wrap">
    <div class="head head--row">
      <div>
        <p class="kicker">Kundenstimmen</p>
        <h2>Was unsere Käufer sagen.</h2>
        <p class="lead">Menschen, die mit uns ihre erste oder nächste Kapitalanlage umgesetzt haben.</p>
      </div>
      <a class="more" href="{B}kontakt/?anliegen=wohnung">Beratungsgespräch anfragen</a>
    </div>
    <div class="tms">
      {"".join(cards)}
    </div>
  </div>
</section>"""


PRESS = [
    ("coachingass", "Coaching Ass", "https://coachingass.de/stephan-gerlach/",
     "Stephan Gerlach erklärt: Nachhaltigkeit ist kein Trend, sondern Strategie",
     "Für Stephan Gerlach beginnt verantwortungsvolles Bauen nicht bei Förderprogrammen oder Energiekennzahlen, sondern "
     "bei der Frage nach Mehrwert, Verantwortung und langfristiger Wirkung."),
    ("kurier", "Kurier", "https://kurier.at/apa-ots/wirtschaft/stephan-gerlach-erklaert-wie-sie-mit-die-immobilienformel-rentable-immobilieninvestitionen-taetigen/403029381",
     "Wie Sie mit „Die Immobilienformel“ rentable Immobilieninvestitionen tätigen",
     "Während Aktienmärkte schwanken und Bankzinsen oft unterhalb der Inflation liegen, sind Immobilien ein Weg zum langfristigen Vermögensaufbau."),
    ("volksfreund", "Trierischer Volksfreund", "https://www.volksfreund.de/pr/presseportal/immobilien-als-goldgrube-5-faktoren-die-den-wert-deutlich-steigern_aid-126064841",
     "Immobilien als Goldgrube: 5 Faktoren, die den Wert deutlich steigern",
     "Viele Eigentümer achten bei der Wertsteigerung nur auf Lage und Wohnfläche. Dabei gibt es weniger offensichtliche Hebel."),
    ("wlz", "WLZ", "https://www.wlz-online.de/na-pressemitteilungen/immobilienwert-steigern-experte-verraet-wege-mit-denen-die-immobilie-sofort-aufgewertet-wird-zr-93490740.html",
     "Immobilienwert steigern: Experte verrät 5 Wege",
     "Wer sein Eigentum verkaufen oder den Wert steigern möchte, fragt sich, wie sich das Maximum herausholen lässt."),
    ("founders", "founders Magazin", "https://founders-magazin.de/download/founders-magazin-ausgabe-66/",
     "Unternehmer aus Überzeugung: Stephan Gerlach im Interview",
     "founders Magazin, Ausgabe 66."),
    ("haustechnikdialog", "HaustechnikDialog", "https://www.haustechnikdialog.de/News/29900/Die-niedrige-Sanierungsquote-So-beeinflusst-sie-den-Immobilienmarkt?showcode=84c578f202",
     "Die niedrige Sanierungsquote: So beeinflusst sie den Immobilienmarkt",
     "Die Sanierungsquote liegt bei lediglich 0,69 Prozent im Jahr, mit Folgen für Eigentümer und Kaufinteressierte."),
    ("fnp", "Frankfurter Neue Presse", "https://www.fnp.de/na-pressemitteilungen/immobilienmarkt-im-wandel-so-schafft-hansea-invest-gemeinsam-mit-finesthub-neue-chancen-fuer-anleger-und-investoren-zr-93511600.html",
     "Immobilienmarkt im Wandel: Hansea Invest und FinEstHub schaffen neue Chancen",
     "Mit der Hanseatischen Invest eG ermöglicht Stephan Gerlach Investoren eine Kapitalanlage, die sich flexibel an ihre Bedürfnisse anpasst."),
    ("morgenpost", "Berliner Morgenpost", "https://www.morgenpost.de/wirtschaft/Presseportal/article408070446/immobilienmarkt-im-wandel-so-schafft-hansea-invest-gemeinsam-mit-finesthub-neue-chancen-fuer-anleger-und-investoren.html",
     "Hansea Invest gemeinsam mit FinEstHub: neue Chancen für Anleger",
     "Ein einfacher Investitionsprozess und eine Mindesthaltedauer von einem Jahr."),
    ("merkur", "Merkur", "https://www.merkur.de/pressemitteilungen/wiroptimierendeinhaus-de-wie-sich-hauseigentuemer-von-aktuellen-problemen-rund-um-ihre-immobilie-befreien-und-dessen-wert-zuverlaessig-maximieren-93165940.html",
     "wiroptimierendeinhaus.de: Wie Hauseigentümer den Wert ihrer Immobilie maximieren",
     "Wie sich Eigentümer von aktuellen Problemen rund um ihre Immobilie befreien."),
    ("sueddeutsche", "Süddeutsche Zeitung", "https://pressemitteilungen.sueddeutsche.de/hanseatische-wohnungsgenossenschaft-eg-5804199",
     "Wie Stephan Gerlach jedem den Weg zum Immobilienbesitz ebnet",
     "Stephan Gerlach von der Hanseatischen Wohnungsgenossenschaft über Immobilienbesitz und finanzielle Sicherheit."),
    ("abendblatt", "Hamburger Abendblatt", "https://www.abendblatt.de/advertorial-ha/ots-presseportal/article242340906/Stephan-Gerlach-von-der-Hanseatischen-Wohnungsgenossenschaft-So-kann-jeder-mit-Immobilien-als-Kapitalanlage-mit-wenig-Aufwand-Vermoegen-aufbauen.html",
     "So kann jeder mit Immobilien als Kapitalanlage Vermögen aufbauen",
     "Stephan Gerlach von der Hanseatischen Wohnungsgenossenschaft im Hamburger Abendblatt."),
    ("focus", "FOCUS online", "https://unternehmen.focus.de/stephan-gerlach.html",
     "Vermögensaufbau leicht gemacht: Stephan Gerlach verkauft keine Immobilien, sondern Lösungen", ""),
    ("finanzblatt", "Finanzblatt", "https://finanzblatt.net/rendite-am-immobilienmarkt-alles-ausser-bauen-8527",
     "Rendite am Immobilienmarkt: Alles, außer bauen", ""),
    ("sachwert", "Sachwert Magazin", "https://sachwert-magazin.de/2024/09/03/immobilienbranche-unterm-strich-ist-beton-noch-gold/",
     "Immobilienbranche: Unterm Strich ist Beton noch Gold", ""),
    ("erfolg", "ERFOLG Magazin", "https://erfolg-magazin.de/die-perlen-des-immobilienmarktes-finden/",
     "Die Perlen des Immobilienmarktes finden", ""),
    ("unternehmerjournal", "Unternehmerjournal", "https://www.unternehmerjournal.de/stephan-gerlach-von-der-gerlach-immobiliengruppe-im-interview/",
     "Stephan Gerlach bietet das Komplettpaket für Immobilien als Kapitalanlage", ""),
    ("rp-online", "RP Online", "https://rp-online.de/advertorial/presseportal/inflationsschutz-und-stabile-renditen-stephan-gerlach-von-der-hanseatischen-wohnungsgenossenschaft-erklaert-warum-immobilien-als-kapitalanlage-unschlagbar-sind_aid-122033635",
     "Inflationsschutz und stabile Renditen: Warum Immobilien als Kapitalanlage überzeugen", ""),
    ("braunschweiger", "Braunschweiger Zeitung", "https://www.braunschweiger-zeitung.de/wirtschaft/Presseportal/article407931940/sanieren-statt-bauen-vorteile-fuer-immobilieninteressenten.html",
     "Sanieren statt bauen: Vorteile für Immobilieninteressenten", ""),
]


# ------------------------------------------------------------------ shared content

# Figures as published by the group on hanseainvest.de. Confirm before go-live.
FIGURES = [
    (1000, "+", "1.000", "Wohneinheiten", "seit Gründung der Gruppe"),
    (100, "+", "100", "Mio. € Transaktionsvolumen", "seit Gründung der Gruppe"),
    (300, "+", "300", "verkaufte Wohnungen", "allein im Jahr 2024"),
    (45, "", "45", "Mitarbeitende", "in Hamburg und an weiteren Standorten"),
]


def figures():
    items = "\n".join(
        f'      <div class="figure"><b data-count="{n}" data-suffix="{escape(suf)}">{shown}{escape(suf)}</b>'
        f"<span>{label}</span><small>{sub}</small></div>" for n, suf, shown, label, sub in FIGURES)
    return f"""<div class="figures reveal">
{items}
    </div>
    <p class="note" style="margin-top:20px">Angaben der Gerlach Immobilien Gruppe. Stand und Zeiträume werden vor Veröffentlichung bestätigt.</p>"""


ICON = {
    "compass": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    "gear": '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    "building": '<path d="M4 21V5l8-2v18M12 8h8v13M8 8h.01M8 12h.01M8 16h.01M16 12h.01M16 16h.01M2 21h20"/>',
    "euro": '<path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    "house": '<path d="M3 11 12 4l9 7M5 10v10h14V10" />',
    "chart": '<path d="M4 19h16M7 15l4-4 3 3 5-6" />',
    "key": '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/>',
    "hands": '<path d="M7 11l3-3 4 4 3-3 4 4-6 6-4-4-2 2-6-6 3-3z" />',
}


def icon(name):
    return (f'<span class="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[name]}</svg></span>')


PATHS = [
    ("house", "Sie möchten Ihre Immobilie verkaufen?",
     "Mehrfamilienhaus, Wohnungspaket oder Bestand mit Sanierungsbedarf: Wir prüfen Ihr Objekt schnell und diskret.",
     "kontakt/?anliegen=verkauf", "Objekt anbieten"),
    ("chart", "Sie möchten Kapital investieren?",
     "Genossenschaftliche Beteiligungen und monatlicher Vermögensaufbau über die Unternehmen unserer Gruppe.",
     "geschaeftsbereiche/#investments", "Investmentlösungen"),
    ("key", "Sie suchen eine Kapitalanlagewohnung?",
     "Geprüfte Bestandswohnungen mit Begleitung von der Auswahl über die Finanzierung bis zur Vermietung.",
     "geschaeftsbereiche/#hswg", "Full-Service entdecken"),
    ("hands", "Sie möchten mit uns zusammenarbeiten?",
     "Für Vertriebspartner, Makler, Projektentwickler und institutionelle Investoren.",
     "partner/", "Partner werden"),
]


def paths():
    cards = "\n".join(f"""      <a class="path reveal" href="{B}{href}">
        {icon(ic)}
        <h3>{t}</h3>
        <p>{txt}</p>
        <span class="more">{cta}</span>
      </a>""" for ic, t, txt, href, cta in PATHS)
    return f'<div class="paths">\n{cards}\n    </div>'


CHAIN = [
    ("Ankauf &amp; Akquisition", "Wir identifizieren und erwerben Mehrfamilienhäuser und Wohnungspakete mit Entwicklungspotenzial, vor allem in Norddeutschland."),
    ("Analyse &amp; Projektentwicklung", "Lage, Bausubstanz, Mieten und Wirtschaftlichkeit: Jedes Objekt bekommt ein klares Entwicklungskonzept."),
    ("Sanierung &amp; Optimierung", "Wir modernisieren Bestand statt neu zu bauen und steigern Wohnqualität, Energieeffizienz und Wert."),
    ("Aufteilung &amp; Vermarktung", "Wir teilen Häuser in Wohnungseigentum auf und vermarkten die Einheiten an Selbstnutzer und Kapitalanleger."),
    ("Vertrieb &amp; Investment", "Über unsere Vertriebs- und Investmentgesellschaften verbinden wir Immobilien mit passenden Anlegern."),
    ("Vermietung &amp; Bestandsmanagement", "Vermietung, Verwaltung und Betreuung sichern den Wert der Immobilien langfristig."),
]


def chain():
    items = "\n".join(f'      <li class="reveal"><h3>{t}</h3><p>{d}</p></li>' for t, d in CHAIN)
    return f'<ol class="chain">\n{items}\n    </ol>'


# How the companies work together: (stage, what happens, [(url key or None, name)])
ECOSYSTEM = [
    ("Kapital", "Anleger beteiligen sich an der Genossenschaft, einmalig oder monatlich.",
     [("invest", "Hanseatische Invest eG"), ("grow", "Hansea Grow")]),
    ("Ankauf &amp; Entwicklung", "Die Gruppe kauft Mehrfamilienhäuser an und modernisiert sie.",
     [(None, "Gerlach Immobilien Gruppe")]),
    ("Aufteilung &amp; Verkauf", "Die Häuser werden aufgeteilt, die Wohnungen an Kapitalanleger und Selbstnutzer verkauft.",
     [("kav", "Kapitalanlagevertrieb.de"), ("hswg", "Hanseatische Wohnungsgenossenschaft eG")]),
    ("Vermietung &amp; Verwaltung", "Die Wohnungen werden vermietet und langfristig betreut.",
     []),
]


def ecosystem():
    cards = []
    for i, (stage, text, cos) in enumerate(ECOSYSTEM, 1):
        tags = "".join(
            f'<a class="eco-tag" href="{URL[k]}" rel="noopener" target="_blank">{n}</a>' if k
            else f'<span class="eco-tag">{n}</span>' for k, n in cos)
        cards.append(f"""      <li class="eco-step reveal">
        <span class="eco-num">{i}</span>
        <h3>{stage}</h3>
        <p>{text}</p>
        {f'<div class="eco-tags">{tags}</div>' if tags else ""}
      </li>""")
    return f"""<section class="section" id="oekosystem">
  <div class="wrap">
    <div class="head">
      <p class="kicker">Das Ökosystem</p>
      <h2>So greifen unsere Unternehmen ineinander.</h2>
      <p class="lead">Jedes Unternehmen der Gruppe übernimmt eine Aufgabe. Zusammen bilden sie einen Kreislauf:
      Kapital wird zu Wohnraum, Wohnraum zu Wert, und der Wert fließt in neue Projekte.</p>
    </div>
    <ol class="eco">
{chr(10).join(cards)}
    </ol>
    <div class="eco-return reveal"><span>Die Verkaufserlöse fließen zurück an die Genossenschaft und in neue Projekte.</span></div>
    <div class="eco-base reveal">
      <strong>Wissen &amp; Netzwerk</strong>
      <span><a href="{URL['club']}" rel="noopener" target="_blank">Club der Kapitalanleger</a> · GIG Akademie ·
      <a href="{URL['sponsor']}" rel="noopener" target="_blank">wirsponserndeinteam.de</a></span>
    </div>
  </div>
</section>"""


# Group companies shown on the brand wall: (url key or None, internal link, logo, w, h, name, short line)
ARCH = [
    (None, "unternehmen/", "tu-gig.png", 583, 500, "Gerlach Immobilien Gruppe", "Strategie, Steuerung und gemeinsame Werte"),
    ("hswg", None, "tu-hswg.png", 600, 257, "Hanseatische Wohnungsgenossenschaft eG", "Kapitalanlagewohnungen im Full-Service"),
    ("invest", None, "tu-invest.png", 438, 282, "Hanseatische Invest eG", "Genossenschaftliche Immobilienbeteiligung"),
    ("grow", None, "tu-grow.png", 600, 478, "Hansea Grow", "Monatlicher Vermögensaufbau ab 100 €"),
    ("kav", None, "tu-kav.png", 600, 167, "Kapitalanlagevertrieb.de", "Aufteilung und Vertrieb von Mehrfamilienhäusern"),
]


def arch():
    tiles = []
    for key, local, logo, w, h, name, line in ARCH:
        title = name.replace("Kapitalanlagevertrieb", "Kapitalanlage&shy;vertrieb").replace("Wohnungsgenossenschaft", "Wohnungs&shy;genossenschaft")
        line = line.replace("Kapitalanlagewohnungen", "Kapitalanlage&shy;wohnungen").replace("Vermögensaufbau", "Vermögens&shy;aufbau")
        foot = "Website" if key else "Mehr zur Gruppe"
        href = URL[key] if key else f"{B}{local}"
        ext = ' rel="noopener" target="_blank"' if key else ""
        tiles.append(f"""<a class="brand-tile reveal" href="{href}"{ext}>
        <div class="brand-tile-logo"><img src="{IMG}{logo}" alt="Logo {name}" width="{w}" height="{h}" loading="lazy" decoding="async"></div>
        <div class="brand-tile-body"><h4>{title}</h4><p>{line}</p><span class="brand-tile-link{'' if key else ' brand-tile-link--int'}">{foot}</span></div>
      </a>""")
    return f"""<div class="brand-tiles brand-tiles--tu">
      {"".join(tiles)}
    </div>"""


PROJECTS = {
    "borgfelde": dict(
        img=("projekt-borgfelde.jpg", "Sanierter Altbau in Hamburg-Borgfelde", 1200, 754),
        badge=("Verkauft", True), title="Hamburg-Borgfelde",
        sub="Mehrfamilienhaus, saniert, aufgeteilt und vollständig verkauft",
        headline="Alle 20 Wohnungen in 7 Monaten verkauft", big="+38 %",
        big_caption="Verkaufserlös über der Gesamtinvestition",
        rows=[("Kapital der Mitglieder", "1,0 Mio. €"), ("Gesamtinvestition", "4,75 Mio. €"),
              ("Verkaufserlös", "6,55 Mio. €"), ("Dauer", "7 Monate")],
        kv=[("Wohnungen", "20"), ("Vertriebszeit", "7 Monate")]),
    "pinneberg": dict(
        img=("projekt-pinneberg.jpg", "Mehrfamilienhaus in Pinneberg", 1200, 763),
        badge=("Im Vertrieb", False), title="Pinneberg",
        sub="Bestandsobjekt, modernisiert und in Wohnungseigentum aufgeteilt",
        headline="15 von 18 Wohnungen verkauft", big="+27 %",
        big_caption="Kalkulierter Verkaufserlös über der Gesamtinvestition",
        rows=[("Kapital der Mitglieder", "950.000 €"), ("Gesamtinvestition", "3,3 Mio. €"),
              ("Verkaufserlös", "4,2 Mio. €"), ("Dauer", "8 Monate, läuft")],
        kv=[("Wohnungen", "18"), ("Verkauft", "15")]),
    "kiel": dict(
        img=("projekt-kiel.jpg", "Visualisierung des Projekts Kiel, Mühlenweg", 1240, 471),
        badge=("Verkauf abgeschlossen", True), title="Kiel, Mühlenweg",
        sub="Wohnanlage mit Garagen (Visualisierung)",
        kv=[("Wohnungen", "21"), ("Garagen", "6")]),
}


def project_feature(key, flip=False):
    p = PROJECTS[key]
    f, alt, w, h = p["img"]
    rows = "".join(f"<tr><th>{k}</th><td>{v}</td></tr>" for k, v in p["rows"])
    copy = f"""<div class="pf-copy reveal">
      <p class="pf-place">{p['title']}</p>
      <h3 class="pf-title">{p['headline']}</h3>
      <p class="pf-big">{p['big']}</p>
      <p class="pf-caption">{p['big_caption']}</p>
      <table class="pf-table">{rows}</table>
    </div>"""
    media = f'<div class="pf-media"><div class="pf-photo reveal">{img(f, alt, w, h)}</div></div>'
    inner = f"{media}\n    {copy}" if flip else f"{copy}\n    {media}"
    return f'<article class="pf{" pf--flip" if flip else ""}" id="{key}">\n    {inner}\n  </article>'


def project_card(key, link=True):
    p = PROJECTS[key]
    f, alt, w, h = p["img"]
    label, gold = p["badge"]
    kv = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in p["kv"])
    more = f'<a class="more" href="{B}projekte/#{key}">Zum Projekt</a>' if link else ""
    return f"""<article class="project reveal" id="{key}">
        <div class="project-img">{img(f, alt, w, h)}<span class="badge{' badge--gold' if gold else ''}">{label}</span></div>
        <div class="project-body">
          <h3>{p['title']}</h3>
          <p class="muted">{p['sub']}</p>
          <dl class="kv">{kv}</dl>
          {more}
        </div>
      </article>"""


TEAM = [
    ("team-stephan-gerlach.jpg", "Stephan Gerlach", "Gründer &amp; CEO", "https://www.linkedin.com/in/stephan-gerlach-3798ba245/"),
    ("team-sophia-dobuch.jpg", "Sophia Dobuch", "COO", "https://www.linkedin.com/in/sophia-dobuch-93a272306/"),
    ("team-rainer-bartlau.jpg", "Rainer Bartlau", "Chief Rental Officer", "https://www.linkedin.com/in/rainer-bartlau-5794b926a/"),
    ("team-kai-raila.jpg", "Kai Raila", "CCO", "https://www.linkedin.com/in/kai-raila-95a66a1a9/"),
    ("team-clemens-loescher.jpg", "Clemens Löscher", "CFO", "https://www.linkedin.com/in/clemens-loescher-hamburg/"),
    ("team-falk-ostermann.jpg", "Falk Ostermann", "Director Relationship Management", "https://www.linkedin.com/in/falk-ostermann-b8943855/"),
]


LI_SVG = ('<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>')


def li_link(url, name, cls="li-link"):
    return (f'<a class="{cls}" href="{url}" target="_blank" rel="noopener" '
            f'aria-label="{name} auf LinkedIn">{LI_SVG}<span>LinkedIn</span></a>')


def team(compact=False, skip_founder=False):
    rows = TEAM[1:] if skip_founder else TEAM
    cards = "\n".join(f"""      <article class="member reveal">
        <div class="photo">{img(f, 'Porträt ' + n, 640, 800)}</div>
        <div class="body"><h3>{n}</h3><p>{r}</p>{li_link(u, n)}</div>
      </article>""" for f, n, r, u in rows)
    cls = "team team--compact" if compact else "team"
    return f'<div class="{cls}">\n{cards}\n    </div>'


FOUNDER_VIDEO = "stephan-gerlach-gig-v1.mp4"   # später durch den ausführlichen Gründerfilm ersetzen
FOUNDER_POSTER = "stephan-gerlach-video-v1.jpg"


def founder():
    return f"""<div class="founder founder--video" id="gruender">
      <div class="founder-video reveal">
        <video playsinline preload="none" poster="{IMG}{FOUNDER_POSTER}" width="720" height="1280"
          aria-label="Video: Stephan Gerlach stellt die Gerlach Immobilien Gruppe vor">
          <source src="{B}assets/video/{FOUNDER_VIDEO}" type="video/mp4">
        </video>
        <button class="founder-play" type="button" aria-label="Video abspielen">
          <span class="video-play-icon" aria-hidden="true"></span>
          <span class="founder-play-text"><b>Stephan Gerlach im Video</b><small>Mit Untertiteln</small></span>
        </button>
      </div>
      <div class="reveal">
        <p class="kicker">Gründer &amp; CEO</p>
        <h2>Stephan Gerlach</h2>
        <p class="lead" style="margin-bottom:20px">Gründer und CEO der Gerlach Immobilien Gruppe. Im Video erzählt er, wofür die Gruppe steht
        und wie wir Altersvorsorge mit Immobilien einfacher machen.</p>
        <p style="margin-bottom:24px">Als Experte für Kapitalanlage-Immobilien hat er die Gruppe in Hamburg aufgebaut.
        Sein Buch „Immobilien Investitionen leicht gemacht“ wurde zum SPIEGEL-Bestseller.</p>
        <blockquote>Unser Ansatz: Wertschöpfung entsteht durch operative Immobilienarbeit. Kaufen, modernisieren, vermieten, verkaufen.</blockquote>
        <div class="btn-row" style="margin-top:0">
          <a class="btn btn--navy" href="{B}kontakt/">Beratungsgespräch anfragen</a>
          <a class="more" href="{B}insights/#buch">Zum Buch</a>
          {li_link(TEAM[0][3], "Stephan Gerlach", "more li-link")}
        </div>
      </div>
    </div>"""


AWARDS = [
    ("siegel-top-100-unternehmer-2024", "Top 100 Unternehmer 2024, ERFOLG Magazin", 274, 440),
    ("siegel-top-100-coaches-berater-2024", "Top 100 Coaches &amp; Berater 2024, ERFOLG Magazin", 274, 440),
    ("siegel-top-100-coaches-berater-2025", "Top 100 Coaches &amp; Berater 2025, ERFOLG Magazin", 273, 440),
    ("siegel-top-experte-2026", "Top Experte 2026, ERFOLG Magazin", 253, 392),
]

def awards():
    return '<div class="awards">' + "".join(
        f'<img src="{IMG}{f}.png" data-full="{IMG}{f}-gross.png" alt="{a}" width="{w}" height="{h}" loading="lazy" decoding="async" title="Vergrößern">'
        for f, a, w, h in AWARDS) + "</div>"


FAQ = [
    ("Was macht die Gerlach Immobilien Gruppe?",
     "Die Gerlach Immobilien Gruppe (GIG) aus Hamburg kauft Wohnimmobilien an, entwickelt und saniert sie, teilt sie auf, "
     "vermarktet sie und betreut sie anschließend. Über die Unternehmen der Gruppe bietet sie außerdem Investmentlösungen "
     "für private und institutionelle Anleger."),
    ("In welchen Regionen ist die GIG tätig?",
     "Unser Schwerpunkt liegt in Norddeutschland, insbesondere in Hamburg und Schleswig-Holstein. Darüber hinaus sind wir "
     "in Nordrhein-Westfalen aktiv. Unser Hauptsitz ist in Hamburg-Langenhorn."),
    ("Kauft die GIG Mehrfamilienhäuser an?",
     "Ja. Wir prüfen Mehrfamilienhäuser, Wohnungspakete und Bestandsobjekte mit Modernisierungsbedarf. Senden Sie uns die "
     "Eckdaten über das Kontaktformular mit dem Anliegen „Immobilie verkaufen“; wir melden uns zeitnah zurück."),
    ("Wie kann ich über die GIG eine Kapitalanlagewohnung kaufen?",
     "Kapitalanlagewohnungen bietet die Hanseatische Wohnungsgenossenschaft eG im Full-Service an: von der Auswahl über die "
     "Finanzierung bis zur Vermietung und Verwaltung."),
    ("Welche Möglichkeiten gibt es, sich zu beteiligen?",
     "Die Hanseatische Invest eG ermöglicht eine genossenschaftliche Beteiligung an Immobilien. Mit Hansea Grow ist ein "
     "monatlicher Vermögensaufbau ab 100 € möglich. Maßgeblich sind allein die jeweiligen Vertrags- und "
     "Beitrittsunterlagen; jede Beteiligung ist mit Risiken verbunden."),
    ("Was bedeutet die Aufteilung eines Mehrfamilienhauses?",
     "Bei der Aufteilung wird ein Mehrfamilienhaus rechtlich in einzelne Eigentumswohnungen geteilt. Die Wohnungen können "
     "dann einzeln an Selbstnutzer oder Kapitalanleger verkauft werden."),
    ("Arbeitet die GIG mit Vertriebspartnern und Maklern zusammen?",
     "Ja. Wir arbeiten mit Vertriebspartnern, Maklern, Projektentwicklern und institutionellen Investoren zusammen. "
     "Die Konditionen besprechen wir im persönlichen Gespräch."),
    ("Wer steht hinter der Gerlach Immobilien Gruppe?",
     "Gegründet wurde die Gruppe von Stephan Gerlach, Experte für Kapitalanlage-Immobilien und Autor des "
     "SPIEGEL-Bestsellers „Immobilien Investitionen leicht gemacht“."),
]


def faq(items=FAQ):
    half = (len(items) + 1) // 2
    cols = []
    for part in (items[:half], items[half:]):
        cols.append("<div>" + "".join(
            f"<details><summary>{q}</summary><div>{a}</div></details>" for q, a in part) + "</div>")
    return f'<div class="faq">{"".join(cols)}</div>'


def faq_ld(items=FAQ):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}


ORG_LD = {
    "@context": "https://schema.org", "@type": "Organization", "name": "Gerlach Immobilien Gruppe",
    "alternateName": "GIG", "url": SITE_URL, "logo": f"{SITE_URL}/assets/img/logo-gig-mark.png",
    "email": EMAIL, "telephone": PHONE,
    "address": {"@type": "PostalAddress", "streetAddress": STREET, "postalCode": "22415",
                "addressLocality": "Hamburg", "addressCountry": "DE"},
    "founder": {"@type": "Person", "name": "Stephan Gerlach"},
    "areaServed": ["Hamburg", "Schleswig-Holstein", "Norddeutschland", "Nordrhein-Westfalen"],
    "sameAs": [LINKEDIN],
}

BLOG_URL = "https://blog.gerlachgroup.de/%C3%B6ffentlichkeit-pr-blog"
VIDEO_ID = "wj6RIZHIldA"   # Hanseatische Invest eG explainer film


VIDEO_STORIES = [
    ("white", "btXzikYNqD8", "testimonial-melanie.jpg", "Melanie, 42", "Hamburg · investiert seit zwei Jahren",
     "Ich kann mein Leben einfach so weiterleben wie vorher. Die beste Entscheidung, die ich treffen konnte."),
    ("gold", "ZCkPZh4rWq4", "testimonial-jonas.jpg", "Jonas, 29", "Geschäftsführer · investiert seit drei Jahren",
     "Ich bekomme das Geld, alles ist gut. Jeder hat Angst vor der ersten Immobilie. Einfach machen."),
    ("navy", "pe7ltzIOz7A", "testimonial-tim.jpg", "Tim, 32", "Hamburg · junger Vater · investiert seit einem Jahr",
     "Mit der Mietgarantie über zehn Jahre wäre es bescheuert gewesen, das nicht zu machen."),
]


def video_stories():
    cards = []
    for tone, vid, poster, name, meta, quote in VIDEO_STORIES:
        media = (yt_embed(vid, f"Kundenstimme: {name}", poster) if vid
                 else '<div class="vs-soon"><span>Video folgt</span></div>')
        cards.append(f"""<figure class="vs vs--{tone} reveal">
        {media}
        <figcaption>
          <p class="vs-name"><b>{name}</b><span>{meta}</span></p>
          <blockquote>„{quote}“</blockquote>
        </figcaption>
      </figure>""")
    return f"""<section class="section section--soft" id="kundenstimmen">
  <div class="wrap">
    <div class="head head--center">
      <p class="kicker">Kundenstimmen</p>
      <h2>Menschen, die schon investiert haben.</h2>
      <p class="lead">Drei Mitglieder erzählen in kurzen Videos, warum sie investiert haben.</p>
    </div>
    <div class="vss">
      {"".join(cards)}
    </div>
    <p class="vs-note"><small class="yt-note">Beim Abspielen wird eine Verbindung zu YouTube hergestellt.</small></p>
  </div>
</section>"""


def grow_section():
    return f"""<section class="section section--soft" id="hansea-grow">
  <div class="wrap">
    <div class="split split--grow">
      <figure class="grow-card yt-figure reveal">
        {yt_embed("BD1qS53FdrE", "Mit 100 € im Monat in Immobilien investieren: So funktioniert’s", "grow-video-100-euro.jpg")}
        <figcaption><small class="yt-note">Beim Abspielen wird eine Verbindung zu YouTube hergestellt.</small></figcaption>
      </figure>
      <div class="reveal">
        <p class="kicker">Hansea Grow</p>
        <h2>Vermögensaufbau mit Immobilien, ab 100 € im Monat.</h2>
        <p class="lead">Mit Hansea Grow beteiligen Sie sich digital an der Hanseatischen Wohnungsgenossenschaft eG und damit an
        einem wachsenden Bestand realer Wohnimmobilien: ohne eigene Wohnung, ohne Kredit und ohne spekulatives Trading.</p>
        {ticks(["Einstieg ab 100 € monatlich, jederzeit anpassbar", "Einmalzahlungen ab 500 € möglich",
                "Genossenschaftliches Modell mit realem Immobilienbezug", "Anteile und Dokumente im digitalen Mitgliederportal"])}
        <div class="btn-row">
          <a class="btn btn--navy" href="{URL['grow']}" rel="noopener" target="_blank">Zu hanseagrow.de</a>
        </div>
        <p class="note small muted" style="margin-top:20px">Eine Beteiligung ist mit Risiken verbunden, bis hin zum Verlust des eingesetzten Kapitals.
        Maßgeblich sind allein die Beitrittsunterlagen der Hanseatischen Wohnungsgenossenschaft eG.</p>
      </div>
    </div>
  </div>
</section>"""


def video_section():
    return f"""<section class="video-band" id="video">
  <div class="wrap video-copy">
    <div class="video-head reveal">
      <div>
        <p class="kicker">Hanseatische Invest eG</p>
        <h2>Was passiert mit Ihrem Geld?</h2>
        <p class="lead">Wie Ihr Geld in echte Häuser fließt: vom Ankauf bis zum Verkauf.</p>
      </div>
      <p>Bestandshäuser kaufen, sanieren, in einzelne Wohnungen aufteilen und verkaufen: Dieses Geschäft war
      bisher Profis mit viel Kapital vorbehalten. Die Hanseatische Invest eG bündelt das Kapital vieler Mitglieder
      und investiert es in Wohnprojekte der Gerlach Immobilien Gruppe.</p>
    </div>
    <div class="video-grid">
      <div class="video reveal" data-yt="{VIDEO_ID}">
        {img('hansea-invest-video-wj6r.jpg', 'Erklärfilm der Hanseatischen Invest eG: Was passiert mit Ihrem Geld?', 1280, 720)}
        <button class="video-play" type="button" aria-label="Video abspielen: Was passiert mit Ihrem Geld?">
          <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
        </button>
      </div>
      <div class="video-side reveal">
        <ol class="video-steps">
          <li><strong>Beteiligen</strong><span>Mitglieder zeichnen Genossenschaftsanteile.</span></li>
          <li><strong>Investieren</strong><span>Das Kapital fließt in Ankauf und Sanierung von Mehrfamilienhäusern.</span></li>
          <li><strong>Wert schaffen</strong><span>Die Wohnungen werden aufgeteilt und verkauft, die Erlöse fließen zurück in die Genossenschaft.</span></li>
        </ol>
        <p>Ihr Geld bleibt im Unternehmen und fließt direkt in eigene Projekte. Die Wertschöpfung entsteht durch
        Arbeit an Häusern, nicht durch Finanzprodukte.</p>
        <div class="btn-row">
          <a class="btn btn--gold" href="{B}kontakt/?anliegen=beteiligung">Persönlich beraten lassen</a>
          <a class="more" href="{URL['invest']}" rel="noopener" target="_blank">hanseainvest.de</a>
        </div>
      </div>
    </div>
    <p class="note">Genossenschaftsanteile sind eine unternehmerische Beteiligung, keine Einlage mit gesetzlicher
    Einlagensicherung; ein Verlust bis zum Totalverlust ist möglich. Maßgeblich sind allein Satzung und
    Beitrittsunterlagen. Das Video wird erst beim Abspielen von YouTube geladen.</p>
  </div>
</section>"""


HANDBALL_SVG = (
    '<svg class="sponsor-wm" viewBox="0 0 400 520" aria-hidden="true" focusable="false">'
    '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'
    '<path d="M-40 500 Q200 380 440 500" stroke-width="6" stroke-dasharray="2 22"/>'
    '<g stroke-width="34"><path d="M196 168 L176 288"/><path d="M196 178 L262 120 L300 58"/>'
    '<path d="M190 186 L132 214 L104 182"/><path d="M176 288 L230 338 L212 420"/>'
    '<path d="M176 288 L134 360 L72 386"/></g></g>'
    '<g fill="currentColor"><circle cx="214" cy="120" r="30"/>'
    '<circle cx="318" cy="34" r="26" fill="none" stroke="currentColor" stroke-width="8"/>'
    '<path d="M296 26 Q318 46 340 26 M318 8 L318 60" fill="none" stroke="currentColor" stroke-width="5"/></g>'
    '</svg>'
)


# Sports clubs Hansea Invest supports: logo file, name, website
SPORT_CLUBS = [
    ("club-handball-sportverein-hamburg.png", 293, 115, "HSV Handball Hamburg", "https://hamburg-handball.de/"),
    ("club-etv-volleys.png", 233, 320, "ETV Hamburger Volksbank Volleys", "https://www.etv-hamburg.de/de/etv-hamburger-volksbank-volleys/"),
    ("club-mthc.png", 322, 320, "MTHC", "https://mthc.de/"),
    ("club-dhb-masters.png", 233, 320, "Deutscher Hockey-Bund, Masters Teams", "https://www.hockey.de/"),
    ("club-vfl-gueldenstern-stade.png", 348, 157, "VfL Güldenstern Stade", "https://vflgueldenstern-stade.de/"),
    ("club-vfl-fredenbeck.png", 173, 220, "VfL Fredenbeck", "https://vfl-fredenbeck.de/"),
]


def sponsor_section():
    clubs = "".join(
        f'<li><a href="{url}" rel="noopener" target="_blank" title="{escape(name)}">'
        f'<img src="{IMG}{f}" alt="Logo {escape(name)}" width="{w}" height="{h}" loading="lazy" decoding="async"></a></li>'
        for f, w, h, name, url in SPORT_CLUBS)
    return f"""<section class="section sponsor-v2" id="sponsoring">
  <div class="wrap sp-grid">
    <figure class="sp-photo reveal">
      {img('sponsoring-hsv-handball.jpg', 'Übergabe eines signierten Trikots des HSV Handball Hamburg mit Hansea-Invest-Logo', 900, 1200)}
      <figcaption class="sp-badge"><span>Stolzer Sponsor</span><b>HSV Handball Hamburg</b></figcaption>
    </figure>
    <div class="sp-copy reveal">
      <p class="kicker">Sport &amp; Region</p>
      <h2>Wir stehen hinter dem Sport in unserer Region.</h2>
      <p class="lead">Die Hansea Invest eG unterstützt Vereine in Hamburg und Umgebung, vom HSV Handball bis zum
      Breitensport. Teamgeist, Fairness und Leistung: Werte, die auch unsere Genossenschaft tragen.</p>
      <p class="sp-label">Vereine, die wir unterstützen</p>
      <ul class="sp-clubs">{clubs}</ul>
      <a class="more" href="{B}kontakt/?anliegen=anderes">Sponsoring anfragen</a>
    </div>
  </div>
</section>"""


ANLIEGEN = [
    ("verkauf", "Ich möchte eine Immobilie verkaufen"),
    ("wohnung", "Ich interessiere mich für eine Kapitalanlagewohnung"),
    ("beteiligung", "Ich interessiere mich für eine genossenschaftliche Beteiligung"),
    ("vermoegensaufbau", "Ich möchte monatlich Vermögen aufbauen"),
    ("zusammenarbeit", "Ich möchte mit der GIG zusammenarbeiten"),
    ("anderes", "Ich habe ein anderes Anliegen"),
]


PODCAST = dict(
    name="Cashflow statt Cappuccino",
    show="3PiCc4jxsElBIgY1in2EC1",
    spotify="https://open.spotify.com/show/3PiCc4jxsElBIgY1in2EC1",
    instagram="https://www.instagram.com/cashflow_statt_cappuccino/",
)


def podcast():
    p = PODCAST
    return f"""<div class="pod reveal" id="podcast">
      <div class="pod-player" data-spotify="{p['show']}" data-title="{p['name']} auf Spotify">
        {img('podcast-cashflow-statt-cappuccino.jpg', 'Cover des Podcasts Cashflow statt Cappuccino', 480, 480)}
        <button class="pod-play" type="button" aria-label="Podcast-Player von Spotify laden">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          <span>Jetzt reinhören</span>
        </button>
      </div>
      <div class="pod-copy">
        <p class="kicker">Podcast</p>
        <h3>{p['name']}</h3>
        <p>Der Podcast der Gerlach Immobilien Gruppe: ehrlich, praxisnah und verständlich über Immobilien, Investments
        und den Weg zum eigenen Vermögensaufbau. Für Einsteiger und Profis, alle zwei Wochen eine neue Folge.</p>
        <div class="btn-row">
          <a class="btn btn--navy" href="{p['spotify']}" rel="noopener" target="_blank">Auf Spotify hören</a>
          <a class="more" href="{p['instagram']}" rel="noopener" target="_blank">Instagram</a>
        </div>
        <small class="pod-note">Der Player wird erst nach dem Klick von Spotify geladen.</small>
      </div>
    </div>"""


def contact_form():
    choices = "\n".join(
        f'            <label class="choice"><input type="radio" name="anliegen" value="{v}"{" required" if i == 0 else ""}><span>{t}</span></label>'
        for i, (v, t) in enumerate(ANLIEGEN))
    return f"""<form class="form" data-mailto="{EMAIL}" data-hs-portal="{HUBSPOT_PORTAL_ID}" data-hs-form="{HUBSPOT_FORM_ID}" data-hs-subscription="{HUBSPOT_MARKETING_SUBSCRIPTION_ID}" novalidate>
        <fieldset class="full">
          <legend>Worum geht es?*</legend>
          <div class="choices">
{choices}
          </div>
        </fieldset>
        <div class="field"><label for="vorname">Vorname*</label><input id="vorname" name="firstname" autocomplete="given-name" required></div>
        <div class="field"><label for="nachname">Nachname*</label><input id="nachname" name="lastname" autocomplete="family-name" required></div>
        <div class="field"><label for="email">E-Mail*</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="telefon">Telefon*</label><input id="telefon" name="phone" type="tel" autocomplete="tel" required></div>
        <div class="field full"><label for="nachricht">Ihre Nachricht*</label><textarea id="nachricht" name="message" required></textarea></div>
        <label class="consent full"><input type="checkbox" name="consent_processing" required>
          <span>Ich bin einverstanden, dass die Gerlach Immobilien Gruppe meine Angaben zur Bearbeitung meiner Anfrage speichert und verarbeitet. Details in der <a href="{LEGAL['Datenschutz']}">Datenschutzerklärung</a>.*</span></label>
        <label class="consent full"><input type="checkbox" name="consent_marketing">
          <span>Optional: Ich möchte gelegentlich Informationen zu Immobilien, Projekten und Veranstaltungen der Gruppe per E-Mail erhalten. Die Einwilligung kann ich jederzeit widerrufen.</span></label>
        <div class="full"><button class="btn btn--navy" type="submit">Anfrage senden</button></div>
        <p class="form-status full" role="status" hidden></p>
      </form>"""


def contact_card():
    return f"""<aside class="contact-card reveal" aria-label="Kontaktdaten">
      <p class="kicker">Gerlach Immobilien Gruppe</p>
      <h3>So erreichen Sie uns</h3>
      <ul class="contact-list">
        <li><span>Telefon</span><a href="{PHONE_HREF}">{PHONE}</a></li>
        <li><span>E-Mail</span><a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li><span>Hauptsitz</span><a href="{MAPS}" rel="noopener" target="_blank">{STREET}<br>{CITY}</a></li>
        <li><span>LinkedIn</span><a href="{LINKEDIN}" rel="noopener" target="_blank">Gerlach Immobilien Gruppe</a></li>
      </ul>
    </aside>"""


def contact_section(heading="Sprechen Sie mit uns.", intro=None):
    intro = intro or "Wählen Sie Ihr Anliegen, damit Ihre Anfrage direkt beim richtigen Team ankommt."
    return f"""<section class="section section--soft" id="kontakt">
  <div class="wrap contact">
    <div class="reveal">
      <p class="kicker">Kontakt</p>
      <h2>{heading}</h2>
      <p class="lead" style="margin-bottom:36px">{intro}</p>
      {contact_form()}
    </div>
    {contact_card()}
  </div>
</section>"""


def cta(title, text, href, label):
    return f"""<section class="section--tight">
  <div class="wrap">
    <div class="cta reveal">
      <div><h2>{title}</h2><p class="muted" style="color:var(--on-navy-muted)">{text}</p></div>
      <a class="btn btn--gold" href="{B}{href}">{label}</a>
    </div>
  </div>
</section>"""


# ------------------------------------------------------------------ pages

def hero_stats():
    items = "\n".join(
        f'      <div><b data-count="{n}" data-suffix="{escape(suf)}">{shown}{escape(suf)}</b><span>{label}</span></div>'
        for n, suf, shown, label, sub in FIGURES)
    return f"""<div class="herox-stats reveal">
{items}
    </div>
    <p class="herox-note">Angaben der Gerlach Immobilien Gruppe. Stand und Zeiträume werden vor Veröffentlichung bestätigt.</p>"""


# Einstieg nach Zielgruppe: Reiter, Bild, Text, Link
CHOOSER = [
    ("anlegen", "Ich möchte anlegen", "wohnung-wohnraum.jpg", "center",
     "Kapital investieren", "Genossenschaftliche Beteiligungen und monatlicher Vermögensaufbau über die Unternehmen unserer Gruppe.",
     "geschaeftsbereiche/#investments", "Investmentlösungen"),
    ("wohnung", "Ich suche eine Wohnung", "wohnung-essbereich.jpg", "center",
     "Eine Kapitalanlagewohnung finden", "Geprüfte Bestandswohnungen mit Begleitung von der Auswahl über die Finanzierung bis zur Vermietung.",
     "geschaeftsbereiche/#hswg", "Full-Service entdecken"),
    ("verkauf", "Ich verkaufe ein Haus", "projekt-pinneberg.jpg", "center",
     "Ihre Immobilie verkaufen", "Mehrfamilienhaus, Wohnungspaket oder Bestand mit Sanierungsbedarf: Wir prüfen Ihr Objekt schnell und diskret.",
     "kontakt/?anliegen=verkauf", "Objekt anbieten"),
    ("partner", "Ich bin Partner", "partner-zusammenarbeit.jpg", "center 32%",
     "Mit uns zusammenarbeiten", "Für Vertriebspartner, Makler, Projektentwickler und institutionelle Investoren.",
     "partner/", "Partner werden"),
    ("job", "Ich suche einen Job", "karriere-team.jpg", "center 25%",
     "Arbeiten bei der GIG", "Werden Sie Teil eines Teams von 45 Menschen in Hamburg und an weiteren Standorten.",
     "karriere/", "Offene Stellen"),
]


def chooser():
    tabs = "\n".join(
        f'        <button role="tab" type="button" id="tab-{k}" aria-controls="panel-{k}" aria-selected="{str(i == 0).lower()}"'
        f'{"" if i == 0 else " tabindex=\"-1\""}>{label}</button>'
        for i, (k, label, *_r) in enumerate(CHOOSER))
    imgs = "\n".join(
        f'      <img class="{"on" if i == 0 else ""}" src="{IMG}{im}" alt="" loading="lazy" style="object-position:{pos}">'
        for i, (k, label, im, pos, *_r) in enumerate(CHOOSER))
    panels = "\n".join(
        f'      <div class="chooser-panel" role="tabpanel" id="panel-{k}" aria-labelledby="tab-{k}"{"" if i == 0 else " hidden"}>'
        f'<b>{t}</b><p>{txt}</p><a class="more" href="{B}{href}">{cta}</a></div>'
        for i, (k, label, im, pos, t, txt, href, cta) in enumerate(CHOOSER))
    return f"""<div class="chooser">
      <div class="chooser-head reveal">
        <p class="kicker">Ihr Einstieg</p>
        <h2>Wofür interessieren Sie sich?</h2>
        <p class="lead">Eine Gruppe, die den ganzen Weg einer Wohnimmobilie begleitet. Wählen Sie Ihren Weg.</p>
        <div class="chooser-tabs" role="tablist" aria-label="Ihr Anliegen">
{tabs}
        </div>
      </div>
      <div class="chooser-card reveal">
{imgs}
{panels}
      </div>
    </div>"""


def home():
    body = f"""<section class="herox">
  <div class="herox-media">{img('hero-hamburg.jpg', 'Hamburg aus der Luft mit Rathaus und Binnenalster', 1209, 768, lazy=False)}</div>
  <div class="wrap">
    <h1><span>Wir entwickeln Werte.</span> <em>Wir schaffen Perspektiven.</em></h1>
    <div class="herox-row">
      <p>Ankauf, Entwicklung, Vermarktung und Bewirtschaftung von Wohnimmobilien, verbunden mit Investmentlösungen
      für private und institutionelle Anleger.</p>
      <div class="btn-row">
        <a class="btn btn--gold" href="{B}geschaeftsbereiche/">Unsere Geschäftsbereiche</a>
        <a class="btn btn--line-light" href="{B}unternehmen/#oekosystem">So arbeiten wir</a>
      </div>
    </div>
    {hero_stats()}
  </div>
</section>

<section class="section chooser-section" id="einstieg">
  <div class="wrap">
    {chooser()}
  </div>
</section>

<section class="section section--navy">
  <div class="wrap">
    <div class="head head--row">
      <div class="wide">
        <p class="kicker">Wertschöpfungskette</p>
        <h2 class="one-line">Immobilienkompetenz aus einer Hand.</h2>
        <p class="lead">Sechs Schritte, ein Team: Wir begleiten Wohnimmobilien vom Ankauf bis zur langfristigen Bewirtschaftung.</p>
      </div>
      <a class="more" href="{B}geschaeftsbereiche/">Alle Geschäftsbereiche</a>
    </div>
    {chain()}
  </div>
</section>

{ecosystem()}

<section class="section">
  <div class="wrap">
    <div class="split">
      <div class="reveal">
        <p class="kicker">Hanseatische Wohnungsgenossenschaft eG</p>
        <h2>Immobilien sollen für Sie arbeiten, nicht Sie für Ihre Immobilien.</h2>
        <p class="lead">Kapitalanlagewohnungen im Full-Service: von der Auswahl über die Finanzierung bis zur Vermietung
        und Verwaltung, alles aus einer Hand.</p>
        {ticks(["Geprüfte Bestandswohnungen", "Begleitung bei der Finanzierung", "Abwicklung bis zur Übergabe",
                "Vermietung und Verwaltung", "10 Jahre Mietausfallgarantie gemäß den jeweiligen Vertragsbedingungen"])}
        <div class="btn-row">
          <a class="btn btn--navy" href="{B}geschaeftsbereiche/#hswg">Mehr zum Full-Service</a>
          <a class="more" href="{URL['hswg']}" rel="noopener" target="_blank">hanseatische-wohnungsgenossenschaft.de</a>
        </div>
      </div>
      <figure class="yt-figure reveal">
        {yt_embed("z2aJvDymTsI", "Immobilien als Kapitalanlage ohne Vermietungsstress", "hswg-video-vermietungsstress.jpg")}
        <figcaption><b>Immobilien als Kapitalanlage ohne Vermietungsstress</b>So funktioniert der Full-Service der Hanseatischen Wohnungsgenossenschaft.<small class="yt-note">Beim Abspielen wird eine Verbindung zu YouTube hergestellt.</small></figcaption>
      </figure>
    </div>
  </div>
</section>

{video_stories()}

{grow_section()}

{video_section()}

{sponsor_section()}

<section class="section" style="padding-bottom:48px">
  <div class="wrap">
    <div class="head head--row" style="margin-bottom:0">
      <div>
        <p class="kicker">Projekte</p>
        <h2>Vom Ankauf bis zur letzten verkauften Wohnung</h2>
        <p class="lead">Zwei Projekte der Gerlach Immobilien Gruppe, mit allen Zahlen.</p>
      </div>
      <a class="more" href="{B}projekte/">Alle Projekte</a>
    </div>
  </div>
</section>
<section class="pf-list">
  {project_feature('borgfelde')}
  {project_feature('pinneberg', flip=True)}
</section>

<section class="section">
  <div class="wrap">
    <div class="head">
      <p class="kicker">Menschen</p>
      <h2>Die Menschen hinter unseren Werten.</h2>
    </div>
    {founder()}
    <div style="margin-top:72px">
    {team(compact=True)}
    </div>
  </div>
</section>

<section class="section section--soft">
  <div class="wrap">
    <div class="head">
      <p class="kicker">Die Gruppe</p>
      <h2 class="one-line">Tochterunternehmen</h2>
      <p class="lead">Unsere Marken decken die ganze Kette ab, vom Ankauf bis zum Verkauf.</p>
    </div>
    {arch()}
  </div>
</section>

<section class="section section--soft">
  <div class="wrap">
    <div class="head head--row">
      <div>
        <p class="kicker">Insights &amp; Wissen</p>
        <h2>Wissen, das Entscheidungen leichter macht.</h2>
      </div>
      <a class="more" href="{B}insights/">Zu Insights &amp; Wissen</a>
    </div>
    <div class="book reveal">
      <div class="photo">{img('buch-spiegel-bestseller.jpg', 'Buch „Immobilien Investitionen leicht gemacht“ von Stephan Gerlach', 1600, 554)}</div>
      <div>
        <p class="kicker">SPIEGEL-Bestseller</p>
        <h3>Immobilien Investitionen leicht gemacht</h3>
        <p style="color:var(--on-navy-muted)">Stephan Gerlach zeigt, wie Vermögensaufbau mit Immobilien funktioniert, verständlich und aus der Praxis.</p>
        <div class="btn-row"><a class="btn btn--gold" href="{B}insights/#buch">Mehr zum Buch</a></div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="presse-blog">
  <div class="wrap">
    <div class="head head--row">
      <div>
        <p class="kicker">Presse &amp; Blog</p>
        <h2>Die GIG in den Medien.</h2>
        <p class="lead">Interviews, Fachbeiträge und Berichte über die Gerlach Immobilien Gruppe. Alle Artikel finden Sie gesammelt in unserem Blog.</p>
      </div>
      <a class="btn btn--navy" href="{BLOG_URL}" rel="noopener" target="_blank">Zum Blog</a>
    </div>
    <div class="press">
{press_cards(PRESS[:3])}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="head center">
      <p class="kicker">Häufige Fragen</p>
      <h2>Fragen und Antworten</h2>
    </div>
    {faq()}
  </div>
</section>

{contact_section()}"""
    page("", "Gerlach Immobilien Gruppe | Immobilien entwickeln, investieren, verwalten",
         "Die Gerlach Immobilien Gruppe aus Hamburg verbindet Ankauf, Entwicklung, Vermarktung und Bewirtschaftung "
         "von Wohnimmobilien mit Investmentlösungen für private und institutionelle Anleger.",
         body, jsonld=[ORG_LD, faq_ld()])


def unternehmen():
    mosaic = "".join(f'<div class="photo" style="aspect-ratio:1">{img(f"sponsoring-{i}.jpg", alt, 700, 700)}</div>' for i, alt in [
        (1, "Gerahmtes Trikot mit GIG-Logo"), (2, "Banner von wirmietendeinhaus.de am Spielfeldrand"),
        (3, "Teamjacke mit Sponsorenlogo"), (4, "Spieler in Teamjacken mit Sponsorenlogo")])
    body = f"""{page_hero("Unternehmen", "Eine Gruppe. Ein Anspruch: Werte schaffen.", "Die Gerlach Immobilien Gruppe ist die Dachgesellschaft eines Immobilien-Ökosystems aus Hamburg.", "hero-ueber-uns.jpg")}

{ecosystem()}

<section class="section section--soft" id="ueber-die-gig">
  <div class="wrap split">
    <div class="reveal">
      <p class="kicker">Über die GIG</p>
      <h2>Vom Bestandshaus zur werthaltigen Kapitalanlage.</h2>
      <p>Die Gerlach Immobilien Gruppe (GIG) steht für nachhaltige Immobilienentwicklung mit Schwerpunkt in
      Norddeutschland und Aktivitäten in Nordrhein-Westfalen. Wir kaufen Mehrfamilienhäuser an, modernisieren sie,
      teilen sie auf und vermarkten die Wohnungen an Selbstnutzer und Kapitalanleger.</p>
      <p>Mit spezialisierten Unternehmen und Marken decken wir die gesamte Wertschöpfungskette ab: von der Auswahl und
      Entwicklung über Vertrieb und Investment bis zu Vermietung und Verwaltung. Unser Fokus liegt auf der nachhaltigen
      Transformation sanierungsbedürftiger Häuser, mit effizienter Umsetzung und einem Beitrag zur Klimawende.</p>
      <div class="btn-row"><a class="btn btn--navy" href="{B}geschaeftsbereiche/">Unsere Geschäftsbereiche</a></div>
    </div>
    <div class="photo ar-4-5 reveal">{img('ueber-uns-buero.jpg', 'Zwei Mitarbeitende der GIG im Büro am Bildschirm', 1000, 1497)}</div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    {figures()}
  </div>
</section>

<section class="section section--grey">
  <div class="wrap">
    <div class="head"><p class="kicker">Wofür wir stehen</p><h2>Drei Grundsätze</h2></div>
    <div class="grid-3">
      <div class="card reveal"><h3>Nachhaltig</h3><p>Wir sanieren Bestand statt neu zu bauen und machen sanierungsbedürftige Häuser fit für die Zukunft.</p></div>
      <div class="card reveal"><h3>Aus einer Hand</h3><p>Ankauf, Entwicklung, Vertrieb, Investment und Verwaltung: Unsere Unternehmen decken die ganze Kette ab.</p></div>
      <div class="card reveal"><h3>Regional verwurzelt</h3><p>Wir kennen unsere Märkte in Norddeutschland, erkennen Potenziale früh und setzen Projekte effizient um.</p></div>
    </div>
  </div>
</section>

<section class="section" id="team">
  <div class="wrap">
    <div class="head"><p class="kicker">Geschäftsführung &amp; Team</p><h2>Die Menschen hinter unseren Werten.</h2></div>
    {founder()}
    <div style="margin-top:80px">
      <h3 style="margin-bottom:24px">Führungsteam</h3>
      {team(skip_founder=True)}
    </div>
  </div>
</section>

<section class="section section--navy" id="verantwortung">
  <div class="wrap split">
    <div class="reveal">
      <p class="kicker">Verantwortung &amp; Engagement</p>
      <h2>Wir übernehmen Verantwortung, für Gebäude und für die Region.</h2>
      <p>Wer Bestand saniert statt neu zu bauen, spart Fläche und Ressourcen. Bei jeder Modernisierung verbessern wir
      Wohnqualität und Energieeffizienz und erhalten gewachsene Quartiere.</p>
      <p>Über <strong>wirsponserndeinteam.de</strong> unterstützen wir mehr als ein Dutzend Sportmannschaften. Für neue
      Anfragen freuen wir uns über eine kurze Bewerbung, wie beide Seiten von einer Partnerschaft profitieren können.</p>
      <div class="btn-row">
        <a class="btn btn--gold" href="{B}kontakt/?anliegen=anderes">Sponsoring anfragen</a>
        <a class="more" href="{URL['sponsor']}" rel="noopener" target="_blank">wirsponserndeinteam.de</a>
      </div>
    </div>
    <div class="grid-2 reveal" style="gap:12px">{mosaic}</div>
  </div>
</section>

<section class="section" id="auszeichnungen">
  <div class="wrap split">
    <div class="reveal">
      <p class="kicker">Auszeichnungen</p>
      <h2>Anerkennung für unsere Arbeit.</h2>
      <p class="muted">Auszeichnungen für Stephan Gerlach, unter anderem durch das ERFOLG Magazin.</p>
    </div>
    <div class="reveal">{awards()}</div>
  </div>
</section>

{cta("Lernen Sie uns persönlich kennen.", "Wir freuen uns auf Ihre Nachricht.", "kontakt/", "Kontakt aufnehmen")}"""
    page("unternehmen/", "Unternehmen | Gerlach Immobilien Gruppe",
         "Über die Gerlach Immobilien Gruppe: Haltung, Führungsteam, Verantwortung und Engagement des Hamburger "
         "Immobilien-Ökosystems.", body, jsonld=[ORG_LD])


AREAS = [
    ("ankauf", "Immobilienankauf", "Wir kaufen Mehrfamilienhäuser und Wohnungspakete.",
     "Ob gepflegter Bestand oder Haus mit Sanierungsstau: Wir prüfen Objekte schnell, entscheiden verbindlich und "
     "wickeln den Kauf diskret ab. Eigentümer, Erbengemeinschaften und Makler erhalten eine klare Einschätzung.",
     ["Mehrfamilienhäuser und Wohnungspakete", "Auch mit Modernisierungsbedarf", "Schwerpunkt Norddeutschland und NRW", "Diskrete, zügige Abwicklung"],
     [], ("kontakt/?anliegen=verkauf", "Objekt anbieten"), "altbau-hamburg.jpg", 500, 340),
    ("entwicklung", "Projektentwicklung &amp; Sanierung", "Wir modernisieren Bestand und steigern seinen Wert.",
     "Unser Team bringt Erfahrung aus mehreren hundert Transaktionen ein. Wir planen Modernisierungen, steuern Handwerk "
     "und Bauleitung und verbessern Grundrisse, Ausstattung und Energieeffizienz.",
     ["Analyse von Lage, Substanz und Mieten", "Energetische Modernisierung", "Neue Grundrisse und Ausstattung", "Projektentwicklung als Service für Eigentümer"],
     [], None, "projekt-eilbek-vorher-nachher.jpg", 1600, 900),
    ("vertrieb", "Aufteilung &amp; Immobilienvertrieb", "Wir teilen Häuser auf und verkaufen Wohnungen einzeln.",
     "Nach der Aufteilung in Wohnungseigentum vermarkten wir die Einheiten an Selbstnutzer und Kapitalanleger: "
     "mit eigenem Vertrieb, Partnernetzwerk und professioneller Aufbereitung.",
     ["Aufteilung nach Wohnungseigentumsgesetz", "Vermarktung an Selbstnutzer und Anleger", "Eigener Vertrieb und Partnernetzwerk", "Begleitung bis zur Übergabe"],
     [("kav", "Kapitalanlagevertrieb.de"), ("hswg", "Hanseatische Wohnungsgenossenschaft eG")], None, "projekt-borgfelde.jpg", 1200, 754),
    ("investments", "Investments &amp; Vermögensaufbau", "Lösungen für private und institutionelle Anleger.",
     "Über die Unternehmen der Gruppe können Anleger auf unterschiedlichen Wegen an Wohnimmobilien teilhaben: mit einer "
     "eigenen Kapitalanlagewohnung, einer genossenschaftlichen Beteiligung oder einem monatlichen Sparplan.",
     ["Kapitalanlagewohnungen im Full-Service", "Genossenschaftliche Beteiligung", "Monatlicher Vermögensaufbau", "Kooperationen für institutionelle Investoren"],
     [("hswg", "Hanseatische Wohnungsgenossenschaft eG"), ("invest", "Hanseatische Invest eG"), ("grow", "Hansea Grow")],
     ("kontakt/?anliegen=beteiligung", "Beratung anfragen"), "wohnung-essbereich.jpg", 1400, 933),
    ("vermietung", "Vermietung &amp; Verwaltung", "Wir betreuen Bestände langfristig.",
     "Vermietung, Mieterbetreuung und Verwaltung sichern Erträge und Werterhalt.",
     ["Vermietung und Mieterbetreuung", "Haus- und WEG-Verwaltung"],
     [], None, "wohnung-schlafzimmer.jpg", 1400, 940),
]

BRAND_CARDS = [
    ("hswg", "tu-hswg.png", 600, 257, "Hanseatische Wohnungsgenossenschaft eG", "Full-Service für Kapitalanlagewohnungen",
     "Immobilien sollen für Sie arbeiten, nicht Sie für Ihre Immobilien. Die Hanseatische Wohnungsgenossenschaft begleitet "
     "Käufer gemäß ihrer Lebensplanung, von der Auswahl über die Finanzierung bis zur Bewirtschaftung und zum Aufbau eines Portfolios.",
     ["Geprüfte Bestandswohnungen", "Begleitung bei der Finanzierung", "Vermietung und Verwaltung aus einer Hand",
      "10 Jahre Mietausfallgarantie gemäß den jeweiligen Vertragsbedingungen"], None),
    ("invest", "tu-invest.png", 438, 282, "Hanseatische Invest eG", "Genossenschaftliche Immobilienbeteiligung",
     "Mitglieder beteiligen sich über die Genossenschaft an Wohnimmobilien, die die Gruppe ankauft, entwickelt und vermarktet. "
     "Konditionen und Details stellt ausschließlich die Hanseatische Invest eG bereit.", [],
     "Eine Beteiligung ist mit Risiken verbunden, bis hin zum Verlust des eingesetzten Kapitals. Maßgeblich sind allein Satzung und Beitrittsunterlagen."),
    ("grow", "tu-grow.png", 600, 478, "Hansea Grow", "Monatlicher Vermögensaufbau",
     "Digital und flexibel: Mit Hansea Grow beteiligen sich Anleger an der Hanseatischen Wohnungsgenossenschaft eG, "
     "monatlich ab 100 € oder mit einer Einmalzahlung, verwaltet über ein digitales Mitgliederportal.",
     ["Ab 100 € monatlich", "Einmalzahlung möglich", "Digitales Mitgliederportal"],
     "Eine Beteiligung ist mit Risiken verbunden. Maßgeblich sind allein die Beitrittsunterlagen."),
    ("kav", "tu-kav.png", 600, 167, "Kapitalanlagevertrieb.de", "Ihr Mehrfamilienhaus. Aufgeteilt verkauft.",
     "Für Eigentümer von Mehrfamilienhäusern: Aufteilung in Wohnungseigentum und Einzelvertrieb der Wohnungen an Kapitalanleger "
     "und Selbstnutzer.", [], None),
]


def brand_cards():
    out = []
    for key, logo, w, h, name, tag, text, bullets, risk in BRAND_CARDS:
        logo_html = img(logo, f"Logo {name}", w, h) if logo else f'<span class="wordmark">{name}</span>'
        link = f'<a class="more" href="{URL[key]}" rel="noopener" target="_blank">{URL[key].split("//")[1].strip("/").replace("www.", "")}</a>' if key else ""
        anchor = ' id="hswg"' if key == "hswg" else ""
        out.append(f"""      <article class="brand-card reveal"{anchor}>
        <div class="logo">{logo_html}</div>
        <div>
          <h3>{name}</h3>
          <p class="tag">{tag}</p>
          <p>{text}</p>
          {ticks(bullets) if bullets else ""}
          {f'<p class="note" style="margin-top:12px">{risk}</p>' if risk else ""}
          <div style="margin-top:16px">{link}</div>
        </div>
      </article>""")
    return "\n".join(out)


def geschaeftsbereiche():
    sections = []
    for i, (aid, title, claim, text, bullets, brands, action, image, w, h) in enumerate(AREAS):
        brand_links = " · ".join(f'<a href="{URL[k]}" rel="noopener" target="_blank">{n}</a>' for k, n in brands)
        btn = f'<a class="btn btn--navy" href="{B}{action[0]}">{action[1]}</a>' if action else ""
        grey = " section--soft" if i % 2 else ""
        photo = f'<div class="photo ar-3-2 reveal">{img(image, title.replace("&amp;", "&"), w, h)}</div>'
        copy = f"""<div class="reveal">
      <p class="kicker">0{i + 1} · {title}</p>
      <h2>{claim}</h2>
      <p>{text}</p>
      {ticks(bullets)}
      {f'<p class="small muted" style="margin-top:20px">Unternehmen: {brand_links}</p>' if brand_links else ""}
      <div class="btn-row" style="margin-top:20px">{btn}</div>
    </div>"""
        inner = f"{copy}\n    {photo}" if i % 2 == 0 else f"{photo}\n    {copy}"
        sections.append(f'<section class="section{grey}" id="{aid}">\n  <div class="wrap split">\n    {inner}\n  </div>\n</section>')
    quotes = "\n".join(f"""      <figure class="card reveal" style="margin:0">
        <blockquote style="margin:0 0 16px;color:var(--navy)">„{q}“</blockquote>
        <figcaption class="small muted"><strong style="color:var(--navy)">{n}</strong>, {meta}</figcaption>
      </figure>""" for _, q, n, meta in QUOTES)
    body = f"""{page_hero("Geschäftsbereiche", "Immobilienkompetenz aus einer Hand.", "Ankauf, Entwicklung, Vertrieb, Investment und Verwaltung: Sechs Geschäftsbereiche, die ineinandergreifen.", "wohnung-wohnraum.jpg")}

<section class="section section--navy">
  <div class="wrap">
    <div class="head"><p class="kicker">Wertschöpfungskette</p><h2>So entsteht Wert.</h2></div>
    {chain()}
  </div>
</section>

{ecosystem()}

{chr(10).join(sections)}

<section class="section section--grey" id="marken">
  <div class="wrap">
    <div class="head">
      <p class="kicker">Unsere Unternehmen &amp; Marken</p>
      <h2 class="one-line">Unsere Unternehmensgruppe und Marken</h2>
      <p class="lead">Jedes Unternehmen hat einen klaren Auftrag. Gemeinsam bilden sie das Immobilien-Ökosystem der GIG.</p>
    </div>
    {arch()}
    <div class="grid-2" style="margin-top:48px">
{brand_cards()}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="head"><p class="kicker">Stimmen unserer Kunden</p><h2>Was Käufer über uns sagen.</h2></div>
    <div class="grid-3">
{quotes}
    </div>
  </div>
</section>

{contact_section("Welcher Bereich passt zu Ihrem Vorhaben?")}"""
    page("geschaeftsbereiche/", "Geschäftsbereiche | Gerlach Immobilien Gruppe",
         "Immobilienankauf, Projektentwicklung, Aufteilung und Vertrieb, Investments und Vermögensaufbau, Vermietung "
         "und Verwaltung: die Geschäftsbereiche und Marken der Gerlach Immobilien Gruppe.", body, jsonld=[ORG_LD])


# ------------------------------------------------------------------ Projektseite
# Projektportfolio. Neue Projekte: einen Eintrag ergänzen, die Karten, Filter, das Dropdown im
# Anfrageformular und die strukturierten Daten entstehen daraus. Status:
#   entwicklung | vermarktung | abgeschlossen | referenz (Modernisierungsreferenz)
# Projekte mit Bild erscheinen als Karte, Projekte ohne Bild in der kompakten Referenzliste.
# Offene Prüfpunkte stehen in docs/gig-projektseite.md.

STATUS = {
    "entwicklung": ("In Entwicklung", "Projektinformationen anfordern"),
    "vermarktung": ("In Vermarktung", "Verfügbare Wohnungen anfragen"),
    "abgeschlossen": ("Abgeschlossen", "Projektdetails ansehen"),
    "referenz": ("Modernisierungsreferenz", "Projekt entdecken"),
}
CURRENT = ("entwicklung", "vermarktung")

PORTFOLIO = [
    # --- aktuell
    dict(slug="pinneberg-im-bans", name="Pinneberg – Im Bans", place="Im Bans 20A–B, Pinneberg",
         status="vermarktung", kind="Bestandsentwicklung und Einzelvermarktung",
         img=("projekt-pinneberg-aussen.jpg", "Mehrfamilienhaus Im Bans 20A–B in Pinneberg", 1245, 792),
         desc="Mehrfamilienhaus im Hamburger Umland: modernisiert, in Wohnungseigentum aufgeteilt und "
              "einzeln an Selbstnutzer und Kapitalanleger vermarktet.",
         kv=[("Wohneinheiten", "18"), ("Projektart", "Aufteilung")], case="pinneberg"),
    dict(slug="norderstedt-langer-kamp", name="Norderstedt – Langer Kamp", place="Langer Kamp 49, Norderstedt",
         status="vermarktung", kind="Kapitalanlagewohnungen",
         img=("projekt-norderstedt-langer-kamp.jpg", "Mehrfamilienhaus Langer Kamp 49 in Norderstedt", 1000, 524),
         desc="Gepflegtes Mehrfamilienhaus von 1997 direkt an der Hamburger Stadtgrenze, mit Wohnungen von 56 bis "
              "115 m², 18 Garagen und möbliertem Vermietungskonzept.",
         kv=[("Baujahr", "1997"), ("Wohnfläche", "ca. 1.722 m²")]),
    dict(slug="duesseldorf-oberbilker-allee", name="Düsseldorf – Oberbilker Allee", place="Oberbilker Allee 113, Düsseldorf",
         status="vermarktung", kind="Kapitalanlagewohnungen",
         img=("projekt-duesseldorf-oberbilker-allee.jpg", "Gründerzeithaus Oberbilker Allee 113 in Düsseldorf-Oberbilk", 900, 1140),
         desc="Gründerzeithaus von 1908 in Düsseldorf-Oberbilk, laufend modernisiert, mit Wohnungen von 41 bis "
              "151 m² und möbliertem Vermietungskonzept.",
         kv=[("Wohneinheiten", "9"), ("Baujahr", "1908")]),
    dict(slug="eckernfoerde-diestelkamp-23", name="Eckernförde – Diestelkamp 23–33", place="Diestelkamp 23–33, Eckernförde",
         status="vermarktung", kind="Einzelvermarktung", desc="6 Hauseingänge, 36 Wohnungen"),
    # --- abgeschlossen und Referenzen
    dict(slug="hamburg-borgfelde", name="Hamburg-Borgfelde – Borgfelder Straße", place="Borgfelder Straße 52, Hamburg-Borgfelde",
         status="abgeschlossen", kind="Sanierung, Aufteilung und Einzelvermarktung",
         img=("projekt-borgfelde.jpg", "Sanierter Altbau an der Borgfelder Straße in Hamburg-Borgfelde", 1200, 754),
         desc="Mehrfamilienhaus von 1955: saniert, in 20 Eigentumswohnungen aufgeteilt, vermietet und vollständig verkauft.",
         kv=[("Wohneinheiten", "20"), ("Verkauft", "20 von 20")], case="borgfelde"),
    dict(slug="kiel-muehlenweg", name="Kiel – Mühlenweg", place="Mühlenweg 176, Kiel",
         status="abgeschlossen", kind="Mehrfamilienhaus mit Garagen", year="Oktober 2025",
         img=("projekt-kiel.jpg", "Mehrfamilienhaus am Mühlenweg in Kiel", 1240, 471),
         desc="Mehrfamilienhaus von 1930 mit 21 Wohnungen und 6 Garagen. Der Verkauf ist abgeschlossen.",
         kv=[("Wohneinheiten", "21"), ("Garagen", "6")],
         more=[("Baujahr", "1930"), ("Verkauf abgeschlossen", "Oktober 2025")]),
    dict(slug="oldenburg-cloppenburger-strasse", name="Oldenburg – Cloppenburger Straße", place="Cloppenburger Straße 155a+b, Oldenburg",
         status="abgeschlossen", kind="Aufgeteiltes Mehrfamilienhaus",
         img=("projekt-oldenburg.jpg", "Modernisierte Dachgeschosswohnung im Projekt Cloppenburger Straße, Oldenburg", 1200, 675),
         desc="Aufgeteiltes Mehrfamilienhaus von 2006 in Oldenburg, Wohnungen hochwertig aufbereitet und einzeln verkauft.",
         kv=[("Baujahr", "2006"), ("Status", "Verkauft")],
         more=[("Verkauf abgeschlossen", "August 2025")]),
    dict(slug="hamburg-eilbek-modernisierung", name="Hamburg-Eilbek", place="Hamburg-Eilbek",
         status="referenz", kind="Modernisierung einer Bestandsimmobilie",
         img=("projekt-eilbek-vorher-nachher.jpg", "Küche einer Wohnung in Hamburg-Eilbek vor und nach der Modernisierung", 1600, 900),
         desc="Vorher-Nachher-Dokumentation: So verändert eine durchdachte Modernisierung Ausstattung und Wirkung einer Wohnung.",
         kv=[("Projektart", "Modernisierung"), ("Dokumentation", "Vorher / Nachher")],
         more=[("Leistung", "Planung, Handwerkersteuerung und Bauleitung durch die Gruppe")]),
    dict(slug="eckernfoerde-diestelkamp-43", name="Eckernförde – Diestelkamp 43–45", place="Diestelkamp 43–45, Eckernförde",
         status="abgeschlossen", desc="Mehrfamilienhaus, 16 Wohnungen, Verkauf als Kapitalanlage", year="April 2026"),
    dict(slug="hamburg-eppendorfer-weg", name="Hamburg – Eppendorfer Weg 155", place="Eppendorfer Weg 155, Hamburg",
         status="abgeschlossen", desc="7 von 10 Einheiten erworben, Baujahr 1958", year="April 2026"),
    dict(slug="kiel-tiefe-allee", name="Kiel – Tiefe Allee 23", place="Tiefe Allee 23, Kiel",
         status="abgeschlossen", desc="Mehrfamilienhaus, 9 Einheiten, Baujahr 1900", year="März 2026"),
    dict(slug="kiel-rendsburger-landstrasse", name="Kiel – Rendsburger Landstraße 47", place="Rendsburger Landstraße 47, Kiel",
         status="abgeschlossen", desc="Mehrfamilienhaus, 10 Wohnungen, Baujahr 1906", year="Februar 2026"),
    dict(slug="hamburg-seehofallee", name="Hamburg – Seehofallee 19", place="Seehofallee 19, Hamburg",
         status="abgeschlossen", desc="Mehrfamilienhaus, 8 Wohnungen, Baujahr 1982", year="Januar 2026"),
    dict(slug="kiel-eichhofstrasse", name="Kiel – Eichhofstraße 10", place="Eichhofstraße 10, Kiel",
         status="abgeschlossen", desc="8 Einheiten von 1904 und 4 Neubauten im Hinterhof", year="Oktober 2025"),
    dict(slug="hamburg-marienthaler-strasse", name="Hamburg – Marienthaler Straße 91", place="Marienthaler Straße 91, Hamburg",
         status="abgeschlossen", desc="Mehrfamilienhaus, 8 Wohnungen, Baujahr 1956, Dachausbau und Balkone", year="August 2025"),
    dict(slug="cuxhaven-schillerstrasse", name="Cuxhaven – Schillerstraße 32", place="Schillerstraße 32, Cuxhaven",
         status="abgeschlossen", desc="Wohn- und Geschäftshaus, Baujahr 1933", year="Juli 2025"),
    dict(slug="lauenburg-muehlenberg", name="Lauenburg – Mühlenberg 10", place="Mühlenberg 10, 10a, Lauenburg",
         status="abgeschlossen", desc="Mehrfamilienhaus, 9 Wohnungen mit Elbblick", year="Februar 2025"),
    dict(slug="toenning-deichgrafenstrasse", name="Tönning – Deichgrafenstraße", place="Deichgrafenstraße 51+52, Tönning",
         status="abgeschlossen", desc="9 Ferienwohnungen, renoviert und einzeln verkauft", year="Februar 2025"),
]

# Ausführliche Fallstudien. Leere Abschnitte erscheinen nur in der Vorschau als Platzhalter.
CASES = [
    dict(key="borgfelde", slug="hamburg-borgfelde", kicker="Fallstudie · Abgeschlossen",
         title="Hamburg-Borgfelde: alle 20 Wohnungen verkauft",
         overview=[("Adresse", "Borgfelder Straße 52, Hamburg"), ("Gebäude", "Mehrfamilienhaus, Baujahr 1955"),
                   ("Wohneinheiten", "20"), ("Status", "Abgeschlossen, alle Wohnungen verkauft")],
         sections=[
             ("Ausgangssituation", ""),
             ("Ankaufsstrategie", ""),
             ("Durchgeführte Maßnahmen", "Sanierung des Gebäudes, Aufteilung in 20 Wohnungseigentumseinheiten und Vermietung der Wohnungen."),
             ("Modernisierung und Wertsteigerung", ""),
             ("Vermarktungsstrategie", "Einzelverkauf der aufgeteilten, vermieteten Wohnungen an Kapitalanleger und Selbstnutzer."),
             ("Projektergebnis", "Alle 20 Wohnungen wurden innerhalb von 7 Monaten verkauft. Der erzielte Verkaufserlös lag 38 % über der Gesamtinvestition."),
         ],
         bars=[("Gesamtinvestition", 4.75, "4,75 Mio. €"), ("Verkaufserlös", 6.55, "6,55 Mio. €")],
         tiles=[("+38 %", "Verkaufserlös über der Gesamtinvestition"), ("20 / 20", "Wohnungen verkauft"), ("7 Monate", "Vertriebszeit")],
         result_kind="ergebnis",
         gallery=[("projekt-borgfelde.jpg", "Straßenansicht des sanierten Hauses an der Borgfelder Straße", 1200, 754),
                  ("projekt-borgfelde-hof.jpg", "Hofseite mit Balkonen, Borgfelder Straße", 1226, 770),
                  ("projekt-borgfelde-fassade.jpg", "Fassade nach der Sanierung, Borgfelder Straße", 800, 600)],
         before_after=None),
    dict(key="pinneberg", slug="pinneberg-im-bans", kicker="Fallstudie · In Vermarktung",
         title="Pinneberg: Bestandsentwicklung und Einzelvermarktung",
         overview=[("Adresse", "Im Bans 20A–B, Pinneberg"), ("Gebäude", "Mehrfamilienhaus"),
                   ("Wohneinheiten", "18"), ("Status", "In Vermarktung")],
         sections=[
             ("Ausgangssituation", ""),
             ("Ankaufsstrategie", ""),
             ("Durchgeführte Maßnahmen", "Modernisierung des Bestandsobjekts und Aufteilung in Wohnungseigentum."),
             ("Modernisierung und Wertsteigerung", ""),
             ("Vermarktungsstrategie", "Einzelvermarktung der 18 Wohnungen an Selbstnutzer und Kapitalanleger."),
             ("Projektergebnis", "Die Vermarktung läuft. Der kalkulierte Verkaufserlös liegt 27 % über der Gesamtinvestition; das tatsächliche Ergebnis steht erst nach Abschluss fest."),
         ],
         bars=[("Gesamtinvestition", 3.3, "3,3 Mio. €"), ("Kalkulierter Verkaufserlös", 4.2, "4,2 Mio. €")],
         tiles=[("+27 %", "kalkulierter Verkaufserlös über der Gesamtinvestition"), ("18", "Wohneinheiten"), ("läuft", "Vermarktung")],
         result_kind="prognose",
         gallery=[("projekt-pinneberg-aussen.jpg", "Außenansicht des Mehrfamilienhauses Im Bans, Pinneberg", 1245, 792),
                  ("projekt-pinneberg.jpg", "Mehrfamilienhaus in Pinneberg", 1200, 763)],
         before_after=None),
]

INTEREST = [
    ("invest", "Beteiligung an der Hanseatischen Invest eG"),
    ("wohnung", "Kauf einer Wohnung als Kapitalanlage"),
    ("projekt", "Informationen zu einem bestimmten Immobilienprojekt"),
    ("kooperation", "Geschäftliche Kooperation"),
]
Q_INVEST = ("betrag", "Welchen Investitionsbetrag planen Sie?",
            ["10.000 € bis unter 25.000 €", "25.000 € bis unter 50.000 €", "50.000 € bis 100.000 €", "Über 100.000 €", "Noch unentschlossen"])
Q_EQUITY = ("eigenkapital", "Wie viel Eigenkapital steht Ihnen aktuell zur Verfügung?",
            ["Unter 10.000 €", "10.000 € bis unter 25.000 €", "Ab 25.000 €", "Noch unentschlossen"])
Q_INCOME = ("einkommen", "Wie hoch ist Ihr monatliches Nettoeinkommen?",
            ["Unter 3.000 €", "3.000 € bis unter 4.000 €", "4.000 € bis unter 5.000 €", "Ab 5.000 €"])
Q_REACH = ("erreichbarkeit", "Wann können wir Sie am besten erreichen?", ["Vormittags", "Nachmittags", "Abends", "Flexibel"])


def todo(text):
    """Platzhalter für fehlende Projektdaten: nur in der Vorschau sichtbar."""
    return f'<p class="todo">Wird ergänzt: {text}</p>' if PREVIEW else ""


def p_cta(p):
    label = STATUS[p["status"]][1]
    s = p["slug"]
    if p["status"] in CURRENT:
        return (f'<a class="btn btn--navy pc-cta" href="#anfrage" data-interest="projekt" data-project="{s}" '
                f'data-track="project_card_click">{label}</a>')
    if p.get("case"):
        return f'<a class="more pc-cta" href="#{p["case"]}" data-track="project_card_click" data-project="{s}">{label}</a>'
    rows = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in p.get("more", []))
    return (f'<details class="pc-more" data-project="{s}"><summary>{label}</summary>'
            f'<dl class="pc-facts">{rows}</dl></details>')


def p_card(p):
    f, alt, w, h = p["img"]
    label = STATUS[p["status"]][0]
    kv = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in p.get("kv", []))
    return f"""<article class="pc reveal" id="projekt-{p['slug']}" data-status="{p['status']}">
        <div class="pc-img">{img(f, alt, w, h)}<span class="pc-badge pc-badge--{p['status']}">{label}</span></div>
        <div class="pc-body">
          <p class="pc-place">{p['place']}</p>
          <h3>{p['name']}</h3>
          <p class="pc-kind">{p['kind']}</p>
          <p class="pc-desc">{p['desc']}</p>
          <dl class="pc-kv">{kv}</dl>
          {p_cta(p)}
        </div>
      </article>"""


def p_ref(p):
    label = STATUS[p["status"]][0]
    when = f" · {p['year']}" if p.get("year") else ""
    if p["status"] in CURRENT:
        act = (f'<a class="more" href="#anfrage" data-interest="projekt" data-project="{p["slug"]}" '
               f'data-track="project_card_click">{STATUS[p["status"]][1]}</a>')
    else:
        act = ""
    return f"""<li class="ref reveal" id="projekt-{p['slug']}" data-status="{p['status']}">
          <span class="ref-status ref-status--{p['status']}">{label}{when}</span>
          <h3>{p['name']}</h3>
          <p>{p['desc']}</p>{act}
        </li>"""


def p_group(statuses, empty):
    items = [p for p in PORTFOLIO if p["status"] in statuses]
    cards = "\n      ".join(p_card(p) for p in items if p.get("img"))
    refs = "\n        ".join(p_ref(p) for p in items if not p.get("img"))
    extra = ""
    if "entwicklung" in statuses:
        # Platz für Projekte in Entwicklung: keine erfundenen Projekte, sondern eine Vormerk-Karte.
        extra = """<article class="pc pc--soon reveal" data-status="entwicklung">
        <div class="pc-body">
          <span class="pc-badge pc-badge--entwicklung pc-badge--inline">In Entwicklung</span>
          <h3>Neue Projekte in Vorbereitung</h3>
          <p class="pc-desc">Die Gruppe prüft und entwickelt laufend weitere Wohnimmobilien in Norddeutschland und NRW. Lassen Sie sich vormerken, dann informieren wir Sie, sobald neue Projekte in die Vermarktung gehen.</p>
          <a class="btn btn--line pc-cta" href="#anfrage" data-interest="projekt" data-project="neue-projekte" data-track="project_card_click">Projektinformationen anfordern</a>
        </div>
      </article>"""
    ref_block = (f'\n    <h3 class="refs-title">Weitere Projekte</h3>\n    <ul class="refs">\n        {refs}\n    </ul>' if refs else "")
    return f"""<div class="pc-grid" data-group>
      {cards}
      {extra}
    </div>{ref_block}
    <p class="pc-empty" hidden>{empty}</p>"""


def filters():
    opts = [("alle", "Alle Projekte"), ("aktuell", "Aktuelle Projekte"), ("entwicklung", "In Entwicklung"),
            ("vermarktung", "In Vermarktung"), ("abgeschlossen", "Abgeschlossene Projekte")]
    btns = "".join(f'<button type="button" data-filter="{v}" aria-pressed="{str(i == 0).lower()}">{t}</button>'
                   for i, (v, t) in enumerate(opts))
    return f'<div class="pfilter" role="group" aria-label="Projekte filtern">{btns}</div>'


def case_study(c):
    over = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in c["overview"])
    secs = ""
    for title, text in c["sections"]:
        if text:
            secs += f'<div class="cs-step"><h4>{title}</h4><p>{text}</p></div>'
        elif PREVIEW:
            secs += f'<div class="cs-step cs-step--todo"><h4>{title}</h4>{todo("Angaben aus den Projektunterlagen")}</div>'
    top = max(v for _, v, _ in c["bars"])
    bars = "".join(
        f'<div class="cs-bar"><span>{k}</span><div class="cs-bar-track"><i style="width:{v / top * 100:.0f}%"></i></div><b>{shown}</b></div>'
        for k, v, shown in c["bars"])
    tiles = "".join(f'<div class="cs-tile"><b>{v}</b><span>{k}</span></div>' for v, k in c["tiles"])
    kind = ("Tatsächlich erzielt", "cs-tag--ok") if c["result_kind"] == "ergebnis" else ("Prognose", "cs-tag--plan")
    gallery = "".join(f'<figure class="cs-shot">{img(f, a, w, h)}</figure>' for f, a, w, h in c["gallery"])
    ba = ""
    if c["before_after"]:
        f, a, w, h = c["before_after"]
        ba = f'<h4 class="cs-sub">Vorher / Nachher</h4><div class="cs-ba">{img(f, a, w, h)}</div>'
    elif PREVIEW:
        ba = f'<h4 class="cs-sub">Vorher / Nachher</h4>{todo("Vorher-Nachher-Aufnahmen, sofern vorhanden")}'
    return f"""<article class="cs reveal" id="{c['key']}" data-case="{c['slug']}">
    <div class="cs-head">
      <p class="kicker">{c['kicker']}</p>
      <h3 class="cs-title">{c['title']}</h3>
    </div>
    <div class="cs-grid">
      <div class="cs-main">
        <h4 class="cs-sub">Projektübersicht</h4>
        <dl class="cs-over">{over}</dl>
        <div class="cs-steps">{secs}</div>
      </div>
      <aside class="cs-figs" aria-label="Kennzahlen {c['title']}">
        <div class="cs-figs-head"><h4>Relevante Kennzahlen</h4><span class="cs-tag {kind[1]}">{kind[0]}</span></div>
        <div class="cs-tiles">{tiles}</div>
        <div class="cs-bars">{bars}</div>
        <p class="cs-note">Projektbezogene Werte des Gesamtprojekts. Sie sind keine Rendite für Anleger. Vergangene Projektergebnisse sind kein verlässlicher Indikator für zukünftige Ergebnisse.</p>
      </aside>
    </div>
    <h4 class="cs-sub">Bildergalerie</h4>
    <div class="cs-gallery">{gallery}</div>
    {ba}
  </article>"""


def invest_band():
    invest = ["Beteiligung ab 10.000 €", "7 % p. a. vorgesehene Verzinsung*", "Vorgesehene quartalsweise Zinsauszahlung",
              "Mindestlaufzeit von 12 Monaten", "Kein eigener Immobilienkauf", "Kein persönlicher Vermieteraufwand"]
    hswg = ["Vermietete Eigentumswohnungen", "10 Jahre Mietausfallgarantie gemäß den vertraglichen Bedingungen",
            "Renovierungsversprechen", "Unterstützung bei der Finanzierung", "Vermietung und Verwaltung", "Keine Maklerprovision"]
    return f"""<section class="section section--navy inv" id="investieren">
  <div class="wrap">
    <div class="head reveal">
      <p class="kicker">Investmentmöglichkeiten</p>
      <h2>Sie möchten selbst in Immobilien investieren?</h2>
      <p class="lead">Nutzen Sie die Immobilienexpertise der Gerlach Immobilien Gruppe für Ihren persönlichen Vermögensaufbau. Entdecken Sie zwei unterschiedliche Wege, in Wohnimmobilien zu investieren.</p>
    </div>
    <div class="inv-grid">
      <article class="inv-card reveal">
        <img class="inv-logo" src="{IMG}tu-invest.png" alt="Logo der Hanseatischen Invest eG" width="438" height="282" loading="lazy">
        <p class="inv-label">Hanseatische Invest eG</p>
        <h3>In Immobilien investieren, ohne selbst zu kaufen.</h3>
        <p>Beteiligen Sie sich an einer Genossenschaft, die Kapital in reale Wohnimmobilienprojekte investiert. Profitieren Sie von der operativen Immobilienexpertise der Gerlach Immobilien Gruppe, ohne selbst eine Immobilie erwerben oder verwalten zu müssen.</p>
        {ticks(invest)}
        <div class="inv-actions">
          <a class="btn btn--navy" href="#anfrage" data-interest="invest" data-track="investment_cta_click">Informationen zur Beteiligung anfordern</a>
          <a class="more" href="{URL['invest']}" rel="noopener" target="_blank">Mehr über Hansea Invest erfahren</a>
        </div>
        <p class="inv-risk">*Die vorgesehene Verzinsung ist nicht garantiert. Es handelt sich um eine unternehmerische Beteiligung mit Totalverlustrisiko. Anleger beteiligen sich an der Genossenschaft und nicht unmittelbar an einzelnen Immobilienprojekten. Maßgeblich sind die jeweils aktuellen Konditionen und Risikohinweise auf <a href="{URL['invest']}" rel="noopener" target="_blank">hanseainvest.de</a>.</p>
      </article>
      <article class="inv-card reveal">
        <img class="inv-logo" src="{IMG}tu-hswg.png" alt="Logo der Hanseatischen Wohnungsgenossenschaft eG" width="600" height="257" loading="lazy">
        <p class="inv-label">Hanseatische Wohnungsgenossenschaft eG</p>
        <h3>Ihre eigene Immobilie als Kapitalanlage.</h3>
        <p>Erwerben Sie eine vermietete Eigentumswohnung als Kapitalanlage. Mit unserem Full-Service-Konzept begleiten wir Sie von der Auswahl der passenden Immobilie über die Finanzierung bis hin zur Vermietung und Verwaltung.</p>
        {ticks(hswg)}
        <div class="inv-actions">
          <a class="btn btn--navy" href="#anfrage" data-interest="wohnung" data-track="investment_cta_click">Verfügbare Kapitalanlagewohnungen anfragen</a>
          <a class="more" href="{URL['hswg']}" rel="noopener" target="_blank">Mehr über unser Full-Service-Konzept erfahren</a>
        </div>
        <p class="inv-risk">Die Mietausfallgarantie und das Renovierungsversprechen gelten gemäß den jeweiligen vertraglichen Bedingungen.</p>
      </article>
    </div>
  </div>
</section>"""


def radios(name, options, required=True):
    return "\n".join(
        f'<label class="choice"><input type="radio" name="{name}" value="{escape(o)}"{" required" if required and i == 0 else ""}><span>{o}</span></label>'
        for i, o in enumerate(options))


def project_form():
    interest = "\n".join(
        f'<label class="choice"><input type="radio" name="interesse" value="{v}"{" required" if i == 0 else ""}><span>{t}</span></label>'
        for i, (v, t) in enumerate(INTEREST))
    cur = [p for p in PORTFOLIO if p["status"] in CURRENT]
    done = [p for p in PORTFOLIO if p["status"] not in CURRENT]
    opt = lambda ps: "".join(f'<option value="{p["slug"]}">{p["name"]}</option>' for p in ps)
    select = (f'<option value="">Bitte wählen</option><optgroup label="Aktuelle Projekte">{opt(cur)}'
              f'<option value="neue-projekte">Neue Projekte in Vorbereitung</option></optgroup>'
              f'<optgroup label="Abgeschlossene Projekte und Referenzen">{opt(done)}</optgroup>')

    def q(name, legend, options, required=True, note=""):
        return f"""<fieldset class="full q">
            <legend>{legend}{"*" if required else ""}{note}</legend>
            <div class="choices">{radios(name, options, required)}</div>
          </fieldset>"""
    return f"""<form class="form pform" data-form="projekte" data-mailto="{EMAIL}" data-hs-portal="{HUBSPOT_PORTAL_ID}" data-hs-form="{HUBSPOT_FORM_ID}" data-hs-subscription="{HUBSPOT_MARKETING_SUBSCRIPTION_ID}" data-leadsource="GIG Website – Projekte" novalidate>
        <fieldset class="full">
          <legend>Wofür interessieren Sie sich?*</legend>
          <div class="choices">{interest}</div>
        </fieldset>
        <div class="full cond" data-when="invest" hidden>
          {q(*Q_INVEST)}
        </div>
        <div class="full cond" data-when="wohnung" hidden>
          {q(*Q_EQUITY)}
          {q(*Q_INCOME, required=False, note=' <span class="opt">(freiwillig)</span>')}
        </div>
        <div class="full cond" data-when="projekt" hidden>
          <div class="field"><label for="p-projekt">Für welches Projekt interessieren Sie sich?*</label>
            <select id="p-projekt" name="projekt" required>{select}</select></div>
        </div>
        <div class="field"><label for="p-vorname">Vorname*</label><input id="p-vorname" name="firstname" autocomplete="given-name" required></div>
        <div class="field"><label for="p-nachname">Nachname*</label><input id="p-nachname" name="lastname" autocomplete="family-name" required></div>
        <div class="field"><label for="p-email">E-Mail-Adresse*</label><input id="p-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="p-telefon">Telefonnummer*</label><input id="p-telefon" name="phone" type="tel" autocomplete="tel" required></div>
        {q(*Q_REACH, required=False)}
        <div class="field full"><label for="p-nachricht">Ihre Nachricht <span class="opt">(optional)</span></label><textarea id="p-nachricht" name="message"></textarea></div>
        <label class="consent full"><input type="checkbox" name="consent_processing" required>
          <span>Ich bin einverstanden, dass die Gerlach Immobilien Gruppe meine Angaben zur Bearbeitung meiner Anfrage speichert und verarbeitet. Details in der <a href="{LEGAL['Datenschutz']}">Datenschutzerklärung</a>.*</span></label>
        <label class="consent full"><input type="checkbox" name="consent_marketing">
          <span>Optional: Ich möchte gelegentlich Informationen zu Immobilien, Projekten und Veranstaltungen der Gruppe per E-Mail erhalten. Die Einwilligung kann ich jederzeit widerrufen.</span></label>
        <div class="full"><button class="btn btn--navy" type="submit">Informationen anfordern</button></div>
        <p class="form-status full" role="status" hidden></p>
      </form>
      <div class="pform-thanks" tabindex="-1" hidden>
        <h3>Vielen Dank für Ihr Interesse!</h3>
        <p>Ihre Anfrage wurde erfolgreich übermittelt. Unser zuständiges Team wird sich zeitnah mit Ihnen in Verbindung setzen, um Ihre Fragen zu beantworten und Ihnen weitere Informationen zur Verfügung zu stellen.</p>
      </div>"""


def address_ld(place):
    street, _, city = place.rpartition(", ")
    a = {"@type": "PostalAddress", "addressLocality": city, "addressCountry": "DE"}
    if street:
        a["streetAddress"] = street
    return a


def projekte():
    figs = "\n".join(
        f'      <div class="figure"><b data-count="{n}" data-suffix="{escape(suf)}">{shown}{escape(suf)}</b>'
        f"<span>{label}</span><small>{sub}</small></div>" for n, suf, shown, label, sub in FIGURES[:3])
    hero = f"""<section class="page-hero page-hero--img phero" style="--img:url('{IMG}projekt-borgfelde-hof.jpg')">
  <div class="wrap">
    <nav class="crumbs" aria-label="Brotkrumen"><a href="{B}">Start</a><span>/</span>Projekte</nav>
    <p class="kicker">Projekte</p>
    <h1>Immobilienprojekte, die Werte schaffen.</h1>
    <p>Vom Ankauf über die Modernisierung bis hin zur erfolgreichen Vermarktung – die Gerlach Immobilien Gruppe entwickelt Wohnimmobilien mit unternehmerischem Weitblick.</p>
    <p class="phero-sub">Entdecken Sie unsere aktuellen und abgeschlossenen Immobilienprojekte und erfahren Sie, welche Möglichkeiten Ihnen offenstehen, selbst in Immobilien zu investieren.</p>
    <div class="btn-row">
      <a class="btn btn--gold" href="#projekte">Projekte entdecken</a>
      <a class="btn btn--line-light" href="#investieren" data-track="investment_cta_click">Investmentmöglichkeiten entdecken</a>
    </div>
  </div>
</section>"""
    body = f"""{hero}

<section class="section--tight ptrack" aria-labelledby="track-title">
  <div class="wrap">
    <h2 class="visually-hidden" id="track-title">Kennzahlen und Track Record</h2>
    <div class="figures figures--3 reveal">
{figs}
    </div>
    <p class="note" style="margin-top:18px">Angaben der Gerlach Immobilien Gruppe.</p>
  </div>
</section>

<section class="section pport" id="projekte">
  <div class="wrap">
    <div class="head reveal">
      <p class="kicker">Immobilienportfolio</p>
      <h2>Unsere Immobilienprojekte im Überblick</h2>
      <p class="lead">Von der gezielten Bestandsentwicklung über die Modernisierung bis hin zur erfolgreichen Einzelvermarktung – entdecken Sie ausgewählte Projekte aus unserem Immobilienportfolio. Wie die Gruppe dabei arbeitet, zeigen die Geschäftsbereiche <a href="{B}geschaeftsbereiche/#ankauf">Immobilienankauf</a>, <a href="{B}geschaeftsbereiche/#entwicklung">Projektentwicklung</a> und <a href="{B}geschaeftsbereiche/#vertrieb">Vertrieb</a>.</p>
    </div>
    {filters()}
    <div class="pgroup" data-groupwrap="aktuell" id="aktuell">
      <h3 class="pgroup-title">Aktuelle Projekte</h3>
      {p_group(CURRENT, "In dieser Projektphase sind derzeit keine Projekte veröffentlicht. Weitere Projekte werden laufend ergänzt.")}
    </div>
    <p class="pgroup-skip" data-skip hidden>Die abgeschlossenen Projekte finden Sie <a href="#abgeschlossen">weiter unten</a>.</p>
  </div>
</section>

{invest_band()}

<section class="section section--soft" id="abgeschlossen">
  <div class="wrap">
    <div class="pgroup" data-groupwrap="abgeschlossen">
      <div class="head reveal">
        <p class="kicker">Referenzen</p>
        <h2>Abgeschlossene Projekte und Referenzen</h2>
        <p class="lead">Diese Projekte sind abgeschlossen: Die Wohnungen sind verkauft, eine Beteiligung oder ein Kauf ist hier nicht mehr möglich.</p>
      </div>
      {p_group(("abgeschlossen", "referenz"), "Mit dem gewählten Filter werden hier keine abgeschlossenen Projekte angezeigt.")}
    </div>
  </div>
</section>

<section class="section" id="fallstudien">
  <div class="wrap">
    <div class="head reveal">
      <p class="kicker">Projekte im Detail</p>
      <h2>Vom Ankauf bis zur letzten verkauften Wohnung</h2>
      <p class="lead">Zwei Projekte der Gerlach Immobilien Gruppe mit Maßnahmen, Vermarktung und Kennzahlen.</p>
    </div>
    {"".join(case_study(c) for c in CASES)}
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="cta pcta reveal">
      <div><h2>Unsere Projekte sind abgeschlossen. Ihre Investmentmöglichkeiten nicht.</h2>
        <p class="muted" style="color:var(--on-navy-muted)">Erfahren Sie, wie Sie sich über die Hanseatische Invest eG an einer Genossenschaft beteiligen können, die in Wohnimmobilien investiert, oder entdecken Sie aktuell verfügbare Eigentumswohnungen als Kapitalanlage.</p></div>
      <div class="pcta-actions">
        <a class="btn btn--gold" href="#anfrage" data-interest="invest" data-track="investment_cta_click">Beteiligungsmöglichkeiten entdecken</a>
        <a class="btn btn--line-light" href="#anfrage" data-interest="wohnung" data-track="investment_cta_click">Kapitalanlagewohnungen anfragen</a>
      </div>
    </div>
  </div>
</section>

<section class="section section--soft" id="anfrage">
  <div class="wrap contact">
    <div class="reveal">
      <p class="kicker">Anfrage</p>
      <h2>Interesse an unseren Immobilienprojekten?</h2>
      <p class="lead" style="margin-bottom:36px">Gerne informieren wir Sie über aktuelle Immobilienangebote, Beteiligungsmöglichkeiten und individuelle Investmentlösungen.</p>
      {project_form()}
    </div>
    {contact_card()}
  </div>
</section>

{cta("Sie haben ein Objekt mit Potenzial?", "Wir prüfen Mehrfamilienhäuser und Wohnungspakete schnell, professionell und diskret. Sprechen Sie mit unserem Ankaufsteam über Ihre Immobilie.", "kontakt/?anliegen=verkauf", "Objekt anbieten")}"""
    url = f"{SITE_URL}/projekte/"
    ld = [
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Start", "item": SITE_URL + "/"},
            {"@type": "ListItem", "position": 2, "name": "Projekte", "item": url}]},
        {"@context": "https://schema.org", "@type": "ItemList", "name": "Immobilienprojekte der Gerlach Immobilien Gruppe",
         "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "url": f"{url}#projekt-{p['slug']}",
              "item": {"@type": "Place", "name": p["name"], "description": p["desc"],
                       "address": address_ld(p["place"])}}
             for i, p in enumerate(PORTFOLIO)]},
    ]
    page("projekte/", "Immobilienprojekte & Investmentmöglichkeiten | Gerlach Immobilien Gruppe",
         "Entdecken Sie aktuelle und abgeschlossene Immobilienprojekte der Gerlach Immobilien Gruppe sowie Möglichkeiten, selbst in Wohnimmobilien zu investieren.",
         body, jsonld=ld)


PARTNERS = [
    ("vertriebspartner", "Vertriebspartner", "Für Finanz- und Immobilienberater, die ihren Kunden geprüfte Kapitalanlagen anbieten möchten.",
     ["Geprüfte Wohnimmobilien aus eigener Entwicklung", "Unterlagen und Schulungen", "Persönliche Ansprechpartner"]),
    ("affiliate", "Affiliate-Partner", "Für Medien, Communities und Unternehmen, die Interessenten an die Gruppe empfehlen möchten.",
     ["Einfacher Einstieg", "Transparente Zusammenarbeit", "Inhalte rund um Immobilien als Kapitalanlage"]),
    ("makler", "Makler &amp; Projektentwickler", "Sie haben ein Mehrfamilienhaus im Angebot oder ein Projekt, das einen starken Partner braucht?",
     ["Schnelle Prüfung angebotener Objekte", "Verbindliche Entscheidungen", "Gemeinsame Projektentwicklung"]),
    ("institutionell", "Institutionelle Investoren", "Für Family Offices, Fonds und Unternehmen, die in Wohnimmobilien investieren möchten.",
     ["Zugang zu Ankaufs- und Entwicklungsprojekten", "Erfahrung entlang der gesamten Wertschöpfungskette", "Individuelle Kooperationsmodelle"]),
]


def partner():
    cards = "\n".join(f"""      <article class="card reveal" id="{pid}">
        <h3>{t}</h3>
        <p>{txt}</p>
        {ticks(b)}
      </article>""" for pid, t, txt, b in PARTNERS)
    body = f"""{page_hero("Partnerschaften", "Gemeinsam mehr erreichen.", "Wir arbeiten mit Vertriebspartnern, Maklern, Projektentwicklern und Investoren zusammen, langfristig und auf Augenhöhe.", "karriere-team.jpg")}

<section class="section">
  <div class="wrap">
    <div class="head">
      <p class="kicker">Zusammenarbeit</p>
      <h2>Vier Wege zur Partnerschaft.</h2>
      <p class="lead">Die Konditionen der Zusammenarbeit besprechen wir im persönlichen Gespräch.</p>
    </div>
    <div class="grid-2">
{cards}
    </div>
  </div>
</section>

<section class="section section--navy">
  <div class="wrap">
    <div class="head"><p class="kicker">Warum mit der GIG</p><h2>Was Partner von uns erwarten können.</h2></div>
    {figures().replace('class="figures', 'class="figures figures--navy')}
  </div>
</section>

{contact_section("Partner werden", "Wählen Sie „Ich möchte mit der GIG zusammenarbeiten“ und beschreiben Sie kurz Ihr Vorhaben.")}"""
    page("partner/", "Partnerschaften | Gerlach Immobilien Gruppe",
         "Zusammenarbeit mit der Gerlach Immobilien Gruppe für Vertriebspartner, Affiliate-Partner, Makler, "
         "Projektentwickler und institutionelle Investoren.", body)


def press_cards(items):
    return "\n".join(f"""      <a class="press-item reveal" href="{url}" rel="noopener" target="_blank">
        <div class="press-thumb">{img(f'presse-{key}.jpg', 'Artikel in ' + src, 640, 420)}</div>
        <div class="press-body"><span class="press-source">{src}</span><h3>{title}</h3><span class="more">Artikel lesen</span></div>
      </a>""" for key, src, url, title, _ in items)


def insights():
    body = f"""{page_hero("Insights &amp; Wissen", "Wissen, das Entscheidungen leichter macht.", "Bücher, Presse und Hintergründe rund um Immobilien als Kapitalanlage.", "hero-presse.jpg")}

<section class="section" id="buch">
  <div class="wrap">
    <div class="book reveal">
      <div class="photo">{img('buch-spiegel-bestseller.jpg', 'Buch „Immobilien Investitionen leicht gemacht“ von Stephan Gerlach', 1600, 554)}</div>
      <div>
        <p class="kicker">Bücher &amp; Hörbücher · SPIEGEL-Bestseller</p>
        <h3>Immobilien Investitionen leicht gemacht</h3>
        <p style="color:var(--on-navy-muted)">Im SPIEGEL-Bestseller zeigt Stephan Gerlach, wie Vermögensaufbau mit Immobilien funktioniert:
        von der Auswahl der richtigen Wohnung über die Finanzierung bis zur Vermietung.</p>
        <div class="btn-row"><a class="btn btn--gold" href="{B}kontakt/?anliegen=anderes">Buch anfragen</a></div>
      </div>
    </div>
  </div>
</section>

<section class="section section--soft" id="presse">
  <div class="wrap">
    <div class="head"><p class="kicker">Presse &amp; News</p><h2>Die GIG in den Medien.</h2></div>
    <div class="press">
{press_cards(PRESS)}
    </div>
  </div>
</section>

<section class="section" id="themen">
  <div class="wrap">
    <div class="head"><p class="kicker">Podcast, Blog &amp; Videos</p><h2>Reports, Blog, Videos und Podcast.</h2>
      <p class="lead">Hören, lesen, ansehen: Unser Wissen rund um Immobilien und Vermögensaufbau, in dem Format, das zu Ihnen passt.</p></div>
    {podcast()}
    <div class="grid-3 media-cards">
      <a class="card reveal" href="{BLOG_URL}" rel="noopener" target="_blank"><h3>Blog</h3><p>Beiträge zu Markt, Finanzierung und Vermögensaufbau mit Immobilien.</p><span class="more">Zum Blog</span></a>
      <a class="card reveal" href="https://www.youtube.com/@gerlachimmobiliengruppe" rel="noopener" target="_blank"><h3>Videos</h3><p>Erklärvideos und Gespräche aus der Gruppe auf unserem YouTube-Kanal.</p><span class="more">Zu YouTube</span></a>
      <div class="card reveal"><span class="tag-soon">In Vorbereitung</span><h3>Reports &amp; Leitfäden</h3><p>Praxiswissen zu Kapitalanlage, Aufteilung und Sanierung zum Download.</p></div>
    </div>
  </div>
</section>"""
    page("insights/", "Insights & Wissen | Gerlach Immobilien Gruppe",
         "SPIEGEL-Bestseller von Stephan Gerlach, Presseberichte und Wissen rund um Immobilien als Kapitalanlage.", body)


def karriere():
    body = f"""{page_hero("Karriere", "Dein Einstieg in eine Branche voller Chancen.", "Gestalte mit uns die Zukunft des Wohnens, in einer wachsenden Immobiliengruppe in Hamburg.", "karriere-team.jpg")}

<section class="section">
  <div class="wrap split">
    <div class="reveal">
      <p class="kicker">Du suchst mehr als nur einen Job?</p>
      <h2>Gestalten, Verantwortung übernehmen, Teil des Teams werden.</h2>
      <p>Du willst gestalten, Verantwortung übernehmen und Teil eines dynamischen Teams werden, das Immobilien liebt
      und lebt? Dann bist du bei der Gerlach Immobilien Gruppe genau richtig. Wir stehen für Wachstum, Qualität und
      Leidenschaft und suchen Menschen, die genauso ticken wie wir.</p>
      <p>Ganz gleich, ob du erste Erfahrungen mitbringst oder Profi bist: Bei uns bekommst du die Chance, dich fachlich
      und persönlich weiterzuentwickeln.</p>
      <div class="btn-row">
        <a class="btn btn--navy" href="{JOBS}" rel="noopener" target="_blank">Offene Stellen ansehen</a>
        <a class="more" href="{JOBS_INITIATIV}" rel="noopener" target="_blank">Initiativ bewerben</a>
      </div>
    </div>
    <div class="photo ar-4-5 reveal">{img('karriere-team.jpg', 'Drei Kolleginnen und Kollegen der GIG am Schreibtisch', 1000, 1333)}</div>
  </div>
</section>

<section class="section section--grey">
  <div class="wrap">
    <div class="head"><p class="kicker">Wen wir suchen</p><h2>Wir wachsen weiter.</h2>
      <p class="lead">Wir suchen motivierte Persönlichkeiten in unterschiedlichen Bereichen.</p></div>
    <div class="grid-3">
      <div class="card reveal"><h3>Immobilienexperten &amp; Kapitalberater</h3><p>Beratung, Vertrieb und Begleitung unserer Kunden und Anleger.</p></div>
      <div class="card reveal"><h3>Einkäufer, Finanzierungsberater &amp; Setter/Closer</h3><p>Ankauf, Finanzierung und Abschluss: vom ersten Gespräch bis zur Unterschrift.</p></div>
      <div class="card reveal"><h3>Hausmeister, Handwerker &amp; technische Allrounder</h3><p>Sanierung und Betreuung unserer Häuser.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="grid-3">
      <div class="reveal"><h3>Wachstum</h3><p class="muted">Eine Unternehmensgruppe mit vielen Marken, in der du Neues aufbauen kannst.</p></div>
      <div class="reveal"><h3>Qualität</h3><p class="muted">Wir modernisieren Häuser nachhaltig und stehen für das, was wir bauen.</p></div>
      <div class="reveal"><h3>Leidenschaft</h3><p class="muted">Ein Team, das Immobilien liebt und lebt, mit kurzen Wegen in Hamburg.</p></div>
    </div>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="cta reveal">
      <div><h2>Bereit für den nächsten Schritt?</h2><p style="color:var(--on-navy-muted)">Bewirb dich auf eine Stelle oder schick uns deine Initiativbewerbung. Fragen: <a style="color:#fff" href="mailto:{EMAIL}?subject=Frage%20zur%20Bewerbung">{EMAIL}</a></p></div>
      <a class="btn btn--gold" href="{JOBS}" rel="noopener" target="_blank">Zu den Stellen</a>
    </div>
  </div>
</section>"""
    page("karriere/", "Karriere | Gerlach Immobilien Gruppe",
         "Karriere bei der Gerlach Immobilien Gruppe: offene Stellen und Initiativbewerbung für Immobilienexperten, "
         "Berater, Einkäufer und Handwerker in Hamburg.", body)


def kontakt():
    body = f"""{page_hero("Kontakt", "Wir freuen uns auf Ihre Nachricht.", "Ob Verkauf, Kapitalanlage, Beteiligung oder Zusammenarbeit: Wir melden uns zeitnah bei Ihnen.", "hero-kontakt.jpg")}

{contact_section("Wie können wir helfen?")}"""
    page("kontakt/", "Kontakt | Gerlach Immobilien Gruppe",
         "Kontakt zur Gerlach Immobilien Gruppe in Hamburg: Telefon, E-Mail und Kontaktformular für Verkauf, "
         "Kapitalanlage, Beteiligung und Zusammenarbeit.", body, jsonld=[ORG_LD])


# Über uns: Abteilungen und Standorte. ENTWURF, Abteilungen aus den Rollen der Geschäftsführung abgeleitet.
DEPARTMENTS = [
    ("compass", "Geschäftsführung &amp; Strategie", "Stephan Gerlach", "Gründer &amp; CEO",
     "Setzt die Richtung der Gruppe, verantwortet Ankauf­entscheidungen und hält die Unternehmen des Ökosystems zusammen."),
    ("gear", "Operations &amp; Projektsteuerung", "Sophia Dobuch", "COO",
     "Steuert Abläufe, Projekte und Prozesse, damit vom Ankauf bis zur Übergabe alles ineinandergreift."),
    ("building", "Vermietung &amp; Bestands­management", "Rainer Bartlau", "Chief Rental Officer",
     "Kümmert sich um Vermietung, Mieterbetreuung und den langfristigen Werterhalt der Wohnungen."),
    ("chart", "Vertrieb", "Kai Raila", "CCO",
     "Bringt Wohnungen und Beteiligungen mit den passenden Anlegern und Selbstnutzern zusammen."),
    ("euro", "Finanzen &amp; Controlling", "Clemens Löscher", "CFO",
     "Verantwortet Finanzierung, Controlling und die wirtschaftliche Planung jedes Projekts."),
    ("users", "Relationship Management", "Falk Ostermann", "Director Relationship Management",
     "Pflegt die Beziehungen zu Partnern, Investoren und Mitgliedern der Genossenschaft."),
]

# Standorte für die Weltkarte: (Stadt, Land, Breite, Länge, Rolle). Remote-Standorte bitte ergänzen.
LOCATIONS = [
    ("Hamburg", "Deutschland", 53.55, 9.99, "Hauptsitz"),
]
MAP_LAT0, MAP_LAT1 = 80, -58


def world_map():
    pins = []
    for city, country, lat, lon, role in LOCATIONS:
        x = (lon + 180) / 360 * 100
        y = (MAP_LAT0 - lat) / (MAP_LAT0 - MAP_LAT1) * 100
        hq = " pin--hq" if role == "Hauptsitz" else ""
        pins.append(f'<li class="pin{hq}" style="left:{x:.2f}%;top:{y:.2f}%"><span class="pin-dot"></span>'
                    f'<span class="pin-label"><b>{city}</b>{role if hq else country}</span></li>')
    countries = len({c for _, c, *_ in LOCATIONS})
    return f"""<div class="world reveal">
      <img src="{IMG}world-dots.svg" alt="" width="1000" height="383" loading="lazy">
      <ul class="world-pins" aria-label="Standorte">{''.join(pins)}</ul>
    </div>
    <div class="world-facts">
      <div><b>{len(LOCATIONS)}</b><span>{'Standort' if len(LOCATIONS) == 1 else 'Standorte'}</span></div>
      <div><b>{countries}</b><span>{'Land' if countries == 1 else 'Länder'}</span></div>
      <div><b>45</b><span>Mitarbeitende</span></div>
    </div>"""


def departments():
    return '<div class="depts">' + "".join(f"""
      <article class="dept reveal">
        {icon(ic)}
        <h3>{name}</h3>
        <p>{text}</p>
        <div class="dept-lead"><span>Leitung</span><b>{lead}</b><small>{role}</small></div>
      </article>""" for ic, name, lead, role, text in DEPARTMENTS) + "\n    </div>"


VALUES = [
    ("house", "Gewohnt wird immer.",
     "Wohnen lässt sich nicht digitalisieren. Wir achten auf das, was Familien wirklich brauchen: Sicherheit, Schulen und Infrastruktur in der Nähe. Dort, wo langfristig Nachfrage nach Wohnraum besteht, investieren wir."),
    ("chart", "Wertsteigerung statt reinem Vertrieb.",
     "Wir verkaufen nicht einfach Wohnungen weiter. Mit eigenem Netzwerk und Know-how entwickeln wir die Häuser selbst und wissen genau, wo jeder investierte Euro den größten Unterschied macht."),
    ("hands", "Begleitung statt Abschluss.",
     "Für viele ist es das größte Investment ihres Lebens. Bei uns sollen sie sich gut aufgenommen, ernst genommen und sicher beraten fühlen, und wir begleiten sie über Jahre."),
    ("key", "Wir glauben an unser Produkt.",
     "Unser Team ist loyal und denkt langfristig. Viele Mitarbeitende kaufen nach der Probezeit selbst Immobilien. Ein besseres Signal für unsere Kundinnen und Kunden gibt es kaum."),
]


def values():
    return "\n      ".join(
        f'<article class="value reveal">{icon(i)}<h3>{t}</h3><p>{d}</p></article>' for i, t, d in VALUES)


def ueber_uns():
    body = f"""{page_hero("Über uns", "Die Menschen und Strukturen hinter der GIG.", "Eine Hamburger Immobiliengruppe mit klaren Zuständigkeiten, erfahrener Führung und einem Team, das über Hamburg hinaus zusammenarbeitet.", "ueber-uns-buero.jpg")}

<section class="section" id="geschichte">
  <div class="wrap split split--top story">
    <div class="reveal">
      <p class="kicker">Unsere Geschichte</p>
      <h2>Aus einem eigenen System wurde eine Gruppe.</h2>
      <p class="lead">Am Anfang stand eine persönliche Entscheidung: Stephan Gerlach legte sein bis dahin erarbeitetes Geld in Immobilien an und merkte schnell, dass er nicht alles selbst machen wollte, auch um mehr Zeit für seine Familie zu haben.</p>
      <p>Also übertrug er die Baustellen, die Finanzierung und später den Verkauf an Menschen, die genau das können. Daraus entstand ein System, das nicht nur für ihn funktioniert. Heute stellt die Gerlach Immobilien Gruppe diese Dienstleistung anderen zur Verfügung: Wir kaufen Mehrfamilienhäuser, modernisieren sie, teilen sie auf und begleiten Selbstnutzer und Kapitalanleger vom ersten Gespräch bis zur vermieteten Wohnung.</p>
      <p>Unser Antrieb ist einfach: Menschen die Kapitalanlage und Altersvorsorge mit Immobilien so leicht wie möglich zu machen. Aus demselben Grund hat Stephan Gerlach sein Buch geschrieben. Viele kennen die Vorteile von Immobilien nicht, und wer Fehler macht, spürt den Hebel in beide Richtungen. Wir nehmen unseren Kundinnen und Kunden deshalb das gesamte Paket ab.</p>
      <div class="btn-row"><a class="btn btn--navy" href="{B}unternehmen/#oekosystem">Unser Ökosystem</a><a class="more" href="{B}insights/#buch">Zum Buch</a></div>
    </div>
    <figure class="story-quote reveal">
      <svg class="story-quote-mark" width="40" height="32" viewBox="0 0 40 32" aria-hidden="true"><path fill="currentColor" d="M0 32V19.2C0 8.5 5.3 2.1 15.9 0l1.9 4.3C12 6 9 9.6 8.6 15H16v17H0zm22.2 0V19.2C22.2 8.5 27.5 2.1 38.1 0L40 4.3c-5.8 1.7-8.8 5.3-9.2 10.7h7.4v17H22.2z"/></svg>
      <blockquote>Dieses System funktioniert ja nicht nur für mich. Im Endeffekt kann ich diese Dienstleistung jetzt genauso anderen Menschen zur Verfügung stellen.</blockquote>
      <figcaption>{img("team-stephan-gerlach.jpg", "Stephan Gerlach", 96, 96)}<span><b>Stephan Gerlach</b>Gründer &amp; CEO</span></figcaption>
    </figure>
  </div>
  <div class="wrap">
    <div class="values">
      {values()}
    </div>
    {figures()}
  </div>
</section>

<section class="section section--soft" id="abteilungen">
  <div class="wrap">
    <div class="head">
      <p class="kicker">Abteilungen</p>
      <h2>Klare Zuständigkeiten, ein gemeinsames Ziel.</h2>
      <p class="lead">Jede Abteilung verantwortet einen Teil der Wertschöpfung und wird von einem Mitglied der Geschäftsführung geleitet.</p>
    </div>
    {departments()}
  </div>
</section>

<section class="section section--navy" id="standorte">
  <div class="wrap">
    <div class="head head--row">
      <div>
        <p class="kicker">Standorte &amp; Remote-Team</p>
        <h2>Zuhause in Hamburg. Vernetzt in aller Welt.</h2>
        <p class="lead">Unser Hauptsitz ist in Hamburg. Viele Kolleginnen und Kollegen arbeiten remote und bringen ihre Erfahrung von verschiedenen Orten aus ein, digital vernetzt und eng abgestimmt.</p>
      </div>
    </div>
    {world_map()}
    <p class="world-note">Platzhalter: Die Remote-Standorte werden ergänzt, sobald die Liste vorliegt.</p>
  </div>
</section>

<section class="section" id="team">
  <div class="wrap">
    <div class="head"><p class="kicker">Geschäftsführung</p><h2>Die Menschen hinter unseren Werten.</h2></div>
    {founder()}
    <div style="margin-top:72px">
      {team(skip_founder=True)}
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap">
    <div class="cta">
      <div><h2>Teil des Teams werden?</h2><p style="margin:0;color:var(--on-navy)">Ob in Hamburg oder remote: Wir freuen uns über Menschen, die mit uns Werte schaffen.</p></div>
      <div class="btn-row" style="margin:0"><a class="btn btn--gold" href="{B}karriere/">Offene Stellen</a><a class="btn btn--line-light" href="{B}kontakt/">Kontakt</a></div>
    </div>
  </div>
</section>"""
    page("ueber-uns/", "Über uns | Gerlach Immobilien Gruppe",
         "Über die Gerlach Immobilien Gruppe: Abteilungen, Geschäftsführung, Team und Standorte in Hamburg und weltweit.", body, jsonld=[ORG_LD])


def impressum():
    body = f"""{page_hero("Rechtliches", "Impressum", "Angaben gemäß § 5 TMG und Hinweise zur Haftung.", crumb="Impressum")}

<section class="section legal">
  <div class="wrap legal-grid">
    <aside class="legal-cards">
      <div class="legal-card legal-card--navy">
        <p class="kicker">Anbieter</p>
        <h2>Gerlach Verwaltungs- und Beteiligungsges.mbH</h2>
        <p>Langenhorner Chaussee 155<br>22415 Hamburg</p>
      </div>
      <div class="legal-card">
        <p class="kicker">Kontakt</p>
        <dl class="legal-dl">
          <dt>Telefon</dt><dd><a href="tel:+4940228623720">+49 40 22862372-0</a></dd>
          <dt>E-Mail</dt><dd><a href="mailto:info@gerlachgroup.de">info@gerlachgroup.de</a></dd>
        </dl>
      </div>
      <div class="legal-card">
        <p class="kicker">Register &amp; Vertretung</p>
        <dl class="legal-dl">
          <dt>Handelsregister</dt><dd>HRB 153780</dd>
          <dt>Registergericht</dt><dd>Amtsgericht Hamburg</dd>
          <dt>USt-IdNr.</dt><dd>DE320623851</dd>
          <dt>Geschäftsführer</dt><dd>Stephan Hilmar Gerlach</dd>
        </dl>
      </div>
    </aside>
    <div class="legal-text">
      <h2>Streitschlichtung</h2>
      <p>Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:
      <a href="https://ec.europa.eu/consumers/odr" rel="noopener" target="_blank">https://ec.europa.eu/consumers/odr</a>.
      Unsere E-Mail-Adresse finden Sie oben im Impressum.</p>
      <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
      <h2>Haftung für Inhalte</h2>
      <p>Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.</p>
      <p>Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.</p>
      <h2>Haftung für Links</h2>
      <p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.</p>
      <p>Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.</p>
      <h2>Urheberrecht</h2>
      <p>Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.</p>
      <p>Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.</p>
    </div>
  </div>
</section>"""
    page("impressum/", "Impressum | Gerlach Immobilien Gruppe",
         "Impressum der Gerlach Immobilien Gruppe: Anbieterkennzeichnung, Kontakt, Registerangaben und Haftungshinweise.", body)


def datenschutz():
    from gig_legal_data import DATENSCHUTZ_TOC, DATENSCHUTZ_HTML
    toc = "\n".join(f'          <li><a href="#{sid}">{t}</a></li>' for sid, t in DATENSCHUTZ_TOC)
    body = f"""{page_hero("Rechtliches", "Datenschutz&shy;erklärung", "Wie wir mit Ihren personenbezogenen Daten umgehen und welche Rechte Sie haben.", crumb="Datenschutz")}

<section class="section legal">
  <div class="wrap legal-grid">
    <aside class="legal-toc">
      <nav aria-label="Inhalt">
        <p class="kicker">Inhalt</p>
        <ol>
{toc}
        </ol>
      </nav>
      <div class="legal-card legal-card--navy">
        <p class="kicker">Fragen zum Datenschutz?</p>
        <p><a href="mailto:info@gerlachgroup.de">info@gerlachgroup.de</a><br><a href="tel:+4940228623720">+49 40 22862372-0</a></p>
      </div>
    </aside>
    <div class="legal-text">
{DATENSCHUTZ_HTML}
    </div>
  </div>
</section>"""
    page("datenschutz/", "Datenschutzerklärung | Gerlach Immobilien Gruppe",
         "Datenschutzerklärung der Gerlach Immobilien Gruppe: Informationen zur Verarbeitung personenbezogener Daten und zu Ihren Rechten.", body)


REDIRECTS = {"oeffentlichkeitsarbeit/": "insights/", "hero-optionen/": ""}


def extras():
    for old, new in REDIRECTS.items():
        out = ROOT / old / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(f"""<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Weiterleitung</title>
<meta name="robots" content="noindex"><link rel="canonical" href="{SITE_URL}/{new}">
<meta http-equiv="refresh" content="0; url=../{new}"></head>
<body><p>Diese Seite ist umgezogen: <a href="../{new}">weiter</a>.</p></body></html>
""", encoding="utf-8")
    rules = "\n".join(f"RedirectMatch 301 ^/{old.rstrip('/')}/?$ /{new}" for old, new in REDIRECTS.items())
    robots_header = '<IfModule mod_headers.c>\n  Header set X-Robots-Tag "noindex, nofollow"\n</IfModule>\n' if PREVIEW else ""
    www_redirect = ("<IfModule mod_rewrite.c>\n  RewriteEngine On\n  RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]\n"
                    "  RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]\n</IfModule>\n")
    (ROOT / ".htaccess").write_text(f"""# Generated by scripts/build-gig-site.py
{www_redirect}{robots_header}<IfModule mod_headers.c>
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
ErrorDocument 404 /index.html
{rules}
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpeg "access plus 30 days"
  ExpiresByType image/png "access plus 30 days"
  ExpiresByType font/woff2 "access plus 1 year"
</IfModule>
""", encoding="utf-8")
    robots = "User-agent: *\nDisallow: /\n" if PREVIEW else f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n"
    (ROOT / "robots.txt").write_text(robots, encoding="utf-8")
    urls = ["", "unternehmen/", "geschaeftsbereiche/", "projekte/", "partner/", "insights/", "karriere/", "kontakt/", "ueber-uns/", "impressum/", "datenschutz/"]
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE_URL}/{u}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
    print("wrote redirects, .htaccess, robots.txt, sitemap.xml")


if __name__ == "__main__":
    home()
    unternehmen()
    geschaeftsbereiche()
    projekte()
    partner()
    insights()
    karriere()
    kontakt()
    ueber_uns()
    impressum()
    datenschutz()
    extras()
