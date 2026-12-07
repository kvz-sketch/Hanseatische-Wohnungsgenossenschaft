<?php
// Kampagnen-Datenbank — shared storage for the campaign database on the
// dashboard page of the same name (src/pages/KampagnenDatenbank.tsx): every
// campaign idea and every open piece of campaign work in one place.
// Plain PHP + SQLite.
//
// Entries live in their own database OUTSIDE public_html (~/kampagnen-data/),
// so a static redeploy never touches them and they can't be downloaded over
// HTTP. Only if that folder isn't writable does it fall back to
// api/.data-kampagnen/ next to this file, which is denied by its own .htaccess.
//
//   GET  kampagnen.php               → { entries: [entry…], editingConfigured }
//   GET  kampagnen.php?health=1      → storage diagnostics
//   POST kampagnen.php {action:"create", entry, author}
//                      {action:"save",   id, version, entry, author}
//                      {action:"delete", id, author}             (soft delete, logged)
//                      {action:"unlock"}                         (checks the edit password)
//
// Viewing is open to every visitor; every POST needs the team edit password
// in the X-Edit-Password header. It is the same password as the Videoplan:
// this file only READS the bcrypt hash from the Videoplan's data folder and
// never writes there. With no password configured, editing is refused.
//
// "save" replaces the whole entry and must name the version it was based on;
// if a colleague saved in between, it answers 409 with the newer entry
// instead of overwriting it. Every write is logged with its before/after
// state, deletes are soft, and writes are rate-limited per IP.

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const STATUSES = ['idee', 'geplant', 'in_arbeit', 'freigabe', 'live', 'erledigt', 'verworfen'];
const PRIORITIES = ['hoch', 'mittel', 'niedrig'];
const MAX_ENTRIES = 5000;
const MAX_LINKS = 20;
const MAX_TASKS = 50;
const MAX_WRITES_PER_MINUTE = 120;
const MAX_FAILED_UNLOCKS = 10;
const FAILED_UNLOCK_WINDOW = 900;

function fail(int $code, string $message, array $extra = []): void
{
    http_response_code($code);
    echo json_encode(['error' => $message] + $extra, JSON_UNESCAPED_UNICODE);
    exit;
}

/** ~/domains when this file sits at ~/domains/<domain>/public_html/api/, else null. */
function domainsDir(): ?string
{
    $d = dirname(__DIR__, 3);
    return basename($d) === 'domains' ? $d : null;
}

function dataDir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    // Local development only: `KAMPAGNEN_DATA_DIR=/tmp/x php -S …`.
    $override = getenv('KAMPAGNEN_DATA_DIR');
    if ($override) {
        if (!is_dir($override)) @mkdir($override, 0700, true);
        return $dir = $override;
    }
    $domains = domainsDir();
    if ($domains !== null) {
        $shared = dirname($domains) . '/kampagnen-data';
        if ((is_dir($shared) || @mkdir($shared, 0700, true)) && is_writable($shared)) {
            return $dir = $shared;
        }
    }
    $inside = __DIR__ . '/.data-kampagnen';
    if (!is_dir($inside) && !@mkdir($inside, 0700, true)) {
        fail(500, 'Speicherort nicht beschreibbar.');
    }
    if (!file_exists($inside . '/.htaccess')) {
        file_put_contents($inside . '/.htaccess', "Require all denied\n");
    }
    return $dir = $inside;
}

