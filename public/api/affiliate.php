<?php
// Affiliate Marketing — serves the internal strategy paper to the dashboard page
// /dashboard/affiliate-marketing, but only with the team password (the same one as
// the Videoplan, ~/videoplan-data/edit-password.hash). The paper is NOT part of the
// site build or the repository: it lives outside every web root in ~/affiliate-data.
//
//   POST JSON {action:"read"}   header X-Edit-Password → { markdown, summary, updatedAt }
//   GET  affiliate.php?health=1                          → { ok, hasContent, editingConfigured }
//
// Putting a (new) version of the paper on the server: upload
// api/affiliate-content.php containing
//   <?php return '<the Markdown text, single quotes escaped>';
// The next request moves the text into the data folder and deletes that file.
// The condensed overview (JSON, shown as the visual page) goes the same way via
// api/affiliate-summary.php  <?php return '<JSON text>';  → summary.json
// After 10 wrong passwords from one IP within 15 minutes, that IP is locked out
// for the rest of the window.

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

const MAX_FAILED = 10;
const FAILED_WINDOW = 900;

function fail(int $code, string $message): void
{
    http_response_code($code);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

/** ~ (the hosting account home) when running under ~/domains/<domain>/public_html/api, else null. */
function accountDir(): ?string
{
    $domainsDir = dirname(__DIR__, 3);
    return basename($domainsDir) === 'domains' ? dirname($domainsDir) : null;
}

function dataDir(): string
{
    static $dir = null;
    if ($dir !== null) return $dir;
    $override = getenv('AFFILIATE_DATA_DIR');
    if ($override) {
        if (!is_dir($override)) @mkdir($override, 0700, true);
        return $dir = $override;
    }
    $acc = accountDir();
    if ($acc !== null) {
        $shared = $acc . '/affiliate-data';
        if ((is_dir($shared) || @mkdir($shared, 0700, true)) && is_writable($shared)) return $dir = $shared;
    }
    $outside = dirname(__DIR__, 2) . '/affiliate-data';
    if ((is_dir($outside) || @mkdir($outside, 0700, true)) && is_writable($outside)) return $dir = $outside;
    fail(500, 'Speicherort nicht beschreibbar.');
    return '';
}

/** bcrypt hash of the team password (shared with the Videoplan). */
function passwordHash(): ?string
{
    $candidates = [];
    $override = getenv('AFFILIATE_PASSWORD_HASH_FILE');
    if ($override) $candidates[] = $override;
    $acc = accountDir();
    if ($acc !== null) $candidates[] = $acc . '/videoplan-data/edit-password.hash';
    $candidates[] = dirname(__DIR__, 2) . '/videoplan-data/edit-password.hash';
    $candidates[] = __DIR__ . '/.data/edit-password.hash';
    foreach ($candidates as $f) {
        if (is_file($f)) {
            $h = trim((string) @file_get_contents($f));
            if ($h !== '') return $h;
        }
    }
    return null;
}

/** One-time hand-over of a new version of the paper or the overview (see header). */
function takeOver(string $bootstrapName, string $target, bool $json): void
{
    $bootstrap = __DIR__ . '/' . $bootstrapName;
    if (!is_file($bootstrap)) return;
    $text = include $bootstrap;
    @unlink($bootstrap);
    if (!is_string($text) || trim($text) === '') return;
    if ($json && !is_array(json_decode($text, true))) return;
    $file = dataDir() . '/' . $target;
    file_put_contents($file, $text, LOCK_EX);
    @chmod($file, 0600);
}

function ipKey(): string { return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|affiliate'); }

/** Failed-unlock bookkeeping in a small JSON file: { ipKey: [timestamps] }. */
function failures(?callable $change = null): array
{
    $file = dataDir() . '/failures.json';
    $fh = fopen($file, 'c+');
    if (!$fh) return [];
    flock($fh, LOCK_EX);
    $data = json_decode((string) stream_get_contents($fh), true);
    $data = is_array($data) ? $data : [];
    $now = time();
    foreach ($data as $k => $ts) {
        $data[$k] = array_values(array_filter((array) $ts, fn ($t) => $t > $now - FAILED_WINDOW));
        if (!$data[$k]) unset($data[$k]);
    }
    if ($change) {
        $data = $change($data);
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($data));
    }
    flock($fh, LOCK_UN);
    fclose($fh);
    @chmod($file, 0600);
    return $data;
}

takeOver('affiliate-content.php', 'strategie.md', false);
takeOver('affiliate-summary.php', 'summary.json', true);

if (($_GET['health'] ?? '') === '1') {
    echo json_encode(['ok' => true, 'hasContent' => is_file(dataDir() . '/strategie.md'), 'hasSummary' => is_file(dataDir() . '/summary.json'), 'editingConfigured' => passwordHash() !== null]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') fail(405, 'Nur POST.');
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body) || ($body['action'] ?? '') !== 'read') fail(400, 'Unbekannte Aktion.');

$hash = passwordHash();
if ($hash === null) fail(503, 'Kein Team-Passwort hinterlegt.');
$key = ipKey();
if (count(failures()[$key] ?? []) >= MAX_FAILED) fail(429, 'Zu viele falsche Passwörter. Bitte in 15 Minuten erneut versuchen.');
$given = (string) ($_SERVER['HTTP_X_EDIT_PASSWORD'] ?? '');
if ($given === '' || !password_verify($given, $hash)) {
    failures(function (array $d) use ($key) { $d[$key][] = time(); return $d; });
    fail(403, 'Falsches Passwort.');
}

$file = dataDir() . '/strategie.md';
if (!is_file($file)) fail(404, 'Das Strategiepapier liegt noch nicht auf dem Server.');
$summaryFile = dataDir() . '/summary.json';
$summary = is_file($summaryFile) ? json_decode((string) file_get_contents($summaryFile), true) : null;
echo json_encode([
    'markdown' => (string) file_get_contents($file),
    'summary' => is_array($summary) ? $summary : null,
    'updatedAt' => gmdate('c', (int) filemtime($file)),
], JSON_UNESCAPED_UNICODE);
