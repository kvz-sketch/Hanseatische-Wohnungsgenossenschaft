import os,sys
out=sys.argv[1]
DRAFT='--draft' in sys.argv

# Anbieter: Hanseatische Wohnungsgenossenschaft eG. Fehlende Angaben (None) brechen den Build ab,
# damit kein unvollständiges Impressum online geht; mit --draft erscheinen sie als gelbe Hinweise.
EG={
  'register': 'Amtsgericht Hamburg',  # TODO: GnR-Nummer ergänzen, z. B. 'Amtsgericht Hamburg, GnR 1234'
  'vorstand': ['Stephan Hilmar Gerlach'],        # Liste der vertretungsberechtigten Vorstandsmitglieder, z. B. ['Vorname Name', 'Vorname Name']
  'verantwortlich': 'Stephan Hilmar Gerlach',  # verantwortlich nach § 18 Abs. 2 MStV (eine Person, meist aus dem Vorstand)
  'ustid': '',             # USt-IdNr. der eG; '' = keine eigene, Zeile entfällt
  'aufsichtsrat': '',      # optional: Vorsitz des Aufsichtsrats
  'pruefungsverband': '',  # optional: Prüfungsverband der eG
}
missing=[k for k in ('register','vorstand','verantwortlich') if not EG[k]]
if missing and not DRAFT:
    sys.exit('Impressum unvollständig, fehlt: '+', '.join(missing)+' (oben in EG eintragen, oder --draft für eine Vorschau)')
def eg(k): return EG[k] if EG[k] else '<span class="todo">noch einzutragen</span>'
VORSTAND=', '.join(EG['vorstand']) if EG['vorstand'] else eg('vorstand')
NAV=[('impressum.html','Impressum'),('datenschutz.html','Datenschutz'),('cookie-richtlinie.html','Cookie-Richtlinie')]
def page(fn,title,kicker,body,stand=''):
    nav=''.join(f'<a href="{h}"{" aria-current=\"page\"" if h==fn else ""}>{t}</a>' for h,t in NAV)
    st=f'<p class="stand">{stand}</p>' if stand else ''
    html=f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title} · Hanseatische Wohnungsgenossenschaft eG</title>
<link rel="stylesheet" href="assets/legal.css">
<script src="assets/consent.js" defer></script>
</head>
<body>
<header class="site-header">
  <div class="wrap">
    <a href="index.html"><img src="assets/img/08d20b58.png" alt="Hanseatische Wohnungsgenossenschaft eG"></a>
    <nav aria-label="Hauptnavigation"><a href="index.html">Startseite</a><a href="index.html#faq">FAQs</a><a href="index.html#kontakt">Kontakt</a></nav>
  </div>
</header>
<main class="legal">
  <div class="wrap">
<span class="kicker">{kicker}</span>
<h1>{title}</h1>
{st}
{body.strip()}
  </div>
</main>
<footer class="site-footer">
  <div class="wrap">
    <img src="assets/img/ad1daa06.png" alt="Hanseatische Wohnungsgenossenschaft eG">
    <div class="addr">Langenhorner Chaussee 155 · 22415 Hamburg<br>+49 40 22862372-0</div>
    <nav aria-label="Rechtliches">{nav}<a href="#cookie-einstellungen">Cookie-Einstellungen</a></nav>
    <div class="copy">© 2026 Hanseatische Wohnungsgenossenschaft eG</div>
  </div>
