#!/usr/bin/env python3
"""Build the static Gerlach Immobilien Gruppe (GIG) website in sites/gig/.

The pages mirror gerlachgroup.de (Home, Über uns, Kontakt, Öffentlichkeitsarbeit,
Karriere) with the copy of the live site, set in the Hansea Invest design system
(Navy/Gold, Cormorant Garamond + Inter, layout patterns of hanseainvest.de).
Header and footer live here once; run the script after changing any text:

    python3 scripts/build-gig-site.py
"""

from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "sites/gig"

PHONE = "+49 40 22862372-0"
PHONE_HREF = "tel:+4940228623720"
EMAIL = "info@gerlachgroup.de"
ADDRESS = "Langenhorner Chaussee 155, 22415 Hamburg"
LINKEDIN = "https://de.linkedin.com/company/gerlach-immobilien-gruppe"
JOBS = "https://gerlach-immobilien-gruppe.jobs.personio.de/?language=de"
JOBS_INITIATIV = "https://gerlach-immobilien-gruppe.jobs.personio.de/job/1789032?display=de"
MAPS = "https://www.openstreetmap.org/search?query=Langenhorner%20Chaussee%20155%2C%2022415%20Hamburg"
LEGAL = {
    "Impressum": "https://gerlachgroup.de/impressum/",
    "Datenschutzerklärung": "https://gerlachgroup.de/datenschutzerklarung/",
    "Cookie-Richtlinie": "https://gerlachgroup.de/cookie-richtlinie-eu/",
}

NAV = [
    ("", "Home"),
    ("ueber-uns/", "Über uns"),
    ("oeffentlichkeitsarbeit/", "Öffentlichkeitsarbeit"),
    ("karriere/", "Karriere"),
    ("kontakt/", "Kontakt"),
]

LINKEDIN_ICON = (
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56'
    'v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 '
    '3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z'
    'M22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 '
    '22.22 0Z"/></svg>'
)


def page(slug, title, description, body):
    depth = slug.count("/")
    base = "../" * depth
    nav = "\n".join(
        f'      <a href="{base}{href}"{" aria-current=\"page\"" if href == slug else ""}>{label}</a>'
        for href, label in NAV
    )
    legal = "\n".join(f'          <li><a href="{url}">{label}</a></li>' for label, url in LEGAL.items())
    pages = "\n".join(f'          <li><a href="{base}{href}">{label}</a></li>' for href, label in NAV)
    html = f"""<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(title)}</title>
  <meta name="description" content="{escape(description)}">
  <meta property="og:title" content="{escape(title)}">
  <meta property="og:description" content="{escape(description)}">
  <meta property="og:image" content="https://gerlachgroup.de/assets/img/hero-hamburg.jpg">
  <meta name="theme-color" content="#141a46">
  <link rel="icon" type="image/png" href="{base}assets/img/logo-gig-mark.png">
  <link rel="preload" href="{base}assets/fonts/cormorant-garamond-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{base}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{base}assets/gig.css">
  <script src="{base}assets/gig.js" defer></script>
</head>
<body>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="{base}" aria-label="Gerlach Immobilien Gruppe, Startseite">
      <img src="{base}assets/img/logo-gig-mark.png" alt="" width="583" height="395">
      <span class="brand-name">Gerlach<br>Immobilien Gruppe</span>
    </a>
    <nav class="nav" aria-label="Hauptnavigation">
{nav}
    </nav>
    <a class="header-social" href="{LINKEDIN}" aria-label="Gerlach Immobilien Gruppe auf LinkedIn" rel="noopener" target="_blank">{LINKEDIN_ICON}</a>
    <a class="btn btn--gold header-cta" href="{base}kontakt/">Gespräch vereinbaren</a>
    <button class="menu-toggle" type="button" aria-label="Menü" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
<main id="inhalt">
{body.replace("{{BASE}}", base)}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <div class="brand"><img src="{base}assets/img/logo-gig-mark-weiss.png" alt="" width="583" height="395" loading="lazy"><span class="brand-name">Gerlach<br>Immobilien Gruppe</span></div>
        <p>Mit Leidenschaft und Nachhaltigkeit verwandelt GIG Immobilien und ist damit Vorreiter für moderne Wohnträume in ganz Norddeutschland.</p>
      </div>
      <div>
        <span class="footer-label">Seiten</span>
        <ul>
{pages}
        </ul>
      </div>
      <div>
        <span class="footer-label">Rechtliches</span>
        <ul>
{legal}
        </ul>
      </div>
      <div>
        <span class="footer-label">Standort</span>
        <ul>
          <li>Langenhorner Chaussee 155<br>22415 Hamburg</li>
          <li><a href="{PHONE_HREF}">{PHONE}</a></li>
          <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
          <li><a class="social" href="{LINKEDIN}" rel="noopener" target="_blank">{LINKEDIN_ICON} LinkedIn</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© Gerlach Verwaltungs- und Beteiligungsges.mbH</span>
      <span>Ein Unternehmen der Gerlach Immobilien Gruppe · Hamburg</span>
    </div>
  </div>
</footer>
</body>
</html>
"""
    out = ROOT / slug / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(ROOT.parent.parent))


