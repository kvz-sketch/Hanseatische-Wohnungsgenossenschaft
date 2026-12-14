<?php
// Hansea Grow contact form: validates the request and emails it to info@hanseagrow.de.
// Nothing is stored on the server. Redirects back to /#kontakt with ?anfrage=gesendet|fehler.

const TO = 'info@hanseagrow.de';
const FROM = 'website@hanseagrow.de'; // must be a sender the host may send for (SPF)

function back(string $result): void {
    header('Location: ./?anfrage=' . $result . '#kontakt', true, 303);
    exit;
}

function field(string $name, int $max): string {
    $v = trim((string)($_POST[$name] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    back('fehler');
}

// Honeypot: bots fill the hidden "website" field. Pretend success.
if (field('website', 200) !== '') {
    back('gesendet');
}

$vorname   = field('vorname', 80);
$nachname  = field('nachname', 80);
$email     = field('email', 160);
$telefon   = field('telefon', 40);
$nachricht = field('nachricht', 3000);
$consent   = ($_POST['datenschutz'] ?? '') === '1';

$single = [$vorname, $nachname, $email, $telefon];
foreach ($single as $v) {
    if ($v === '' || strpbrk($v, "\n") !== false) {
        back('fehler');
    }
}
if (!$consent || !filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/^[0-9 +()\/.-]{5,40}$/', $telefon)) {
    back('fehler');
}

$body = "Neue Anfrage über hanseagrow.de\n\n"
    . "Vorname:   $vorname\n"
    . "Nachname:  $nachname\n"
    . "E-Mail:    $email\n"
    . "Telefon:   $telefon\n\n"
    . "Nachricht:\n" . ($nachricht !== '' ? $nachricht : '(keine)') . "\n\n"
    . "Einwilligung Datenschutz: ja\n"
    . 'Gesendet: ' . date('d.m.Y H:i') . "\n";

$subject = '=?UTF-8?B?' . base64_encode("Hansea Grow Anfrage: $vorname $nachname") . '?=';
$headers = [
    'From' => 'Hansea Grow Website <' . FROM . '>',
    'Reply-To' => $email,
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => '8bit',
    'MIME-Version' => '1.0',
];

$ok = mail(TO, $subject, $body, $headers, '-f' . FROM);
back($ok ? 'gesendet' : 'fehler');