</footer>
</body>
</html>
'''
    open(os.path.join(out,fn),'w',encoding='utf-8').write(html)

ADDR='Hanseatische Wohnungsgenossenschaft eG<br>Langenhorner Chaussee 155<br>22415 Hamburg'
CONTACT='Telefon: <a href="tel:+4940228623720">+49 40 22862372-0</a><br>E-Mail: <a href="mailto:info@gerlachgroup.de">info@gerlachgroup.de</a>'

page('impressum.html','Impressum','Rechtliches',f'''
<h2>Angaben gemäß § 5 DDG</h2>
<p>{ADDR}</p>
<p>Eingetragen im Genossenschaftsregister: {eg('register')}{('<br>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: '+EG['ustid']) if EG['ustid'] else ''}</p>
<p><strong>Vertreten durch den Vorstand:</strong><br>{VORSTAND}</p>
{('<p><strong>Vorsitz des Aufsichtsrats:</strong><br>'+EG['aufsichtsrat']+'</p>') if EG['aufsichtsrat'] else ''}
{('<p><strong>Prüfungsverband:</strong><br>'+EG['pruefungsverband']+'</p>') if EG['pruefungsverband'] else ''}
<h2>Kontakt</h2>
<p>{CONTACT}</p>
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>{eg('verantwortlich')}<br>Langenhorner Chaussee 155<br>22415 Hamburg</p>
<h2>Verbraucherstreitbeilegung</h2>
<p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
<h2>Haftung für Inhalte</h2>
<p>Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.</p>
<p>Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.</p>
<h2>Haftung für Links</h2>
<p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.</p>
<p>Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.</p>
<h2>Urheberrecht</h2>
<p>Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.</p>
<p>Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.</p>
''')

page('datenschutz.html','Datenschutzerklärung','Rechtliches',f'''
<div class="toc"><ol>
<li><a href="#ueberblick">Datenschutz auf einen Blick</a></li>
<li><a href="#verantwortlich">Verantwortliche Stelle</a></li>
<li><a href="#rechte">Ihre Rechte</a></li>
<li><a href="#hosting">Hosting und Server-Log-Dateien</a></li>
<li><a href="#kontakt">Kontaktformular (HubSpot), E-Mail und Telefon</a></li>
<li><a href="#mitschriften">Gesprächsmitschriften bei Beratungs- und Vertriebsgesprächen</a></li>
<li><a href="#youtube">YouTube-Videos</a></li>
<li><a href="#spotify">Podcast-Player (Spotify)</a></li>
<li><a href="#gtm">Google Tag Manager (nur mit Einwilligung)</a></li>
<li><a href="#schriften">Schriftarten</a></li>
<li><a href="#cookies">Cookies</a></li>
</ol></div>

<h2 id="ueberblick">1. Datenschutz auf einen Blick</h2>
<p>Die folgenden Hinweise geben einen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.</p>
<h3>Wie erfassen wir Ihre Daten?</h3>
<p>Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen, etwa über das Kontaktformular, per E-Mail, telefonisch oder in einem Beratungsgespräch. Andere Daten werden beim Besuch der Website automatisch durch die IT-Systeme unseres Hosting-Anbieters erfasst. Das sind vor allem technische Daten (z. B. Internetbrowser, Betriebssystem oder Uhrzeit des Seitenaufrufs).</p>
<h3>Wofür nutzen wir Ihre Daten?</h3>
<p>Ein Teil der Daten wird erhoben, um die Website fehlerfrei bereitzustellen. Die Angaben aus dem Kontaktformular nutzen wir ausschließlich, um Ihre Anfrage zu bearbeiten und das gewünschte Erstgespräch vorzubereiten. Analyse-Dienste über den Google Tag Manager setzen wir nur mit Ihrer Einwilligung ein (Abschnitt 9); Werbe-Tools setzen wir nicht ein.</p>

<h2 id="verantwortlich">2. Verantwortliche Stelle</h2>
<p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
<p>{ADDR}</p>
<p>Vertreten durch den Vorstand: {VORSTAND}<br>{CONTACT}</p>
<p>Verantwortliche Stelle ist die natürliche oder juristische Person, die allein oder gemeinsam mit anderen über die Zwecke und Mittel der Verarbeitung von personenbezogenen Daten (z. B. Namen, E-Mail-Adressen o. Ä.) entscheidet.</p>
<h3>Speicherdauer</h3>
<p>Soweit in dieser Datenschutzerklärung keine speziellere Speicherdauer genannt wird, verbleiben Ihre personenbezogenen Daten bei uns, bis der Zweck für die Datenverarbeitung entfällt. Wenn Sie ein berechtigtes Löschersuchen geltend machen oder eine Einwilligung widerrufen, werden Ihre Daten gelöscht, sofern wir keine anderen rechtlich zulässigen Gründe für die Speicherung haben (z. B. steuer- oder handelsrechtliche Aufbewahrungsfristen).</p>
<h3>SSL- bzw. TLS-Verschlüsselung</h3>
<p>Diese Seite nutzt aus Sicherheitsgründen und zum Schutz der Übertragung vertraulicher Inhalte, etwa Anfragen, die Sie an uns senden, eine SSL- bzw. TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen Sie daran, dass die Adresszeile des Browsers mit „https://“ beginnt und ein Schloss-Symbol zeigt. Wenn die Verschlüsselung aktiv ist, können die Daten, die Sie an uns übermitteln, nicht von Dritten mitgelesen werden.</p>