/** bcrypt hash of the team password, read from the Videoplan's data folder (read-only). */
function editPasswordHash(): ?string
{
    $candidates = [];
    $override = getenv('VIDEOPLAN_DATA_DIR');
    if ($override) $candidates[] = $override;
    $domains = domainsDir();
    if ($domains !== null) $candidates[] = dirname($domains) . '/videoplan-data';
    $candidates[] = dirname(__DIR__, 2) . '/videoplan-data';
    $candidates[] = __DIR__ . '/.data';
    foreach ($candidates as $c) {
        $file = $c . '/edit-password.hash';
        if (is_file($file)) {
            $hash = trim((string) file_get_contents($file));
            if ($hash !== '') return $hash;
        }
    }
    return null;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) {
        return $pdo;
    }
    $pdo = new PDO('sqlite:' . dataDir() . '/kampagnen.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL');
    $pdo->exec('PRAGMA busy_timeout = 5000');
    $pdo->exec('CREATE TABLE IF NOT EXISTS entries (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        version INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        at TEXT NOT NULL,
        action TEXT NOT NULL,
        target_id TEXT NOT NULL,
        author TEXT,
        before_json TEXT,
        after_json TEXT
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS writes (ip_hash TEXT NOT NULL, at INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS auth_failures (ip_hash TEXT NOT NULL, at INTEGER NOT NULL)');
    return $pdo;
}

function now(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}

function newId(): string
{
    return bin2hex(random_bytes(8));
}

function str($v, int $max): string
{
    if ($v === null) {
        return '';
    }
    if (!is_string($v) && !is_numeric($v)) {
        fail(400, 'Ungültiger Wert.');
    }
    return mb_substr(trim(preg_replace('/\s+/u', ' ', (string) $v) ?? ''), 0, $max);
}

/** Free text (descriptions): keeps line breaks, only trims the ends. */
function text($v, int $max): string
{
    return $v === null ? '' : mb_substr(trim(str_replace("\r\n", "\n", is_string($v) ? $v : '')), 0, $max);
}

function oneOf($v, array $allowed, string $default): string
{
    $v = (string) (is_string($v) ? $v : '');
    return in_array($v, $allowed, true) ? $v : $default;
}

function dateOrEmpty($v): string
{
    $d = str($v, 10);
    if ($d === '') return '';
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) fail(400, 'Ungültiges Datum.');
    return $d;
}

/** Short labels like brands, channels, tags: trimmed, deduplicated, limited. */
function labels($v, int $maxCount, int $maxLen): array
{
    if (!is_array($v)) return [];
    $out = [];
    foreach ($v as $item) {
        $s = str($item, $maxLen);
        if ($s !== '' && !in_array($s, $out, true)) $out[] = $s;
        if (count($out) >= $maxCount) break;
    }
    return $out;
}

/** Validates a whole entry from the client and returns the cleaned copy. */
function cleanEntry($in): array
{
    if (!is_array($in)) fail(400, 'Ungültiger Eintrag.');
    $title = str($in['title'] ?? '', 160);
    if ($title === '') fail(400, 'Bitte einen Titel angeben.');

    $links = [];
    foreach (is_array($in['links'] ?? null) ? $in['links'] : [] as $l) {
        if (!is_array($l)) continue;
        $url = str($l['url'] ?? '', 1000);
        if ($url === '') continue;
        if (!preg_match('#^https?://[^\s"<>]+$#i', $url)) fail(400, 'Links müssen mit https:// beginnen.');
        $links[] = ['label' => str($l['label'] ?? '', 120), 'url' => $url];
        if (count($links) >= MAX_LINKS) break;
    }

    $tasks = [];
    foreach (is_array($in['tasks'] ?? null) ? $in['tasks'] : [] as $t) {
        if (!is_array($t)) continue;
        $label = str($t['text'] ?? '', 300);
        if ($label === '') continue;
        $tasks[] = [
            'id' => preg_match('/^[A-Za-z0-9_-]{1,40}$/', (string) ($t['id'] ?? '')) ? (string) $t['id'] : newId(),
            'text' => $label,
            'done' => (bool) ($t['done'] ?? false),
            'owner' => str($t['owner'] ?? '', 80),
            'due' => dateOrEmpty($t['due'] ?? ''),
        ];
        if (count($tasks) >= MAX_TASKS) break;
    }

    $budget = $in['budget'] ?? null;
    if ($budget === '' || $budget === null) {
        $budget = null;
    } elseif (is_numeric($budget)) {
        $budget = round(max(0, min(100000000, (float) $budget)), 2);
    } else {
        fail(400, 'Budget bitte als Zahl angeben.');
    }

    return [
        'title' => $title,
        'status' => oneOf($in['status'] ?? '', STATUSES, 'idee'),
        'priority' => oneOf($in['priority'] ?? '', PRIORITIES, 'mittel'),
        'brands' => labels($in['brands'] ?? [], 10, 60),
        'channels' => labels($in['channels'] ?? [], 12, 60),
        'tags' => labels($in['tags'] ?? [], 15, 40),
        'goal' => str($in['goal'] ?? '', 200),
        'audience' => str($in['audience'] ?? '', 200),
        'owner' => str($in['owner'] ?? '', 80),
        'start' => dateOrEmpty($in['start'] ?? ''),
        'end' => dateOrEmpty($in['end'] ?? ''),
        'due' => dateOrEmpty($in['due'] ?? ''),
        'budget' => $budget,
        'description' => text($in['description'] ?? '', 8000),
        'nextStep' => str($in['nextStep'] ?? '', 300),
        'results' => text($in['results'] ?? '', 4000),
        'links' => $links,
        'tasks' => $tasks,
    ];
}

