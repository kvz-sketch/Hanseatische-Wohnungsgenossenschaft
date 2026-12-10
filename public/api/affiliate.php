<?php
// Affiliate Marketing — serves the strategy paper to the dashboard page
// /dashboard/affiliate-marketing. Open to everyone with the link (decided by the
// marketing lead, Dec 2026); no password. The paper is NOT part of the site build or
// the repository: it lives outside every web root in ~/affiliate-data.
//
//   POST JSON {action:"read"}                          → { markdown, summary, updatedAt }
//   GET  affiliate.php?health=1                          → { ok, hasContent, hasSummary }
//
// Putting a (new) version of the paper on the server: upload
// api/affiliate-content.php containing
//   <?php return '<the Markdown text, single quotes escaped>';
// The next request moves the text into the data folder and deletes that file.
// The condensed overview (JSON, shown as the visual page) goes the same way via
// api/affiliate-summary.php  <?php return '<JSON text>';  → summary.json

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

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

takeOver('affiliate-content.php', 'strategie.md', false);
takeOver('affiliate-summary.php', 'summary.json', true);

if (($_GET['health'] ?? '') === '1') {
    echo json_encode(['ok' => true, 'hasContent' => is_file(dataDir() . '/strategie.md'), 'hasSummary' => is_file(dataDir() . '/summary.json')]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') fail(405, 'Nur POST.');
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body) || ($body['action'] ?? '') !== 'read') fail(400, 'Unbekannte Aktion.');

$file = dataDir() . '/strategie.md';
if (!is_file($file)) fail(404, 'Das Strategiepapier liegt noch nicht auf dem Server.');
$summaryFile = dataDir() . '/summary.json';
$summary = is_file($summaryFile) ? json_decode((string) file_get_contents($summaryFile), true) : null;
echo json_encode([
    'markdown' => (string) file_get_contents($file),
    'summary' => is_array($summary) ? $summary : null,
    'updatedAt' => gmdate('c', (int) filemtime($file)),
], JSON_UNESCAPED_UNICODE);