IMG = "{{BASE}}assets/img/"


def img(name, alt, w, h, lazy=True, cls=None):
    c = f' class="{cls}"' if cls else ""
    loading = ' loading="lazy" decoding="async"' if lazy else ""
    return f'<img{c} src="{IMG}{name}" alt="{escape(alt)}" width="{w}" height="{h}"{loading}>'


def page_hero(eyebrow, title, text, image):
    p = f"\n    <p>{text}</p>" if text else ""
    return f"""<section class="page-hero" style="background-image:url('{IMG}{image}')">
  <div class="wrap">
    <span class="eyebrow">{eyebrow}</span>
    <h1>{title}</h1>{p}
  </div>
</section>"""


def contact_section(heading="Interesse? Sprechen Sie mit uns.", intro=None):
    intro = intro or "Wir freuen uns auf Ihre Anfrage per E-Mail, über das Kontaktformular oder Ihren Anruf."
    return f"""<section class="section" id="kontakt">
  <div class="wrap split split--wide">
    <div class="reveal">
      <span class="eyebrow">Kontaktieren Sie uns</span>
      <h2>{heading}</h2>
      <p class="lead">{intro}</p>
      {contact_form()}
    </div>
    <aside class="contact-card reveal" aria-label="Kontaktdaten">
      <span class="eyebrow">Gerlach Immobilien Gruppe</span>
      <h3>So erreichen Sie uns</h3>
      <ul class="contact-list">
        <li><span>Telefon</span><a href="{PHONE_HREF}">{PHONE}</a></li>
        <li><span>E-Mail</span><a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li><span>Adresse</span><a href="{MAPS}" rel="noopener" target="_blank">{ADDRESS}</a></li>
        <li><span>LinkedIn</span><a href="{LINKEDIN}" rel="noopener" target="_blank">Gerlach Immobilien Gruppe</a></li>
      </ul>
    </aside>
  </div>
</section>"""


def contact_form():
    legal = LEGAL["Datenschutzerklärung"]
    return f"""<form class="form" data-mailto="{EMAIL}" style="margin-top:32px">
        <div class="field"><label for="vorname">Vorname*</label><input id="vorname" name="vorname" autocomplete="given-name" required></div>
        <div class="field"><label for="nachname">Nachname*</label><input id="nachname" name="nachname" autocomplete="family-name" required></div>
        <div class="field"><label for="email">E-Mail*</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="telefon">Telefonnummer</label><input id="telefon" name="telefon" type="tel" autocomplete="tel"></div>
        <div class="field full"><label for="nachricht">Nachricht*</label><textarea id="nachricht" name="nachricht" required></textarea></div>
        <label class="consent full"><input type="checkbox" name="einwilligung" required>
          <span>Ich bin einverstanden, dass die GIG meine Angaben speichert und verarbeitet, um meine Anfrage zu beantworten. Mehr dazu in der <a href="{legal}">Datenschutzerklärung</a>.</span></label>
        <div class="full"><button class="btn btn--gold" type="submit">Anfrage senden</button></div>
        <p class="form-note full" hidden>Ihr E-Mail-Programm öffnet sich mit der vorbereiteten Nachricht. Bitte senden Sie sie dort ab.</p>
      </form>"""


# ------------------------------------------------------------------ Home