<h2 id="rechte">3. Ihre Rechte</h2>
<p>Sie haben im Rahmen der geltenden gesetzlichen Bestimmungen jederzeit das Recht auf:</p>
<ul>
<li>unentgeltliche Auskunft über Ihre gespeicherten personenbezogenen Daten, deren Herkunft, Empfänger und den Zweck der Verarbeitung (Art. 15 DSGVO),</li>
<li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
<li>Löschung Ihrer Daten (Art. 17 DSGVO),</li>
<li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
<li>Datenübertragbarkeit, also die Herausgabe der Daten, die wir auf Grundlage Ihrer Einwilligung oder eines Vertrags automatisiert verarbeiten, in einem gängigen, maschinenlesbaren Format (Art. 20 DSGVO).</li>
</ul>
<h3>Widerruf Ihrer Einwilligung</h3>
<p>Viele Datenverarbeitungsvorgänge sind nur mit Ihrer ausdrücklichen Einwilligung möglich. Sie können eine bereits erteilte Einwilligung jederzeit widerrufen; eine formlose Mitteilung per E-Mail genügt. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt vom Widerruf unberührt.</p>
<h3>Widerspruchsrecht (Art. 21 DSGVO)</h3>
<p>Wenn die Datenverarbeitung auf Grundlage von Art. 6 Abs. 1 lit. e oder f DSGVO erfolgt, haben Sie jederzeit das Recht, aus Gründen, die sich aus Ihrer besonderen Situation ergeben, gegen die Verarbeitung Ihrer personenbezogenen Daten Widerspruch einzulegen; dies gilt auch für ein auf diese Bestimmungen gestütztes Profiling. Wir verarbeiten Ihre Daten dann nicht mehr, es sei denn, wir können zwingende schutzwürdige Gründe für die Verarbeitung nachweisen, die Ihre Interessen, Rechte und Freiheiten überwiegen, oder die Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.</p>
<p>Werden Ihre personenbezogenen Daten verarbeitet, um Direktwerbung zu betreiben, so haben Sie das Recht, jederzeit Widerspruch gegen diese Verarbeitung einzulegen. Ihre Daten werden anschließend nicht mehr zum Zwecke der Direktwerbung verwendet.</p>
<h3>Beschwerderecht bei der Aufsichtsbehörde</h3>
<p>Im Falle von Verstößen gegen die DSGVO steht Ihnen ein Beschwerderecht bei einer Aufsichtsbehörde zu, insbesondere in dem Mitgliedstaat Ihres gewöhnlichen Aufenthalts, Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes. Für uns zuständig ist: Der Hamburgische Beauftragte für Datenschutz und Informationsfreiheit, Ludwig-Erhard-Straße 22, 20459 Hamburg, <a href="https://datenschutz-hamburg.de" target="_blank" rel="noopener">datenschutz-hamburg.de</a>.</p>
<p>Zur Ausübung Ihrer Rechte genügt eine Nachricht an die oben genannte Adresse oder an <a href="mailto:info@gerlachgroup.de">info@gerlachgroup.de</a>.</p>