function loadEntry(string $id): array
{
    $st = db()->prepare('SELECT * FROM entries WHERE id = ? AND deleted_at IS NULL');
    $st->execute([$id]);
    $row = $st->fetch();
    if (!$row) fail(404, 'Eintrag nicht gefunden (vielleicht inzwischen gelöscht).');
    return $row;
}

function toClient(array $row): array
{
    return json_decode($row['data'], true) + [
        'id' => $row['id'],
        'version' => (int) $row['version'],
        'createdAt' => $row['created_at'],
        'updatedAt' => $row['updated_at'],
    ];
}

function logWrite(string $action, string $id, ?string $author, $before, $after): void
{
    db()->prepare('INSERT INTO log (at, action, target_id, author, before_json, after_json) VALUES (?, ?, ?, ?, ?, ?)')
        ->execute([
            now(), $action, $id, $author,
            $before === null ? null : json_encode($before, JSON_UNESCAPED_UNICODE),
            $after === null ? null : json_encode($after, JSON_UNESCAPED_UNICODE),
        ]);
}

function ipHash(): string
{
    return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|kampagnen');
}

function requireEditor(): void
{
    $hash = editPasswordHash();
    if ($hash === null) {
        fail(503, 'Bearbeiten ist noch nicht eingerichtet (kein Team-Passwort hinterlegt).');
    }
    $pdo = db();
    $pdo->prepare('DELETE FROM auth_failures WHERE at < ?')->execute([time() - FAILED_UNLOCK_WINDOW]);
    $st = $pdo->prepare('SELECT COUNT(*) FROM auth_failures WHERE ip_hash = ?');
    $st->execute([ipHash()]);
    if ((int) $st->fetchColumn() >= MAX_FAILED_UNLOCKS) {
        fail(429, 'Zu viele falsche Passwörter. Bitte in 15 Minuten erneut versuchen.');
    }
    $given = (string) ($_SERVER['HTTP_X_EDIT_PASSWORD'] ?? '');
    if ($given === '' || !password_verify($given, $hash)) {
        if ($given !== '') {
            $pdo->prepare('INSERT INTO auth_failures (ip_hash, at) VALUES (?, ?)')->execute([ipHash(), time()]);
        }
        fail(403, $given === '' ? 'Zum Bearbeiten bitte das Team-Passwort eingeben.' : 'Falsches Passwort.');
    }
}