COMPANIES = [
    ("logo-hwg.png", 451, 150, "Hanseatische Wohnungsgenossenschaft eG",
     "Die Hanseatische Wohnungsgenossenschaft hat es sich zum Ziel gesetzt, mindestens einem Menschen pro Tag auf "
     "dem Weg zu Vermögensaufbau und finanzieller Freiheit zu helfen. Wir beraten unsere Käufer gemäß ihrer "
     "Lebensplanung und begleiten sie von der Finanzierung über den Kauf bis zur späteren Bewirtschaftung und dem "
     "Aufbau eines Portfolios.",
     "https://hanseatische-wohnungsgenossenschaft.de/"),
    ("logo-wiroptimierendeinhaus.png", 467, 114, "wiroptimierendeinhaus.de",
     "Projektentwicklung als Service: ob Mehrfamilienhaus, Wohnung oder Einfamilienhaus. Unser Expertenteam bringt "
     "das Wissen aus mehreren hundert Transaktionen ein, um den Wert Ihrer Immobilie nachhaltig zu erhöhen. "
     "Spezialisiert auf Norddeutschland, auf Wunsch auch darüber hinaus.",
     "https://wiroptimierendeinhaus.de/"),
    ("logo-wirmietendeinhaus.png", 471, 121, "wirmietendeinhaus.de",
     "Wir mieten Immobilien unkompliziert an, renovieren sie und vermieten sie möbliert als WGs und Business "
     "Apartments weiter. Für Eigentümer heißt das: mehr mit der Immobilie verdienen und weniger Arbeit in die "
     "Verwaltung stecken.",
     "https://wirmietendeinhaus.de/"),
    ("logo-club.png", 418, 225, "Club der Kapitalanleger",
     "Der exklusive Club der Kapitalanleger der Gerlach Immobilien Gruppe und der Hanseatischen Invest eG: Zugang zu "
     "hochwertigen Immobilieninvestitionen, einem Netzwerk von Experten, Events und Ressourcen für Ihre Investitionen.",
     "https://www.clubderkapitalanleger.de/"),
]

BRANDS = [
    ("logo-gig-akademie.png", "GIG Akademie"),
    ("logo-hansea-finance.png", "Hansea Finance"),
    ("logo-hausverwaltung.png", "Hanseatische Hausverwaltung"),
    ("logo-wirkaufendeinenhandwerksbetrieb.png", "wirkaufendeinenhandwerksbetrieb.de"),
    ("logo-deintausender.png", "deintausender.de"),
]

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

AWARDS = [
    ("siegel-top-100-unternehmer-2024.png", "Top 100 Unternehmer 2024, ERFOLG Magazin"),
    ("siegel-top-100-coaches-berater-2024.png", "Top 100 Coaches & Berater 2024, ERFOLG Magazin"),
    ("siegel-top-100-coaches-berater-2025.png", "Top 100 Coaches & Berater 2025, ERFOLG Magazin"),
    ("siegel-top-experte-2026.png", "Top Experte 2026"),
]


def awards_row():
    return "\n".join(f"      {img(f, alt, 224, 360)}" for f, alt in AWARDS)