<h2 id="hosting">4. Hosting und Server-Log-Dateien</h2>
<p>Diese Website wird bei Hostinger gehostet. Anbieter ist die Hostinger International Ltd., 61 Lordou Vironos Street, 6023 Larnaca, Zypern. Die personenbezogenen Daten, die beim Besuch der Website erfasst werden, werden auf den Servern von Hostinger gespeichert. Hostinger verarbeitet diese Daten in unserem Auftrag; mit Hostinger besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO). Weitere Informationen: <a href="https://www.hostinger.com/legal/privacy-policy" target="_blank" rel="noopener">hostinger.com/legal/privacy-policy</a>.</p>
<p>Der Hosting-Anbieter erhebt und speichert automatisch Informationen in sogenannten Server-Log-Dateien, die Ihr Browser automatisch übermittelt:</p>
<ul>
<li>Browsertyp und Browserversion</li>
<li>verwendetes Betriebssystem</li>
<li>Referrer-URL</li>
<li>Hostname des zugreifenden Rechners</li>
<li>Uhrzeit der Serveranfrage</li>
<li>IP-Adresse</li>
</ul>
<p>Eine Zusammenführung dieser Daten mit anderen Datenquellen wird nicht vorgenommen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO: Wir haben ein berechtigtes Interesse an der technisch fehlerfreien Darstellung und der Sicherheit unserer Website.</p>

<h2 id="kontakt">5. Kontaktformular (HubSpot), E-Mail und Telefon</h2>
<h3>Kontaktformular</h3>
<p>Wenn Sie über das Formular „Erstgespräch anfragen“ Kontakt aufnehmen, verarbeiten wir die Angaben, die Sie dort machen: Vor- und Nachname, E-Mail-Adresse und Telefonnummer, außerdem den Zeitpunkt der Anfrage, die Seite, von der aus Sie das Formular abgeschickt haben, und Ihre Angaben zur Einwilligung. Wir nutzen diese Daten, um Ihre Anfrage zu bearbeiten, Termine abzustimmen und das Gespräch vorzubereiten.</p>
<p>Rechtsgrundlage ist Ihre Einwilligung, die Sie mit dem Absenden des Formulars erteilen (Art. 6 Abs. 1 lit. a DSGVO), sowie, soweit Ihre Anfrage auf den Abschluss eines Vertrags gerichtet ist, Art. 6 Abs. 1 lit. b DSGVO. Setzen Sie zusätzlich das Häkchen bei der Einwilligung zur Kontaktaufnahme, nutzen die Gerlach Verwaltungs- und Beteiligungsges.mbH und die mit ihr verbundenen Unternehmen (§§ 15 ff. AktG) Ihre Kontaktdaten, um Sie per E-Mail und Telefon zu kontaktieren (Art. 6 Abs. 1 lit. a DSGVO). Diese Einwilligung ist freiwillig und kann jederzeit widerrufen werden.</p>
<p>Die Daten verbleiben bei uns, bis Sie die Löschung verlangen, Ihre Einwilligung widerrufen oder der Zweck entfällt (z. B. nach abgeschlossener Bearbeitung Ihrer Anfrage). Gesetzliche Aufbewahrungsfristen bleiben unberührt.</p>
<h3>HubSpot</h3>
<p>Die Angaben aus dem Kontaktformular werden direkt an unser Kundenbeziehungs-System HubSpot übermittelt und dort gespeichert. Anbieter ist die HubSpot Ireland Limited, 1 Sir John Rogerson’s Quay, Dublin 2, Irland. Mit HubSpot besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO. Eine Übermittlung an die Muttergesellschaft HubSpot, Inc. in den USA ist nicht ausgeschlossen; HubSpot, Inc. ist nach dem EU-US Data Privacy Framework zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission besteht.</p>
<p>Auf dieser Website wird kein Tracking-Code von HubSpot geladen und es werden keine HubSpot-Cookies gesetzt; HubSpot erhält nur die Daten, die Sie über das Formular absenden. Weitere Informationen: <a href="https://legal.hubspot.com/de/privacy-policy" target="_blank" rel="noopener">legal.hubspot.com/de/privacy-policy</a>.</p>
<h3>Anfrage per E-Mail oder Telefon</h3>
<p>Wenn Sie uns per E-Mail oder telefonisch kontaktieren, speichern und verarbeiten wir Ihre Anfrage einschließlich der daraus hervorgehenden personenbezogenen Daten (Name, Anliegen) zur Bearbeitung Ihres Anliegens. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre Anfrage mit der Erfüllung eines Vertrags zusammenhängt oder zur Durchführung vorvertraglicher Maßnahmen erforderlich ist, im Übrigen unser berechtigtes Interesse an der effektiven Bearbeitung von Anfragen (Art. 6 Abs. 1 lit. f DSGVO). Für die Speicherdauer gilt das zum Kontaktformular Gesagte.</p>
<h3>Widerspruch gegen Werbe-E-Mails</h3>
<p>Der Nutzung der im Rahmen der Impressumspflicht veröffentlichten Kontaktdaten zur Übersendung von nicht ausdrücklich angeforderter Werbung und Informationsmaterialien wird hiermit widersprochen.</p>

