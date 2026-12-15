<?php
/**
 * Front page: replica of immoaffiliate.de (Stand 15.12.2026).
 * Styles in assets/site.css, scripts in assets/site.js (both enqueued in
 * functions.php), images in assets/img/.
 */
defined( 'ABSPATH' ) || exit;
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Immo Affiliate Network – Dein Netzwerk. Neue Geschäftsmöglichkeiten.</title>
<meta name="description" content="Immobilieninvestments empfehlen, Geschäftskontakte verbinden, zusätzliche Umsätze generieren. Jetzt kostenfrei als Business-Partner im Immo Affiliate Network registrieren.">
<link rel="icon" type="image/svg+xml" href="<?php echo esc_url( ia_asset( 'img/favicon.svg' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo esc_url( ia_asset( 'img/apple-touch-icon.png' ) ); ?>">
<meta name="theme-color" content="#0d1a33">
<link rel="canonical" href="https://immoaffiliate.de/">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:url" content="https://immoaffiliate.de/">
<meta property="og:title" content="Immo Affiliate Network – Dein Netzwerk. Neue Geschäftsmöglichkeiten.">
<meta property="og:description" content="Immobilieninvestments empfehlen, Geschäftskontakte verbinden, zusätzliche Umsätze generieren. Jetzt kostenfrei als Business-Partner registrieren.">
<meta property="og:image" content="https://immoaffiliate.de/images/hero-netzwerk.jpg">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="#top" aria-label="Immo Affiliate Network – zur Startseite"><img src="<?php echo esc_url( ia_asset( 'img/logo.svg' ) ); ?>" alt="Immo Affiliate Network"></a>
    <nav aria-label="Hauptnavigation">
      <ul class="nav">
        <li><a href="#ablauf">Ablauf</a></li>
        <li><a href="#produkte">Produkte</a></li>
        <li><a href="#portal">Partnerportal</a></li>
        <li><a href="#kontakt">Kontakt</a></li>
      </ul>
    </nav>
    <a class="btn btn-gold js-register" href="#kontakt">Jetzt starten</a>
  </div>
</header>