def home():
    companies = []
    for logo, w, h, name, text, url in COMPANIES:
        companies.append(f"""    <article class="company reveal">
      <div class="company-logo">{img(logo, name + ' Logo', w, h)}</div>
      <div class="company-body">
        <h3>{name}</h3>
        <p>{text}</p>
        <a class="link-arrow" href="{url}" rel="noopener" target="_blank">Mehr erfahren</a>
      </div>
    </article>""")
    hansea = f"""    <article class="company company--featured reveal">
      <div class="company-logo">{img('logo-hanseainvest.png', 'Hanseatische Invest eG Logo', 438, 282)}</div>
      <div class="company-body">
        <span class="eyebrow">Beteiligung ab 10.000 €</span>
        <h3>Hanseatische Invest eG</h3>
        <p>Sie möchten nicht nur aktiv in Immobilien investieren, sondern Eigenkapital auch passiv für sich arbeiten lassen?
        Als investierendes Mitglied der Hanseatischen Invest eG beteiligen Sie sich an echten Wohnungsprojekten. Ihr Kapital
        ermöglicht es uns, Immobilienprojekte effizient umzusetzen und Mehrwerte zu schaffen.</p>
        <div class="facts">
          <div>10.000 €<span>je Anteil</span></div>
          <div>7 % p. a.*<span>vorgesehene Verzinsung</span></div>
          <div>je Quartal<span>Auszahlung</span></div>
          <div>12 Monate<span>Mindestlaufzeit</span></div>
        </div>
        <p class="fineprint">* Die Verzinsung ist nicht garantiert. Genossenschaftsanteile sind eine unternehmerische Beteiligung mit Verlustrisiko.</p>
        <a class="link-arrow" href="https://www.hanseainvest.de/" rel="noopener" target="_blank">Zur Hanseatischen Invest eG</a>
      </div>
    </article>"""
    sponsor = f"""    <article class="company company--featured company--photo reveal">
      <div class="company-logo">{img('wirsponserndeinteam.jpg', 'Mannschaftsfotos und Trikots gesponserter Teams', 1000, 707)}</div>
      <div class="company-body">
        <span class="eyebrow">Sponsoring</span>
        <h3>wirsponserndeinteam.de</h3>
        <p>Als Teil der Gerlach Immobilien Gruppe unterstützen wir Teams und Vereine durch gezieltes Sponsoring: Wir bieten unseren
        Schwesterunternehmen attraktive Werbemöglichkeiten und begleiten Sportler auf ihrem Weg zum Erfolg. Von Amateurmannschaften
        bis zum aktuellen Hallenhockey-Weltmeister M35: Wir sind dabei.</p>
        <p>Wir wollen der Gesellschaft etwas zurückgeben und Sportvereine entlasten, damit sie sich auf das Wesentliche konzentrieren
        können: den Sport. Um die Finanzen kümmern wir uns.</p>
        <a class="link-arrow" href="https://wirsponserndeinteam.de/" rel="noopener" target="_blank">Zu wirsponserndeinteam.de</a>
      </div>
    </article>"""
    brands = "\n".join(f"      <div>{img(f, alt, 400, 160)}</div>" for f, alt in BRANDS)
    quotes = "\n".join(f"""    <figure class="quote {cls} reveal" style="margin:0">
      <blockquote>{text}</blockquote>
      <footer><strong>{name}</strong>{where}</footer>
    </figure>""" for cls, text, name, where in QUOTES)

    body = f"""<section class="hero" style="background-image:url('{IMG}hero-hamburg.jpg')">
  <div class="wrap">
    <div class="hero-panel">
      <span class="eyebrow">Gerlach Immobilien Gruppe</span>
      <h1>Wir entwickeln Werte.</h1>
      <p>Erwerb, Sanierung und Entwicklung von Mehrfamilienhäusern in Norddeutschland, mit Tochterunternehmen
      für jeden Schritt vom Ankauf bis zur Kapitalanlage.</p>
      <div class="btn-row">
        <a class="btn btn--gold" href="{{{{BASE}}}}kontakt/">Kontakt aufnehmen</a>
        <a class="link-arrow" href="#unternehmen" style="color:#fff">Unsere Unternehmen</a>
      </div>
    </div>
    <div class="hero-tag"><span class="eyebrow">Standort</span><strong>Hamburg</strong><br>Langenhorner Chaussee 155</div>
  </div>
</section>

<section class="band" aria-label="Unser Vorgehen">
  <div class="wrap">
    <div>
      <h2>Ihr Weg zum nachhaltigen Vermögensaufbau.</h2>
      <p>Individuelle Immobilienlösungen, in vier klaren Schritten.</p>
    </div>
    <ol class="steps">
      <li>Anfrage</li>
      <li>Auswertung</li>
      <li>Optionen</li>
      <li>Umsetzung</li>
    </ol>
  </div>
</section>

<section class="section section--grey">
  <div class="wrap split">
    <div class="reveal">
      <span class="eyebrow">Unsere Geschäftsbereiche</span>
      <h2>Wir haben unsere Geschäftsbereiche in den letzten Jahren strategisch erweitert.</h2>
      <p>Die GIG spezialisiert sich auf den Erwerb und die Entwicklung von Mehrfamilienhäusern in Norddeutschland und
      verfolgt die Vision, sanierungsbedürftige Häuser nachhaltig zu gestalten. Durch unser umfangreiches Netzwerk
      erkennen wir schnell Potenziale und setzen Projekte effizient um, um moderne Wohnträume zu schaffen.</p>
      <p>Mit Beteiligungen und der Einbindung ausgewählter externer Investoren decken wir zusammen mit unseren
      Tochterunternehmen die gesamte Wertschöpfungskette ab, von Bestandsimmobilien bis zu Kapitalanlagen. So tragen
      wir aktiv zur Klimawende bei und erweitern unser Portfolio um nachhaltig gestaltete Objekte.</p>
      <div class="btn-row"><a class="btn btn--navy" href="{{{{BASE}}}}ueber-uns/">Über uns</a><a class="link-arrow" href="{{{{BASE}}}}kontakt/">Kontakt</a></div>
    </div>
    <div class="photo photo--tall reveal">{img('wohnung-schlafzimmer.jpg', 'Sanierte Dachgeschosswohnung mit Schlafzimmer', 1400, 940)}</div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap center">
    <span class="eyebrow">Ausgezeichnet</span>
    <h2 style="margin-bottom:40px">Anerkennung für unsere Arbeit</h2>
    <div class="awards reveal">
{awards_row()}
    </div>
  </div>
</section>

<section class="section section--grey" id="unternehmen">
  <div class="wrap">
    <div class="section-head section-head--row">
      <div>
        <span class="eyebrow">Unternehmensgruppe</span>
        <h2>Unsere Tochterunternehmen</h2>
        <p class="lead" style="margin:0">Unsere Marken decken die ganze Kette ab: vom Ankauf über die Entwicklung bis zur Vermietung und Kapitalanlage.</p>
      </div>
    </div>
    <div class="grid-2">
{hansea}
{chr(10).join(companies)}
{sponsor}
    </div>
    <div style="margin-top:56px">
      <p class="small muted center" style="margin-bottom:16px">Weitere Marken der Gruppe</p>
      <div class="brands">
{brands}
      </div>
    </div>
  </div>
</section>

<section class="section section--cream">
  <div class="wrap center">
    <p class="statement reveal">„Mit Leidenschaft und Nachhaltigkeit verwandeln wir Immobilien in moderne Wohnträume.“</p>
    <p class="small" style="margin-top:20px;color:var(--gold-700);font-weight:600">Unser Anspruch als Gerlach Immobilien Gruppe</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head center">
      <span class="eyebrow">Stimmen unserer Kunden</span>
      <h2>Was unsere Kunden sagen</h2>
    </div>
    <div class="quotes">
{quotes}
    </div>
  </div>
</section>

<section class="section section--grey section--tight">
  <div class="wrap grid-3">
    <div class="photo photo--wide reveal">{img('wohnung-wohnraum.jpg', 'Modernisierter Wohnraum mit Wendeltreppe', 1400, 945)}</div>
    <div class="photo photo--wide reveal">{img('wohnung-essbereich.jpg', 'Heller Essbereich nach der Sanierung', 1400, 933)}</div>
    <div class="photo photo--wide reveal">{img('altbau-hamburg.jpg', 'Altbauten in Hamburg', 500, 340)}</div>
  </div>
</section>

{contact_section("Interesse? Dann nehmen Sie direkt mit uns Kontakt auf.")}"""
    page("", "Gerlach Immobilien Gruppe | Wir entwickeln Werte",
         "Die Gerlach Immobilien Gruppe (GIG) erwirbt, saniert und entwickelt Mehrfamilienhäuser in Norddeutschland. "
         "Mit ihren Tochterunternehmen deckt sie die ganze Wertschöpfungskette ab.", body)