<h2 id="mitschriften">6. Gesprächsmitschriften bei Beratungs- und Vertriebsgesprächen</h2>
<h3>Umfang und Zweck der Datenerhebung</h3>
<p>Führen Sie mit uns ein Beratungs- oder Vertriebsgespräch über Microsoft Teams, kann nach Bedarf eine automatische Textmitschrift (Transkript) des Gesprächs erstellt werden. Dabei wird ausschließlich der gesprochene Inhalt in Textform festgehalten. Eine Ton- oder Videoaufzeichnung findet nicht statt.</p>
<p>Verarbeitet werden die Gesprächsinhalte in Textform, der Name beziehungsweise Anzeigename der Teilnehmenden sowie Zeitpunkt und Dauer des Gesprächs.</p>
<p>Zweck der Verarbeitung ist allein die interne Dokumentation Ihres Anliegens, damit wir Ihre Angaben vollständig und korrekt erfassen und die weitere Bearbeitung nachvollziehbar gestalten können.</p>
<p>Eine Analyse von Stimme, Stimmung oder Emotionen findet nicht statt. Eine automatisierte Entscheidungsfindung einschließlich Profiling im Sinne des Art. 22 DSGVO erfolgt nicht. Die Mitschriften werden nicht zum Training von Systemen künstlicher Intelligenz verwendet.</p>
<h3>Rechtsgrundlage und Freiwilligkeit</h3>
<p>Die Verarbeitung erfolgt ausschließlich auf Grundlage Ihrer Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Wir fragen Sie vor Beginn der Mitschrift ausdrücklich, ob Sie damit einverstanden sind.</p>
<p>Die Mitschrift ist freiwillig. Stimmen Sie nicht zu, führen wir das Gespräch ohne Mitschrift; Nachteile entstehen Ihnen dadurch nicht. Sie können Ihre Einwilligung jederzeit und ohne Angabe von Gründen widerrufen, auch während des laufenden Gesprächs. Wir beenden die Mitschrift dann unverzüglich und löschen sie. Die bis zum Widerruf erfolgte Verarbeitung bleibt rechtmäßig.</p>
<h3>Empfänger</h3>
<p>Zugriff auf die Mitschrift haben ausschließlich die an dem Gespräch beteiligten Mitarbeitenden sowie deren unmittelbare Fachvorgesetzte.</p>
<p>Die Transkriptionsfunktion wird innerhalb unserer Microsoft-365-Umgebung bereitgestellt. Auftragsverarbeiter im Sinne des Art. 28 DSGVO ist insoweit die Microsoft Ireland Operations Limited, One Microsoft Place, South County Business Park, Leopardstown, Dublin 18, Irland. Mit Microsoft besteht ein Auftragsverarbeitungsvertrag. Die Verarbeitung erfolgt innerhalb der EU-Datengrenze von Microsoft. Eine Weitergabe an sonstige Dritte findet nicht statt.</p>
<h3>Aufbewahrungsdauer der Daten</h3>
<p>Die Mitschrift wird gelöscht, sobald der Gesprächsinhalt in unser Kundensystem übernommen wurde, spätestens jedoch nach 30 Tagen. Widerrufen Sie Ihre Einwilligung, erfolgt die Löschung unverzüglich.</p>
<p>Die übernommene inhaltliche Zusammenfassung unterliegt den allgemeinen Aufbewahrungsfristen; zwingende gesetzliche Aufbewahrungspflichten bleiben unberührt.</p>