<main id="top">

  <!-- 1 · HERO (neu) -->
  <section class="hero">
    <div class="wrap">
      <div>
        <span class="eyebrow boxed">Empfehlen &amp; Verdienen</span>
        <h1>Dein Netzwerk.<br><em>Neue Geschäftsmöglichkeiten.</em></h1>
        <p class="lead">Immobilieninvestments empfehlen. Geschäftskontakte verbinden. Zusätzliche Umsätze generieren.</p>
        <p>Du bist Unternehmer, selbstständig oder gewerblich tätig und verfügst über ein gutes Netzwerk?</p>
        <p>Dann eröffne Dir mit dem <strong>Immo Affiliate Network</strong> einen zusätzlichen Geschäftszweig – ohne eigene Immobilien, ohne Produktentwicklung und ohne eigenen Vertriebsapparat.</p>
        <p class="gold-line">Ob Du selbst Kontakte zu potenziellen Immobilieninvestoren hast oder mit anderen gut vernetzten Profis zusammenarbeitest: Bei uns kannst Du beide Möglichkeiten miteinander verbinden.</p>
        <a class="btn btn-gold js-register" href="#kontakt">Jetzt kostenfrei als Business-Partner registrieren</a>
      </div>
      <div class="hero-img"><img src="<?php echo esc_url( ia_asset( 'img/hero-netzwerk.jpg' ) ); ?>" alt="Zwei Geschäftsleute im Gespräch vor modernen Wohngebäuden"></div>
    </div>
  </section>

  <!-- 2 · ZWEI WEGE (ersetzt „Über 4 Affiliate-Ebenen") -->
  <section class="ways" aria-labelledby="ways-title">
    <div class="grid">
      <div class="text">
        <h2 id="ways-title">Zwei Wege. Ein Netzwerk. Neue Umsatzchancen.</h2>

        <div class="way">
          <span class="num" aria-hidden="true">1</span>
          <h3>Direkt empfehlen – mit Deinen eigenen Kontakten</h3>
          <p>Du kennst Unternehmer, Kapitalanleger oder Menschen, die sich für Immobilieninvestments interessieren?</p>
          <p>Stelle den Kontakt zu uns her. Unsere Spezialisten übernehmen die Beratung und weitere Betreuung.</p>
        </div>

        <div class="way">
          <span class="num" aria-hidden="true">2</span>
          <h3>Netzwerk aufbauen – gemeinsam Geschäftsmöglichkeiten erschließen</h3>
          <p>Du kennst nicht jeden Investor persönlich. Aber vielleicht kennst Du die Menschen, die regelmäßig mit Investoren sprechen.</p>
          <p>Immobilienmakler, Versicherungsmakler, Finanzierungsberater, Unternehmer oder andere gewerblich tätige Profis.</p>
          <p class="strong">Verbinde diese Geschäftspartner mit dem Immo Affiliate Network.</p>
          <p>Registrieren sich Deine Kontakte als Affiliatepartner und entstehen aus ihren eigenen Empfehlungen erfolgreiche Abschlüsse, kannst Du zusätzlich einen umsatzabhängigen Netzwerkbonus erhalten.</p>
          <p>So entsteht aus einzelnen Geschäftskontakten ein wachsendes Empfehlungsnetzwerk.</p>
        </div>

        <div class="advantage">
          <strong>Dein Vorteil:</strong> Du musst nicht jeden potenziellen Kunden selbst kennen. Entscheidend sind auch die Verbindungen, die Du bereits aufgebaut hast.
        </div>

        <div class="actions">
          <a class="btn btn-gold js-register" href="#kontakt">Jetzt Business-Partner werden</a>
          <a class="btn btn-ghost" href="#ablauf">Wie es funktioniert →</a>
        </div>
      </div>
      <div class="img"><img src="<?php echo esc_url( ia_asset( 'img/handschlag.jpg' ) ); ?>" alt="Geschäftspartner beim Handschlag am Besprechungstisch"></div>
    </div>
  </section>

  <!-- 3 · ABLAUF (neu: 5 Schritte) -->
  <section class="process" id="ablauf" aria-labelledby="process-title">
    <div class="wrap center head">
      <span class="eyebrow">Der Ablauf</span>
      <h2 id="process-title">So einfach <em>funktioniert es</em></h2>
    </div>
    <ol class="steps" style="list-style:none">
      <li class="step">
        <div class="n">01</div>
        <div class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M19 8v6M16 11h6"/></svg></div>
        <h3>Kostenfrei registrieren</h3>
        <p>Registriere Dich mit Deinem Unternehmen als Affiliate-Partner und erhalte Zugang zum Partnerportal.</p>
      </li>
      <li class="step">
        <div class="n">02</div>
        <div class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></div>
        <h3>Geschäftsmöglichkeiten entdecken</h3>
        <p>Informiere Dich über aktuelle Immobilieninvestments, Produkte, Webinare und Empfehlungsmöglichkeiten.</p>
      </li>
      <li class="step">
        <div class="n">03</div>
        <div class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg></div>
        <h3>Direkt empfehlen oder Netzwerkpartner einladen</h3>
        <p>Übermittle qualifizierte Interessenten oder lade andere gewerbliche Profis in Dein Empfehlungsnetzwerk ein.</p>
      </li>
      <li class="step">
        <div class="n">04</div>
        <div class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/></svg></div>
        <h3>Empfehlungen nachverfolgen</h3>
        <p>Behalte den Bearbeitungsstand Deiner Empfehlungen und die daraus entstehenden Geschäftsmöglichkeiten im Blick.</p>
      </li>
      <li class="step">
        <div class="n">05</div>
        <div class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h5"/></svg></div>
        <h3>Erfolgreiche Abschlüsse abrechnen</h3>
        <p>Sobald die vertraglichen Voraussetzungen erfüllt und die Vergütungen freigegeben sind, kannst Du Deine entsprechenden Leistungen abrechnen.</p>
      </li>
    </ol>
  </section>

  <!-- 6 · PRODUKTE (nur noch Wohnungsgenossenschaft) -->
  <section class="section products center" id="produkte" aria-labelledby="products-title">
    <div class="wrap">
      <h2 id="products-title">Beispiel einer unserer Empfehlungsmöglichkeiten</h2>
      <div class="cards single">
        <article class="pcard">
          <div class="top">
            <div><small>Hanseatische Wohnungsgenossenschaft eG</small><h3>Immobilien als Kapitalanlage</h3></div>
            <div class="brand"><img src="<?php echo esc_url( ia_asset( 'img/logo-hanseatische-wohnungsgenossenschaft.png' ) ); ?>" alt="Hanseatische Wohnungsgenossenschaft"></div>
          </div>
          <div class="body">
            <h4>Eigentum aufbauen. Wenig Aufwand.</h4>
            <ul>
              <li>10 Jahre Mietausfallgarantie im Rundum-Service</li>
              <li>Nur wenige Stunden Aufwand für den Investor</li>
              <li>1 % Preisvorteil auf Wohnungskäufe für empfohlene Kontakte</li>
              <li>Für Investoren mit guter Bonität für Finanzierung</li>
              <li>Langfristiger Vermögensaufbau durch Sachwerte</li>
            </ul>
            <a class="link" href="https://www.diefamiliengenossenschaft.de" target="_blank" rel="noopener">www.diefamiliengenossenschaft.de →</a>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- 4 · PARTNERPORTAL (neu) -->
  <section class="section portal" id="portal" aria-labelledby="portal-title">
    <div class="wrap">
      <h2 id="portal-title">Alles an einem Ort – Dein persönliches Partnerportal</h2>
      <p class="intro">Als registrierter Partner erhältst Du Zugang zu Deinem persönlichen Immo Affiliate Portal. <strong>Hier findest Du:</strong></p>
      <div class="features">
        <div class="feature"><h3>Aktuelle Immobilienangebote</h3><p>Neue Investmentmöglichkeiten und Informationen</p></div>
        <div class="feature"><h3>Track Record</h3><p>Bereits abgeschlossene Immobilienprojekte</p></div>
        <div class="feature"><h3>Empfehlungen</h3><p>Direkte Weiterleitung von Interessenten über digitale Formulare</p></div>
        <div class="feature"><h3>Netzwerkpartner</h3><p>Neue Business-Partner einladen und Dein Netzwerk verwalten</p></div>
        <div class="feature"><h3>Empfehlungsübersicht</h3><p>Bearbeitungsstatus und erfolgreiche Abschlüsse nachvollziehen</p></div>
        <div class="feature"><h3>Vergütungsübersicht</h3><p>Deine abrechnungsfähigen Empfehlungen und Netzwerkboni</p></div>
        <div class="feature"><h3>Webinare &amp; Termine</h3><p>Produktinformationen, Schulungen und Veranstaltungen</p></div>
        <div class="feature"><h3>Marketingmaterial</h3><p>Booklets und Informationen zur professionellen Weitergabe</p></div>
      </div>
    </div>
  </section>

  <!-- 5 · FÜR WEN (neu) -->
  <section class="section audience" aria-labelledby="audience-title">
    <div class="wrap grid">
      <div>
        <h2 id="audience-title">Für wen ist das Immo Affiliate Network interessant?</h2>
        <p class="intro">Für Gewerbetreibende und Unternehmer, die bestehende Geschäftsbeziehungen sinnvoll erweitern möchten.</p>
      </div>
      <div>
        <p class="label">Besonders interessant für:</p>
        <ul class="who">
          <li>Immobilienmakler und Immobilienunternehmen</li>
          <li>Versicherungs- und Finanzierungsmakler</li>
          <li>Finanzdienstleister und Vermögensberater</li>
          <li>Unternehmensberater und Business Consultants</li>
          <li>Unternehmer mit einem starken B2B-Netzwerk</li>
          <li>Professionelle Networker mit eigenem Gewerbe</li>
        </ul>
      </div>
    </div>
    <div class="wrap">
      <p class="note">Du benötigst keinen eigenen Immobilienbestand. Entscheidend sind Deine Geschäftskontakte und die Fähigkeit, passende Menschen miteinander zu verbinden.</p>
    </div>
  </section>

  <!-- 5b · WARUM PERSÖNLICHE EMPFEHLUNGEN (neu) -->
  <section class="section why" aria-labelledby="why-title">
    <div class="wrap grid">
      <h2 id="why-title">Warum wir auf persönliche Empfehlungen setzen</h2>
      <div class="body">
        <p>Marketing und Vertrieb sind fester Bestandteil jeder unternehmerischen Kalkulation – ob Online-Werbung, kostenpflichtige Business-Netzwerke oder externe Vertriebspartner. Wir setzen ganz bewusst auf die Zusammenarbeit mit professionellen Netzwerkpartnern, denn erfolgreiche Geschäftsbeziehungen entstehen vor allem durch Vertrauen und persönliche Empfehlungen. Statt unser Marketingbudget ausschließlich in klassische Werbung zu investieren, honorieren wir erfolgreiche Empfehlungen aus unserem Netzwerk.</p>
        <p class="highlight">Für unsere Käufer und Investoren entstehen dadurch keine zusätzlichen Kosten. So schaffen wir einen Mehrwert für alle Beteiligten.</p>
      </div>
    </div>
  </section>

  <!-- 10 · ABSCHLUSS-CTA (neu, ersetzt „Starte heute.") -->
  <section class="final" aria-labelledby="final-title">
    <div class="wrap">
      <span class="eyebrow">Jetzt beginnen</span>
      <h2 id="final-title">Dein Netzwerk kann mehr als <em>Kontakte vermitteln.</em></h2>
      <p>Es kann neue Geschäftsbeziehungen schaffen, Investmentmöglichkeiten erschließen und zusätzliche Umsätze für Dein Unternehmen ermöglichen.</p>
      <p class="strong">Mach aus Deinem bestehenden Netzwerk einen systematischen Geschäftskanal.</p>
      <a class="btn btn-gold js-register" href="#kontakt">Jetzt kostenfrei registrieren und Business-Partner werden</a>
      <p class="fine">Die Teilnahme richtet sich an gewerblich tätige Partner. Vergütungen und Voraussetzungen ergeben sich aus den AGBs.</p>
    </div>
  </section>

  <!-- 7 · REFERENZOBJEKTE -->
  <section class="section invest" aria-labelledby="invest-title">
    <div class="wrap">
      <h2 id="invest-title" class="center">Referenzobjekte</h2>
      <div class="projects">
        <article class="project">
          <div class="ph"><img src="<?php echo esc_url( ia_asset( 'img/projekt-eilbek.jpg' ) ); ?>" alt="Küche einer Altbauwohnung in Hamburg Eilbek vor der Sanierung" loading="lazy"></div>
          <h3>Hamburg Eilbek</h3>
          <p>Wir haben einen Altbau aus dem Jahr 1892 mit sechs Wohneinheiten und einer Gewerbeeinheit erworben und umfassend optimiert. Dazu gehörten die Sanierung und<span class="dots"> …</span><span class="more-text" hidden> Modernisierung der Fassade sowie der Umbau der ehemaligen Gastronomiefläche in hochwertige Ferienwohnungen. Bauzeit: rund 20 Monate.</span></p>
          <button class="more-btn" type="button" aria-expanded="false">Mehr anzeigen</button>
        </article>
        <article class="project">
          <div class="ph"><img src="<?php echo esc_url( ia_asset( 'img/projekt-oldenburg.jpg' ) ); ?>" alt="Modern eingerichtetes Wohnzimmer einer Maisonette-Wohnung in Oldenburg" loading="lazy"></div>
          <h3>Oldenburg</h3>
          <p>Wir haben zwei Vierparteienhäuser mit großzügigen Maisonette-Wohnungen erworben, die sich ideal für Studenten-WGs eignen. Die Gemeinschaftsflächen und der Außenbereich<span class="dots"> …</span><span class="more-text" hidden> wurden vollständig neugestaltet; zwei Einheiten konnten inklusive Mietgarantie mit über 30 % Mietsteigerung veräußert werden.</span></p>
          <button class="more-btn" type="button" aria-expanded="false">Mehr anzeigen</button>
        </article>
      </div>
    </div>
  </section>

  <!-- 8 · INFOGESPRÄCH / WEBINAR (Qualifikations-Block entfernt) -->
  <section class="info" aria-label="Infogespräch und Info-Webinar">
    <div class="wrap cards">
      <div class="icard">
        <h3>Infogespräch</h3>
        <p class="sub">Informiere Dich über die Regeln.</p>
        <p>Falls Dir kein anderer Affiliate Partner berichten kann, reserviere Dir hier Dein kostenfreies Infogespräch. Wir klären alles zusammen ab, ob und wie unser Affiliate Network für Dich funktioniert.</p>
        <a class="tlink" href="https://calendly.com/immoaffiliate/30min" target="_blank" rel="noopener">Termin reservieren →</a>
      </div>
      <div class="icard">
        <h3>Info-Webinar</h3>
        <p class="sub">Du hast lieber eine Präsentation mit mehreren Teilnehmern?</p>
        <p>Melde Dich hier zu unserer kostenfreien online Vorstellung an.</p>
        <a class="btn btn-gold" href="https://calendly.com/immoaffiliate/30min" target="_blank" rel="noopener">Webinaranmeldung</a>
      </div>
    </div>
  </section>

  <!-- 9 · REFERENZOBJEKT (Hamburg-Borgfelde) -->
  <section class="ref" aria-labelledby="ref-title">
    <div class="main"><img src="<?php echo esc_url( ia_asset( 'img/borgfelde.jpg' ) ); ?>" alt="Mehrfamilienhaus in Hamburg-Borgfelde mit gläsernem Aufzugsturm" loading="lazy"></div>
    <div class="side">
      <h2 id="ref-title">Referenzobjekt</h2>
      <p class="loc">Objekt: Borgfelde, Hamburg</p>
      <div class="thumbs">
        <img src="<?php echo esc_url( ia_asset( 'img/borgfelde-balkon.jpg' ) ); ?>" alt="Balkon" loading="lazy">
        <img src="<?php echo esc_url( ia_asset( 'img/borgfelde-kueche.jpg' ) ); ?>" alt="Küche" loading="lazy">
        <img src="<?php echo esc_url( ia_asset( 'img/borgfelde-zimmer.jpg' ) ); ?>" alt="Zimmer" loading="lazy">
      </div>
    </div>
  </section>

  <!-- 11 · KONTAKT -->
  <section class="section contact" id="kontakt" aria-labelledby="contact-title">
    <div class="wrap box">
      <h2 id="contact-title">Fragen?</h2>
      <h3>Lass uns telefonieren.</h3>
      <div class="form-card">
        <!-- HubSpot-Formular (Portal 19607021, Formular 830b7d2b-…) -->
        <div class="hs-form-frame" data-region="na1" data-form-id="830b7d2b-7e7f-4f77-b57f-3782173eb79d" data-portal-id="19607021" hidden></div>
        <div class="consent-gate" id="formGate">
          <p><strong>Kontaktformular laden</strong></p>
          <p>Zum Schutz Deiner Daten wird das Formular unseres Dienstleisters HubSpot (inkl. Google reCAPTCHA) erst nach Deiner Zustimmung geladen. Dabei werden Daten an diese Anbieter übertragen.</p>
          <button type="button" class="btn btn-gold" data-consent-load>Formular laden</button>
          <p class="small">Alternativ erreichst Du uns per E-Mail: <a href="mailto:support@immoaffiliate.de">support@immoaffiliate.de</a></p>
        </div>
      </div>
    </div>
  </section>

  <!-- 12 · FAQ (unverändert) -->
  <section class="section faq" aria-labelledby="faq-title">
    <div class="wrap">
      <div class="center"><span class="eyebrow">FAQ</span><h2 id="faq-title">Häufige Fragen</h2></div>
      <div class="list">
        <details open><summary>Ist das nicht wieder so ein Strukturvertrieb?</summary><p>Nein. Im Mittelpunkt steht die Empfehlung konkreter Immobilien- und Investmentmöglichkeiten. Vergütet wird, wenn daraus tatsächlich ein Geschäft entsteht. Wir belohnen Menschen, die gerne netzwerken.</p></details>
        <details><summary>Bereichere ich mich hier an meinen Freunden und Kontakten?</summary><p>Nein — du empfiehlst ein geprüftes Investment, von dem dein Kontakt real profitiert, inklusive Preisvorteil. Deine Vergütung entsteht durch echten Mehrwert für beide Seiten, nicht auf Kosten des Empfohlenen.</p></details>
        <details><summary>Die Immobilien sind doch viel zu teuer.</summary><p>Über die Genossenschaftsanteile der Hanseatischen Invest eG ist der Einstieg bereits ab 10.000 € möglich. Die klassische Kapitalanlage richtet sich an Interessenten mit entsprechender Finanzierungsbasis.</p></details>
        <details><summary>Warum sollte ich meine guten Kontakte aus der Hand geben?</summary><p>Du gibst nichts aus der Hand — du stellst lediglich den Kontakt her. Beratung, Betreuung und Abschluss übernehmen wir vollständig, transparent nachvollziehbar über deine PIN.</p></details>
        <details><summary>Was ist, wenn die Immobilie oder das Investment am Ende nicht funktioniert – fällt das auf mich zurück?</summary><p>Nein. Als Affiliate vermittelst du lediglich den Kontakt und haftest nicht für das Investment selbst. Chancen und Risiken werden im persönlichen Beratungsgespräch offen kommuniziert.</p></details>
        <details><summary>Ich bin doch gar kein Immobilien- oder Finanzexperte.</summary><p>Das musst du auch nicht sein. Deine Aufgabe ist die Empfehlung als Tippgeber — die fachliche Beratung und den Abschluss übernehmen unsere geschulten Ansprechpartner vollständig.</p></details>
        <details><summary>Muss ich jetzt anfangen, meinen Freunden und Kontakten etwas zu verkaufen?</summary><p>Nein. Es geht ums Empfehlen, nicht ums Verkaufen. Ein Hinweis oder eine Einladung zum Info-Webinar genügt — den Rest übernehmen wir.</p></details>
        <details><summary>Warum braucht ihr überhaupt Affiliate Partner, wenn eure Produkte so gut sind?</summary><p>Weil persönliche Empfehlungen aus vertrauensvollen Netzwerken die glaubwürdigste und effizienteste Form der Neukundengewinnung sind — davon profitieren beide Seiten.</p></details>
      </div>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="wrap">
    <a class="logo" href="#top"><img src="<?php echo esc_url( ia_asset( 'img/logo.svg' ) ); ?>" alt="Immo Affiliate Network"></a>
    <div class="cols">
      <div class="left">
        <p>E-Mail: <a href="mailto:support@immoaffiliate.de">support@immoaffiliate.de</a></p>
        <p>Eine Marke der Gerlach Verwaltungs- und Beteiligungsgesellschaft mbH</p>
      </div>
      <address>
        Langenhorner Chaussee 155 · 22415 Hamburg<br>
        HRB 153780 · Amtsgericht Hamburg<br>
        Geschäftsführer: Stephan Hilmar Gerlach
      </address>
    </div>
    <div class="bottom">
      <span class="legal"><a href="https://gerlachgroup.de/impressum/" target="_blank" rel="noopener">Impressum</a><a href="https://gerlachgroup.de/datenschutzerklarung/" target="_blank" rel="noopener">Datenschutz</a><button type="button" class="linklike" data-consent-open>Cookie-Einstellungen</button></span>
    </div>
  </div>
</footer>
<!-- ===== Cookie-/Einwilligungs-Banner ===== -->
<div class="cc" id="cc" role="dialog" aria-modal="false" aria-labelledby="cc-title" hidden>
  <div class="cc-box">
    <p class="cc-title" id="cc-title">Datenschutz-Einstellungen</p>
    <p>Wir verwenden nur technisch notwendige Speicherungen. Externe Dienste – das Kontaktformular von HubSpot inkl. Google reCAPTCHA<span data-stats-only> sowie Google Analytics zur Reichweitenmessung</span> – laden wir nur mit Deiner Einwilligung. Dabei können Daten in die USA übertragen werden. Deine Auswahl kannst Du jederzeit unten auf der Seite unter „Cookie-Einstellungen“ ändern. Mehr dazu in der <a href="https://gerlachgroup.de/datenschutzerklarung/" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>
    <div class="cc-options" id="cc-options" hidden>
      <label><input type="checkbox" checked disabled> <span><strong>Notwendig</strong> – speichert Deine Auswahl. Immer aktiv.</span></label>
      <label><input type="checkbox" id="cc-external"> <span><strong>Externe Inhalte</strong> – Kontaktformular (HubSpot) inkl. Google reCAPTCHA.</span></label>
      <label data-stats-only><input type="checkbox" id="cc-stats"> <span><strong>Statistik</strong> – Google Analytics zur anonymen Reichweitenmessung.</span></label>
    </div>
    <div class="cc-actions">
      <button type="button" class="btn cc-btn" data-cc="all">Alle akzeptieren</button>
      <button type="button" class="btn cc-btn" data-cc="none">Nur notwendige</button>
      <button type="button" class="linklike" data-cc="settings">Einstellungen</button>
      <button type="button" class="btn cc-btn" data-cc="save" hidden>Auswahl speichern</button>
    </div>
  </div>
</div>

<?php wp_footer(); ?>
</body>
</html>