# ------------------------------------------------------------------ Über uns

TEAM = [
    ("team-stephan-gerlach.jpg", "Stephan Gerlach", "CEO"),
    ("team-sophia-dobuch.jpg", "Sophia Dobuch", "COO"),
    ("team-rainer-bartlau.jpg", "Rainer Bartlau", "Chief Rental Officer"),
    ("team-kai-raila.jpg", "Kai Raila", "CCO"),
    ("team-clemens-loescher.jpg", "Clemens Löscher", "CFO"),
    ("team-falk-ostermann.jpg", "Falk Ostermann", "Director Relationship Management"),
]


def ueber_uns():
    team = "\n".join(f"""    <article class="member reveal">
      <div class="member-photo">{img(f, 'Porträt ' + name, 640, 800)}</div>
      <div class="member-body">
        <div><h3>{name}</h3><p>{role}</p></div>
        <a href="{{{{BASE}}}}kontakt/" aria-label="{name} kontaktieren">→</a>
      </div>
    </article>""" for f, name, role in TEAM)
    mosaic = "\n".join(f"      {img(f'sponsoring-{i}.jpg', alt, 700, 700)}" for i, alt in [
        (1, "Gerahmtes Trikot mit GIG-Logo"), (2, "Banner von wirmietendeinhaus.de am Spielfeldrand"),
        (3, "Teamjacke mit Sponsorenlogo"), (4, "Spieler in Teamjacken mit Sponsorenlogo")])
    body = f"""{page_hero("Über uns", "Wir entwickeln Werte.", "Nachhaltige Immobilienentwicklung in Norddeutschland, aus Hamburg.", "hero-ueber-uns.jpg")}

<section class="section">
  <div class="wrap split">
    <div class="reveal">
      <span class="eyebrow">Die GIG</span>
      <h2>Gestalter der Zukunft des Wohnens</h2>
      <p>Die GIG steht für nachhaltige Immobilienentwicklung in Norddeutschland. Unser Ziel: moderne Wohnträume in
      Mehrfamilienhäusern zu schaffen, die sowohl ästhetischen als auch ökologischen Ansprüchen gerecht werden.</p>
      <p>Durch die enge Zusammenarbeit mit Partnern und Tochterunternehmen decken wir die gesamte Wertschöpfungskette
      von der Auswahl bis zur Vermarktung der Immobilien ab. Unser Fokus liegt auf der nachhaltigen Transformation
      sanierungsbedürftiger Häuser, wobei wir stets auf effiziente Umsetzung und den Beitrag zur Klimawende achten.</p>
      <p>Bei GIG verbinden wir Generationen und verbessern die Lebensqualität durch verantwortungsvolles Bauen.</p>
      <div class="btn-row"><a class="btn btn--gold" href="{{{{BASE}}}}kontakt/">Kontakt aufnehmen</a></div>
    </div>
    <div class="photo photo--tall reveal">{img('ueber-uns-buero.jpg', 'Zwei Mitarbeitende der GIG im Büro am Bildschirm', 1000, 1497)}</div>
  </div>
</section>

<section class="section section--grey">
  <div class="wrap">
    <div class="section-head"><span class="eyebrow">Wofür wir stehen</span><h2>Drei Grundsätze</h2></div>
    <div class="grid-3">
      <div class="card reveal"><div class="stat">01</div><h3>Nachhaltig</h3><p>Wir sanieren Bestand statt neu zu bauen und machen sanierungsbedürftige Häuser fit für die Zukunft.</p></div>
      <div class="card reveal"><div class="stat">02</div><h3>Aus einer Hand</h3><p>Ankauf, Entwicklung, Vermietung und Kapitalanlage: Unsere Tochterunternehmen decken die ganze Kette ab.</p></div>
      <div class="card reveal"><div class="stat">03</div><h3>Regional</h3><p>Wir kennen Norddeutschland, erkennen Potenziale schnell und setzen Projekte effizient um.</p></div>
    </div>
  </div>
</section>

<section class="section section--navy on-navy">
  <div class="wrap split">
    <div class="reveal">
      <span class="eyebrow">Sponsoring</span>
      <h2>Mehr als ein Dutzend Sportmannschaften</h2>
      <p>Wir sind stolz darauf, mittlerweile mehr als ein Dutzend Sportmannschaften zu sponsern. Für neue
      Sponsoring-Anfragen bitten wir um eine kurze Bewerbung: Beschreiben Sie, wie beide Seiten von einer Partnerschaft
      profitieren könnten. Wir freuen uns darauf, mehr über Ihre Vision zu erfahren und Synergien zu erkunden.</p>
      <div class="btn-row">
        <a class="btn btn--gold" href="{{{{BASE}}}}kontakt/">Sponsoring anfragen</a>
        <a class="link-arrow" href="https://wirsponserndeinteam.de/" rel="noopener" target="_blank">wirsponserndeinteam.de</a>
      </div>
    </div>
    <div class="mosaic reveal">
{mosaic}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="eyebrow">Unser Team</span>
      <h2>Unsere Führungsspitze auf einen Blick</h2>
      <p class="lead">Passionierte Experten treiben Innovation und Nachhaltigkeit voran.</p>
    </div>
    <div class="team">
{team}
    </div>
  </div>
</section>"""
    page("ueber-uns/", "Über uns | Gerlach Immobilien Gruppe",
         "Die GIG steht für nachhaltige Immobilienentwicklung in Norddeutschland. Lernen Sie unsere Werte, unser "
         "Sponsoring und unsere Führungsspitze kennen.", body)