function rateLimit(): void
{
    $ip = ipHash();
    $pdo = db();
    $pdo->prepare('DELETE FROM writes WHERE at < ?')->execute([time() - 60]);
    $st = $pdo->prepare('SELECT COUNT(*) FROM writes WHERE ip_hash = ?');
    $st->execute([$ip]);
    if ((int) $st->fetchColumn() >= MAX_WRITES_PER_MINUTE) {
        fail(429, 'Zu viele Änderungen in kurzer Zeit. Bitte kurz warten.');
    }
    $pdo->prepare('INSERT INTO writes (ip_hash, at) VALUES (?, ?)')->execute([$ip, time()]);
}

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        if (isset($_GET['health'])) {
            $dir = dataDir();
            db();
            echo json_encode([
                'ok' => true,
                'php' => PHP_VERSION,
                'storage' => str_ends_with($dir, '/.data-kampagnen') ? 'api/.data-kampagnen' : 'account-shared',
                'editingConfigured' => editPasswordHash() !== null,
            ]);
            exit;
        }
        $rows = db()->query('SELECT * FROM entries WHERE deleted_at IS NULL ORDER BY updated_at DESC')->fetchAll();
        echo json_encode(['entries' => array_map('toClient', $rows), 'editingConfigured' => editPasswordHash() !== null], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($method !== 'POST') fail(405, 'Methode nicht erlaubt.');

    $raw = file_get_contents('php://input', false, null, 0, 500000);
    $body = json_decode($raw ?: '', true);
    if (!is_array($body)) fail(400, 'Ungültige Anfrage.');
    rateLimit();
    requireEditor();
    $pdo = db();
    $action = (string) ($body['action'] ?? '');
    $author = str($body['author'] ?? '', 80);

    if ($action === 'unlock') {
        echo json_encode(['ok' => true]);
    } elseif ($action === 'create') {
        $count = (int) $pdo->query('SELECT COUNT(*) FROM entries WHERE deleted_at IS NULL')->fetchColumn();
        if ($count >= MAX_ENTRIES) fail(400, 'Die Datenbank ist voll (max. ' . MAX_ENTRIES . ' Einträge).');
        $entry = cleanEntry($body['entry'] ?? null) + ['updatedBy' => $author, 'createdBy' => $author];
        $id = newId();
        $at = now();
        $pdo->prepare('INSERT INTO entries (id, data, version, created_at, updated_at) VALUES (?, ?, 1, ?, ?)')
            ->execute([$id, json_encode($entry, JSON_UNESCAPED_UNICODE), $at, $at]);
        logWrite('create', $id, $author, null, $entry);
        echo json_encode(['entry' => toClient(loadEntry($id))], JSON_UNESCAPED_UNICODE);
    } elseif ($action === 'save') {
        $pdo->exec('BEGIN IMMEDIATE');
        $row = loadEntry(str($body['id'] ?? '', 40));
        if ((int) ($body['version'] ?? -1) !== (int) $row['version']) {
            $pdo->exec('ROLLBACK');
            fail(409, 'Dieser Eintrag wurde inzwischen von jemand anderem geändert.', ['entry' => toClient($row)]);
        }
        $before = json_decode($row['data'], true);
        $entry = cleanEntry($body['entry'] ?? null) + [
            'updatedBy' => $author,
            'createdBy' => $before['createdBy'] ?? '',
        ];
        $pdo->prepare('UPDATE entries SET data = ?, version = version + 1, updated_at = ? WHERE id = ?')
            ->execute([json_encode($entry, JSON_UNESCAPED_UNICODE), now(), $row['id']]);
        logWrite('save', $row['id'], $author, $before, $entry);
        $pdo->exec('COMMIT');
        echo json_encode(['entry' => toClient(loadEntry($row['id']))], JSON_UNESCAPED_UNICODE);
    } elseif ($action === 'delete') {
        $row = loadEntry(str($body['id'] ?? '', 40));
        $pdo->prepare('UPDATE entries SET deleted_at = ? WHERE id = ?')->execute([now(), $row['id']]);
        logWrite('delete', $row['id'], $author, json_decode($row['data'], true), null);
        echo json_encode(['ok' => true]);
    } else {
        fail(400, 'Unbekannte Aktion.');
    }
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('kampagnen: ' . $e->getMessage());
    fail(500, 'Serverfehler. Bitte später erneut versuchen.');
}