<h2 id="youtube">7. YouTube-Videos</h2>
<p>Auf dieser Website sind Videos der Plattform YouTube eingebunden. Anbieter ist die Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland.</p>
<p>Wir nutzen den erweiterten Datenschutzmodus (youtube-nocookie.com) und laden das Video erst, wenn Sie auf „Video ansehen“ klicken. Bis dahin sehen Sie nur ein Vorschaubild, das von unserem eigenen Server geladen wird; es werden keine Daten an YouTube übertragen. Erst mit dem Klick wird eine Verbindung zu den Servern von YouTube hergestellt. Dabei werden insbesondere Ihre IP-Adresse, die besuchte Seite und technische Informationen zu Ihrem Browser übermittelt. YouTube kann beim Abspielen Cookies und vergleichbare Technologien (z. B. Local Storage) auf Ihrem Endgerät speichern. Sind Sie in Ihrem Google-Konto angemeldet, kann YouTube das Abspielen Ihrem Konto zuordnen.</p>
<p>Rechtsgrundlage ist Ihre Einwilligung, die Sie durch den Klick auf das Video erteilen (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Dabei können Daten auch an Google LLC in den USA übermittelt werden. Google LLC ist nach dem EU-US Data Privacy Framework zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission besteht.</p>
<p>Weitere Informationen finden Sie in der Datenschutzerklärung von Google: <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener">policies.google.com/privacy</a>.</p>

<h2 id="spotify">8. Podcast-Player (Spotify)</h2>
<p>Für unseren Podcast „Cashflow statt Cappuccino“ binden wir den Player von Spotify ein. Anbieter ist die Spotify AB, Regeringsgatan 19, 111 53 Stockholm, Schweden.</p>
<p>Der Player wird erst geladen, wenn Sie auf „Folgen hier anhören“ klicken. Bis dahin sehen Sie nur das Cover, das von unserem eigenen Server geladen wird; es werden keine Daten an Spotify übertragen. Mit dem Klick wird eine Verbindung zu den Servern von Spotify hergestellt. Dabei werden insbesondere Ihre IP-Adresse, die besuchte Seite und technische Informationen zu Ihrem Browser übermittelt. Spotify kann Cookies und vergleichbare Technologien auf Ihrem Endgerät speichern. Sind Sie bei Spotify angemeldet, kann Spotify die Wiedergabe Ihrem Konto zuordnen. Die Links zu Spotify und Instagram sind einfache Links; Daten werden erst übertragen, wenn Sie sie anklicken.</p>
<p>Rechtsgrundlage ist Ihre Einwilligung, die Sie durch den Klick erteilen (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Spotify kann Daten auch in Drittländer, etwa die USA, übermitteln. Weitere Informationen finden Sie in der Datenschutzerklärung von Spotify: <a href="https://www.spotify.com/de/legal/privacy-policy/" target="_blank" rel="noopener">spotify.com/de/legal/privacy-policy</a>.</p>

<h2 id="gtm">9. Google Tag Manager (nur mit Einwilligung)</h2>
<p>Mit Ihrer Einwilligung nutzen wir den Google Tag Manager. Anbieter ist die Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Der Tag Manager ist ein Werkzeug, mit dem wir Dienste zur Reichweitenmessung auf dieser Website einbinden und verwalten, um zu verstehen, wie unsere Website genutzt wird, und sie zu verbessern.</p>
<p>Beim Aufruf der Website erscheint ein Cookie-Hinweis. Erst wenn Sie dort „Akzeptieren“ wählen, wird der Google Tag Manager geladen. Dabei werden insbesondere Ihre IP-Adresse, die besuchte Seite, Datum und Uhrzeit sowie technische Informationen zu Ihrem Browser und Endgerät an Google übermittelt, und es können Cookies (etwa _ga, _ga_*) auf Ihrem Endgerät gespeichert werden. Wir nutzen die Einwilligungsfunktion von Google (Consent Mode): Speicher für Werbezwecke bleibt abgelehnt. Wählen Sie „Ablehnen“, wird der Google Tag Manager nicht geladen.</p>
<p>Ihre Wahl speichern wir für zwölf Monate im Cookie <em>hswg_consent</em> auf Ihrem Endgerät, damit der Hinweis nicht bei jedem Seitenaufruf erneut erscheint.</p>
<p>Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können sie jederzeit mit Wirkung für die Zukunft widerrufen, über den Link <a href="#cookie-einstellungen">Cookie-Einstellungen</a> am Ende jeder Seite; die Statistik-Cookies auf Ihrem Endgerät löschen wir dann. Daten können auch an Google LLC in den USA übermittelt werden. Google LLC ist nach dem EU-US Data Privacy Framework zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission besteht. Mit Google besteht ein Vertrag zur Auftragsverarbeitung. Weitere Informationen: <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener">policies.google.com/privacy</a>.</p>

<h2 id="schriften">10. Schriftarten</h2>
<p>Die auf dieser Website verwendeten Schriftarten (Cormorant Garamond und Inter) werden von unserem eigenen Server geladen. Eine Verbindung zu Servern von Google oder anderen Schriftanbietern findet nicht statt.</p>

<h2 id="cookies">11. Cookies</h2>
<p>Ohne Ihre Einwilligung setzt diese Website nur das Cookie <em>hswg_consent</em>, in dem Ihre Wahl im Cookie-Hinweis gespeichert wird. Weitere Cookies oder vergleichbare Technologien werden nur gespeichert, wenn Sie dem Google Tag Manager zustimmen (Abschnitt 9) oder ein YouTube-Video bzw. den Podcast-Player starten (Abschnitte 7 und 8). Einzelheiten finden Sie in unserer <a href="cookie-richtlinie.html">Cookie-Richtlinie</a>.</p>
''', stand='Stand: Dezember 2026')

page('cookie-richtlinie.html','Cookie-Richtlinie (EU)','Rechtliches',f'''
<p>Diese Cookie-Richtlinie gilt für Besucherinnen und Besucher aus dem Europäischen Wirtschaftsraum und der Schweiz. Sie erklärt, welche Cookies und vergleichbaren Technologien auf dieser Website eingesetzt werden.</p>

<h2>1. Was sind Cookies?</h2>
<p>Ein Cookie ist eine kleine Textdatei, die beim Besuch einer Website von Ihrem Browser auf Ihrem Endgerät gespeichert wird. Die darin gespeicherten Informationen können bei einem späteren Besuch an den Server zurückgesendet werden. Vergleichbare Technologien sind z. B. der Local Storage des Browsers, Skripte und Web Beacons (Zählpixel). Der Einfachheit halber bezeichnen wir alle diese Technologien im Folgenden als „Cookies“.</p>

<h2>2. Welche Cookies setzt diese Website?</h2>
<p>Beim ersten Aufruf erscheint ein Cookie-Hinweis. Ohne Ihre Zustimmung setzen wir nur ein technisch notwendiges Cookie, in dem wir Ihre Wahl speichern. Cookies für Statistik setzen wir nur, wenn Sie im Cookie-Hinweis „Akzeptieren“ wählen. Externe Medien werden erst nach einem Klick geladen.</p>
<table>
<thead><tr><th>Kategorie</th><th>Einsatz auf dieser Website</th></tr></thead>
<tbody>
<tr><td>Technisch notwendig</td><td>hswg_consent: speichert Ihre Wahl im Cookie-Hinweis („granted“ oder „denied“), 12 Monate</td></tr>
<tr><td>Statistik</td><td>Google Tag Manager und darüber eingebundene Messdienste, nur nach „Akzeptieren“ (siehe Abschnitt 3)</td></tr>
<tr><td>Marketing / Werbung</td><td>Keine: Speicher für Werbezwecke bleibt im Google Consent Mode abgelehnt</td></tr>
<tr><td>Externe Medien</td><td>YouTube und Spotify, nur nach Klick auf ein Video bzw. den Podcast-Player (siehe Abschnitte 4 und 5)</td></tr>
</tbody>
</table>

<h2>3. Statistik-Cookies (nur mit Ihrer Zustimmung)</h2>
<p>Mit Ihrer Zustimmung laden wir den Google Tag Manager (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland), um zu verstehen, wie unsere Website genutzt wird. Ohne Zustimmung wird er nicht geladen. Rechtsgrundlage ist Ihre Einwilligung (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO).</p>
<table>
<thead><tr><th>Name</th><th>Zweck</th><th>Speicherdauer</th></tr></thead>
<tbody>
<tr><td>_ga</td><td>Unterscheidet Besucherinnen und Besucher für die Statistik</td><td>2 Jahre</td></tr>
<tr><td>_ga_*</td><td>Speichert den Sitzungsstatus für die Statistik</td><td>2 Jahre</td></tr>
</tbody>
</table>
<p>Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft erteilen oder widerrufen: über den Link <a href="#cookie-einstellungen">Cookie-Einstellungen</a> am Ende jeder Seite. Bei einem Widerruf löschen wir die Statistik-Cookies auf Ihrem Gerät.</p>

<h2>4. YouTube-Videos (externe Medien)</h2>
<p>Die Videos auf dieser Website stammen von YouTube (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland). Sie werden im erweiterten Datenschutzmodus über youtube-nocookie.com eingebunden und erst geladen, wenn Sie auf „Video ansehen“ klicken. Vorher werden keine Daten an YouTube übertragen und keine Cookies gesetzt.</p>
<p>Mit dem Klick willigen Sie ein, dass YouTube beim Abspielen Cookies und Einträge im Local Storage Ihres Browsers speichern kann, etwa um Wiedergabeeinstellungen zu merken, Missbrauch zu verhindern und die Nutzung des Players statistisch auszuwerten. Welche Cookies das im Einzelnen sind, legt YouTube fest; Informationen dazu finden Sie unter <a href="https://policies.google.com/technologies/cookies?hl=de" target="_blank" rel="noopener">policies.google.com/technologies/cookies</a>.</p>
<p>Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie gilt nur für das jeweils angeklickte Video und nur für diesen Seitenaufruf. Weitere Informationen finden Sie in unserer <a href="datenschutz.html#youtube">Datenschutzerklärung</a>.</p>

<h2>5. Podcast-Player von Spotify (externe Medien)</h2>
<p>Der Player für unseren Podcast „Cashflow statt Cappuccino“ stammt von Spotify (Spotify AB, Regeringsgatan 19, 111 53 Stockholm, Schweden) und wird erst geladen, wenn Sie auf „Folgen hier anhören“ klicken. Vorher werden keine Daten an Spotify übertragen und keine Cookies gesetzt. Mit dem Klick willigen Sie ein, dass Spotify Cookies und vergleichbare Technologien speichern kann (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Weitere Informationen finden Sie in unserer <a href="datenschutz.html#spotify">Datenschutzerklärung</a>.</p>

<h2>6. Cookies verwalten und löschen</h2>
<p>Sie können Cookies über Ihren Browser jederzeit automatisch oder manuell löschen und festlegen, dass bestimmte Cookies nicht gespeichert werden. Sie können Ihren Browser auch so einstellen, dass Sie bei jedem Setzen eines Cookies benachrichtigt werden. Wie das geht, steht in der Hilfe Ihres Browsers. Wenn Sie Cookies von YouTube oder Spotify blockieren, können Videos und Podcast-Player möglicherweise nicht abgespielt werden; alle anderen Inhalte dieser Website funktionieren ohne Cookies.</p>

<h2>7. Ihre Rechte</h2>
<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, eine erteilte Einwilligung jederzeit mit Wirkung für die Zukunft zu widerrufen. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren. Einzelheiten finden Sie in unserer <a href="datenschutz.html#rechte">Datenschutzerklärung</a>.</p>

<h2>8. Kontakt</h2>
<p>Bei Fragen zu dieser Cookie-Richtlinie erreichen Sie uns unter:</p>
<p>{ADDR}<br>Deutschland</p>
<p>{CONTACT}</p>
''', stand='Stand: Dezember 2026')
print('ok')