# ------------------------------------------------------------------ Kontakt

def kontakt():
    body = f"""{page_hero("Kontakt", "Sprechen Sie mit uns.", "Wir freuen uns auf Ihre Anfrage per E-Mail, über das Kontaktformular oder Ihren Anruf.", "hero-kontakt.jpg")}

{contact_section("Ihre Nachricht an die GIG", "Schreiben Sie uns, worum es geht. Wir melden uns schnellstmöglich bei Ihnen.")}

<section class="section section--grey section--tight">
  <div class="wrap grid-2">
    <a class="map-card reveal" href="{MAPS}" rel="noopener" target="_blank" style="background-image:url('{IMG}hero-hamburg.jpg');text-decoration:none">
      <div><span class="eyebrow">Standort</span><h3>Hamburg-Langenhorn</h3><p style="margin:0">{ADDRESS}</p><p class="link-arrow" style="color:#fff;margin-top:12px">Route planen</p></div>
    </a>
    <div class="card reveal" style="display:flex;flex-direction:column;justify-content:center">
      <span class="eyebrow">Weitere Wege</span>
      <h3>Für Bewerbungen, Presse und Sponsoring</h3>
      <ul class="arrow-list">
        <li><a href="{{{{BASE}}}}karriere/">Karriere und offene Stellen</a></li>
        <li><a href="{{{{BASE}}}}oeffentlichkeitsarbeit/">Presse und Öffentlichkeitsarbeit</a></li>
        <li><a href="https://wirsponserndeinteam.de/" rel="noopener" target="_blank">Sponsoring-Anfragen</a></li>
        <li><a href="https://www.hanseainvest.de/" rel="noopener" target="_blank">Mitgliedschaft in der Hanseatischen Invest eG</a></li>
      </ul>
    </div>
  </div>
</section>"""
    page("kontakt/", "Kontakt | Gerlach Immobilien Gruppe",
         f"Kontakt zur Gerlach Immobilien Gruppe: {PHONE}, {EMAIL}, {ADDRESS}.", body)


# ------------------------------------------------------------------ Öffentlichkeitsarbeit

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


def oeffentlichkeitsarbeit():
    key, source, url, title, teaser = PRESS[0]
    featured = f"""<a class="press-featured reveal" href="{url}" rel="noopener" target="_blank">
      <div class="press-thumb">{img('presse-' + key + '.jpg', '', 640, 420, lazy=False)}</div>
      <div class="press-body">
        <span class="press-source">Neu · {source}</span>
        <h3>{title}</h3>
        <p>{teaser}</p>
        <span class="link-arrow">Artikel lesen</span>
      </div>
    </a>"""
    items = "\n".join(f"""      <a class="press-item reveal" href="{url}" rel="noopener" target="_blank">
        <div class="press-thumb">{img('presse-' + key + '.jpg', '', 640, 420)}</div>
        <div class="press-body">
          <span class="press-source">{source}</span>
          <h3>{title}</h3>{f'{chr(10)}          <p>{teaser}</p>' if teaser else ''}
          <span class="link-arrow">Artikel lesen</span>
        </div>
      </a>""" for key, source, url, title, teaser in PRESS[1:])
    body = f"""{page_hero("Öffentlichkeitsarbeit", "Die GIG in den Medien", "Interviews, Fachbeiträge und Pressemitteilungen rund um Stephan Gerlach und die Gerlach Immobilien Gruppe.", "hero-presse.jpg")}

<section class="section section--grey">
  <div class="wrap">
    {featured}
    <div class="press">
{items}
    </div>
  </div>
</section>

<section class="section section--tight">
  <div class="wrap center">
    <span class="eyebrow">Auszeichnungen</span>
    <h2 style="margin-bottom:40px">Ausgezeichnet vom ERFOLG Magazin</h2>
    <div class="awards reveal">
{awards_row()}
    </div>
  </div>
</section>

<section class="section section--navy on-navy section--tight">
  <div class="wrap split">
    <div>
      <span class="eyebrow">Presseanfragen</span>
      <h2>Interview oder Fachbeitrag gewünscht?</h2>
      <p>Stephan Gerlach spricht über nachhaltige Immobilienentwicklung, Sanierung und Kapitalanlage. Schreiben Sie uns.</p>
    </div>
    <div class="btn-row" style="justify-content:flex-end">
      <a class="btn btn--gold" href="mailto:{EMAIL}?subject=Presseanfrage">Presseanfrage senden</a>
      <a class="link-arrow" href="{{{{BASE}}}}kontakt/">Kontakt</a>
    </div>
  </div>
</section>"""
    page("oeffentlichkeitsarbeit/", "Öffentlichkeitsarbeit | Gerlach Immobilien Gruppe",
         "Presseartikel, Interviews und Auszeichnungen der Gerlach Immobilien Gruppe und von Stephan Gerlach.", body)


# ------------------------------------------------------------------ Karriere

def karriere():
    body = f"""{page_hero("Karriere", "Dein Einstieg in eine Branche voller Chancen.", "Karriere bei der Gerlach Immobilien GmbH.", "wohnung-wohnraum.jpg")}

<section class="section">
  <div class="wrap split">
    <div class="reveal">
      <span class="eyebrow">Du suchst mehr als nur einen Job?</span>
      <h2>Gestalten, Verantwortung übernehmen, Teil des Teams werden.</h2>
      <p>Du willst gestalten, Verantwortung übernehmen und Teil eines dynamischen Teams werden, das Immobilien liebt
      und lebt? Dann bist du bei der Gerlach Immobilien GmbH genau richtig. Wir stehen für Wachstum, Qualität und
      Leidenschaft und suchen Menschen, die genauso ticken wie wir.</p>
      <p>Ganz gleich, ob du erste Erfahrungen mitbringst oder Profi bist: Bei uns bekommst du die Chance, dich fachlich
      und persönlich weiterzuentwickeln.</p>
      <div class="btn-row">
        <a class="btn btn--gold" href="{JOBS}" rel="noopener" target="_blank">Offene Stellen ansehen</a>
        <a class="link-arrow" href="{JOBS_INITIATIV}" rel="noopener" target="_blank">Initiativ bewerben</a>
      </div>
    </div>
    <div class="photo photo--tall reveal">{img('karriere-team.jpg', 'Drei Kolleginnen und Kollegen der GIG am Schreibtisch', 1000, 1333)}</div>
  </div>
</section>

<section class="section section--grey">
  <div class="wrap">
    <div class="section-head">
      <span class="eyebrow">Wen wir suchen</span>
      <h2>Wir wachsen weiter.</h2>
      <p class="lead">Wir suchen motivierte Persönlichkeiten in unterschiedlichen Bereichen.</p>
    </div>
    <div class="job-roles">
      <div class="job-role reveal"><h3>Immobilienexperten &amp; Kapitalberater</h3><p>Beratung, Vertrieb und Begleitung unserer Kunden und Anleger.</p></div>
      <div class="job-role reveal"><h3>Einkäufer, Finanzierungsberater &amp; Setter/Closer</h3><p>Ankauf, Finanzierung und Abschluss: vom ersten Gespräch bis zur Unterschrift.</p></div>
      <div class="job-role reveal"><h3>Hausmeister, Handwerker &amp; technische Allrounder</h3><p>Sanierung und Betreuung unserer Häuser in Norddeutschland.</p></div>
    </div>
    <div class="grid-3" style="margin-top:56px">
      <div class="value"><h3>Wachstum</h3><p>Eine Unternehmensgruppe mit vielen Marken, in der du Neues aufbauen kannst.</p></div>
      <div class="value"><h3>Qualität</h3><p>Wir modernisieren Häuser nachhaltig und stehen für das, was wir bauen.</p></div>
      <div class="value"><h3>Leidenschaft</h3><p>Ein Team, das Immobilien liebt und lebt, mit kurzen Wegen in Hamburg.</p></div>
    </div>
  </div>
</section>

<section class="section section--navy on-navy">
  <div class="wrap split">
    <div>
      <span class="eyebrow">Bewerbung</span>
      <h2>Bereit für den nächsten Schritt?</h2>
      <p>Bewirb dich auf eine ausgeschriebene Stelle oder schick uns deine Initiativbewerbung. Wir freuen uns auf dich.</p>
    </div>
    <div class="card" style="color:var(--navy-text)">
      <ul class="arrow-list" style="margin:0">
        <li><a href="{JOBS}" rel="noopener" target="_blank">Ausgeschriebene Stellen</a></li>
        <li><a href="{JOBS_INITIATIV}" rel="noopener" target="_blank">Initiativbewerbung</a></li>
        <li><a href="mailto:{EMAIL}?subject=Frage%20zur%20Bewerbung">Fragen zur Bewerbung: {EMAIL}</a></li>
      </ul>
    </div>
  </div>
</section>"""
    page("karriere/", "Karriere | Gerlach Immobilien Gruppe",
         "Karriere bei der Gerlach Immobilien GmbH: offene Stellen und Initiativbewerbung für Immobilienexperten, "
         "Berater, Einkäufer und Handwerker.", body)


if __name__ == "__main__":
    home()
    ueber_uns()
    kontakt()
    oeffentlichkeitsarbeit()
    karriere()
