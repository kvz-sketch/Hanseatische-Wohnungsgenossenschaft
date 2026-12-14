<?php
/* GIG Content Hub – Server für Hostinger (PHP 8+).
   Speichert die Daten in data/db.json, leitet KI-Anfragen an die Anthropic-API weiter
   und holt Instagram-Daten über die offizielle Graph API (Business Discovery). */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

/* Anpassung für marketing.gerlach-group.de (Redaktionsplan):
   - Daten und Schlüssel liegen außerhalb des Webroots in ~/contenthub-data (db.php, config.php),
     damit ein neues Deployment sie nie überschreibt. config.php dort ist optional.
   - Ohne eigenes HUB_PASSWORD gilt das Team-Passwort (wie Redaktionsplan und Videoplan,
     ~/videoplan-data/edit-password.hash).
   - Ohne Schlüssel sind KI und Instagram einfach ausgeschaltet. */
function account_dir(): ?string { $d = dirname(__DIR__, 4); return basename($d) === 'domains' ? dirname($d) : null; }
function data_dir(): string {
  static $dir = null; if ($dir !== null) return $dir;
  $env = getenv('CONTENTHUB_DATA_DIR');
  $cands = $env ? [$env] : array_filter([account_dir() !== null ? account_dir() . '/contenthub-data' : null, dirname(__DIR__, 3) . '/contenthub-data', __DIR__ . '/data']);
  foreach ($cands as $c) { if ((is_dir($c) || @mkdir($c, 0700, true)) && is_writable($c)) return $dir = $c; }
  out(['ok'=>false,'error'=>'Speicherort nicht beschreibbar'], 500); return '';
}
function team_hash(): ?string {
  $cands = array_filter([getenv('CONTENTHUB_PASSWORD_HASH_FILE') ?: null, account_dir() !== null ? account_dir() . '/videoplan-data/edit-password.hash' : null, dirname(__DIR__, 3) . '/videoplan-data/edit-password.hash']);
  foreach ($cands as $f) { if (is_file($f)) { $h = trim((string)@file_get_contents($f)); if ($h !== '') return $h; } }
  return null;
}
foreach ([data_dir() . '/config.php', __DIR__ . '/config.php'] as $cfgFile) { if (is_file($cfgFile)) { require $cfgFile; break; } }
foreach (['HUB_PASSWORD'=>'', 'ANTHROPIC_API_KEY'=>'', 'ANTHROPIC_MODEL'=>'claude-sonnet-5-5', 'IG_USER_ID'=>'', 'IG_ACCESS_TOKEN'=>'', 'GRAPH_VERSION'=>'v21.0', 'IG_MEDIA_LIMIT'=>50] as $k => $v) { if (!defined($k)) define($k, $v); }

session_name('gighub');
session_set_cookie_params(['lifetime'=>60*60*24*14,'path'=>'/','secure'=>!empty($_SERVER['HTTPS']),'httponly'=>true,'samesite'=>'Strict']);
session_start();

const COLLS = ['brand','meta','competitors','posts','ideas','content','results'];
define('DB', data_dir() . '/db.php');
const GUARD = "<?php http_response_code(404); exit; ?>\n";
function strip_guard(string $raw): string { return str_starts_with($raw, '<?php') ? (string)substr($raw, strpos($raw, "\n") + 1) : $raw; }

function out(array $j, int $code = 200): void { http_response_code($code); echo json_encode($j, JSON_UNESCAPED_UNICODE); exit; }
function body(): array { $b = json_decode(file_get_contents('php://input') ?: '', true); return is_array($b) ? $b : []; }
function authed(): bool { return !empty($_SESSION['gig_ok']); }
function need_auth(): void { if (!authed()) out(['ok'=>false,'error'=>'Nicht angemeldet','code'=>'auth'], 401); }
function same_origin(): void {
  $o = $_SERVER['HTTP_ORIGIN'] ?? '';
  if ($o !== '' && parse_url($o, PHP_URL_HOST) !== ($_SERVER['HTTP_HOST'] ? explode(':', $_SERVER['HTTP_HOST'])[0] : '')) out(['ok'=>false,'error'=>'Ungültige Herkunft'], 403);
}
function db_read(): array {
  if (!is_file(DB)) return array_fill_keys(COLLS, []);
  $d = json_decode(strip_guard((string)file_get_contents(DB)), true);
  return is_array($d) ? $d + array_fill_keys(COLLS, []) : array_fill_keys(COLLS, []);
}
function db_update(callable $fn) {
  $fh = fopen(DB, 'c+'); if (!$fh) out(['ok'=>false,'error'=>'data/ ist nicht beschreibbar'], 500);
  flock($fh, LOCK_EX);
  $raw = strip_guard((string)stream_get_contents($fh)); $d = json_decode($raw ?: '', true); if (!is_array($d)) $d = [];
  $d += array_fill_keys(COLLS, []);
  $res = $fn($d);
  ftruncate($fh, 0); rewind($fh); fwrite($fh, GUARD . json_encode($d, JSON_UNESCAPED_UNICODE)); fflush($fh);
  flock($fh, LOCK_UN); fclose($fh);
  return $res;
}
function valid_id(string $id): bool { return (bool)preg_match('/^[A-Za-z0-9_.\-]{1,120}$/', $id); }
function http_json(string $url, ?array $post = null, array $headers = []): array {
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>120, CURLOPT_HTTPHEADER=>$headers]);
  if ($post !== null) { curl_setopt($ch, CURLOPT_POST, true); curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($post, JSON_UNESCAPED_UNICODE)); }
  $r = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); $err = curl_error($ch); curl_close($ch);
  if ($r === false) return [0, ['error'=>['message'=>$err]]];
  $j = json_decode($r, true); return [$code, is_array($j) ? $j : []];
}

$action = $_GET['action'] ?? '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') same_origin();

switch ($action) {

case 'login': {
  $p = (string)(body()['password'] ?? '');
  usleep(400000);
  $okPw = HUB_PASSWORD !== '' ? hash_equals(HUB_PASSWORD, $p) : (($h = team_hash()) !== null && $p !== '' && password_verify($p, $h));
  if (!$okPw) out(['ok'=>false,'error'=>'Passwort falsch'], 403);
  session_regenerate_id(true); $_SESSION['gig_ok'] = true; out(['ok'=>true]);
}

case 'logout': { $_SESSION = []; session_destroy(); out(['ok'=>true]); }

case 'me': {
  need_auth();
  out(['ok'=>true, 'ai'=>ANTHROPIC_API_KEY !== '', 'ig'=>IG_USER_ID !== '' && IG_ACCESS_TOKEN !== '']);
}

case 'data': { need_auth(); out(['ok'=>true, 'data'=>db_read()]); }

case 'set': {
  need_auth(); $b = body();
  $c = (string)($b['coll'] ?? ''); $id = (string)($b['id'] ?? ''); $data = $b['data'] ?? null;
  if (!in_array($c, COLLS, true) || !valid_id($id) || !is_array($data)) out(['ok'=>false,'error'=>'Ungültige Daten'], 400);
  unset($data['id']);
  db_update(function (&$d) use ($c, $id, $data) { $d[$c][$id] = $data; });
  out(['ok'=>true]);
}

case 'delete': {
  need_auth(); $b = body();
  $c = (string)($b['coll'] ?? ''); $id = (string)($b['id'] ?? '');
  if (!in_array($c, COLLS, true) || !valid_id($id)) out(['ok'=>false,'error'=>'Ungültige Daten'], 400);
  db_update(function (&$d) use ($c, $id) { unset($d[$c][$id]); });
  out(['ok'=>true]);
}

case 'import': {
  need_auth(); $src = body()['data'] ?? null;
  if (!is_array($src)) out(['ok'=>false,'error'=>'Keine Daten in der Datei'], 400);
  $n = db_update(function (&$d) use ($src) {
    $count = 0;
    foreach (COLLS as $c) {
      if (!isset($src[$c]) || !is_array($src[$c])) continue;
      $d[$c] = [];
      foreach ($src[$c] as $k => $v) {
        if (!is_array($v)) continue;
        $id = (string)($v['id'] ?? $k); unset($v['id']);
        if (!valid_id($id)) continue;
        $d[$c][$id] = $v; $count++;
      }
    }
    return $count;
  });
  out(['ok'=>true, 'message'=>"Import abgeschlossen: $n Einträge übernommen."]);
}

case 'upload': {
  need_auth();
  $f = $_FILES['file'] ?? null;
  if (!$f || $f['error'] !== UPLOAD_ERR_OK) out(['ok'=>false,'error'=>'Upload fehlgeschlagen'], 400);
  if ($f['size'] > 8 * 1024 * 1024) out(['ok'=>false,'error'=>'Datei größer als 8 MB'], 400);
  $type = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
  $ext = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif'][$type] ?? null;
  if (!$ext) out(['ok'=>false,'error'=>'Nur JPG, PNG, WebP oder GIF'], 400);
  $name = bin2hex(random_bytes(10)) . '.' . $ext;
  if (!is_dir(__DIR__ . '/uploads')) @mkdir(__DIR__ . '/uploads', 0755, true);
  if (!move_uploaded_file($f['tmp_name'], __DIR__ . '/uploads/' . $name)) out(['ok'=>false,'error'=>'uploads/ ist nicht beschreibbar'], 500);
  out(['ok'=>true, 'url'=>'uploads/' . $name]);
}

case 'ai': {
  need_auth();
  if (ANTHROPIC_API_KEY === '') out(['ok'=>false,'error'=>'Kein API-Schlüssel hinterlegt','code'=>'sampling_disabled'], 400);
  $msgs = body()['messages'] ?? null;
  if (!is_array($msgs) || !$msgs) out(['ok'=>false,'error'=>'Leere Anfrage'], 400);
  $clean = [];
  foreach ($msgs as $m) {
    $role = ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
    $content = is_string($m['content'] ?? null) ? $m['content'] : json_encode($m['content'] ?? '', JSON_UNESCAPED_UNICODE);
    if ($clean && end($clean)['role'] === $role) { $clean[count($clean)-1]['content'] .= "\n\n" . $content; continue; }
    $clean[] = ['role'=>$role, 'content'=>$content];
  }
  if ($clean[0]['role'] !== 'user') array_unshift($clean, ['role'=>'user','content'=>'Hallo']);
  [$code, $j] = http_json('https://api.anthropic.com/v1/messages', [
    'model'=>ANTHROPIC_MODEL, 'max_tokens'=>4096,
    'system'=>'Antworte ausschließlich mit einem einzigen gültigen JSON-Objekt, ohne Text davor oder danach und ohne Markdown.',
    'messages'=>$clean,
  ], ['Content-Type: application/json', 'x-api-key: ' . ANTHROPIC_API_KEY, 'anthropic-version: 2023-06-01']);
  if ($code === 429) out(['ok'=>false,'error'=>'Zu viele Anfragen','code'=>'rate_limited'], 429);
  if ($code !== 200) out(['ok'=>false,'error'=>'KI-Fehler: ' . ($j['error']['message'] ?? $code)], 502);
  $text = '';
  foreach ($j['content'] ?? [] as $part) if (($part['type'] ?? '') === 'text') $text .= $part['text'];
  $a = strpos($text, '{'); $b = strrpos($text, '}');
  $res = ($a !== false && $b !== false) ? json_decode(substr($text, $a, $b - $a + 1), true) : null;
  if (!is_array($res)) out(['ok'=>false,'error'=>'Die KI-Antwort war kein gültiges JSON'], 502);
  out(['ok'=>true, 'result'=>$res]);
}

case 'ig_refresh': {
  need_auth();
  if (IG_USER_ID === '' || IG_ACCESS_TOKEN === '') out(['ok'=>false,'error'=>'Instagram-Zugang ist in config.php nicht eingerichtet'], 400);
  set_time_limit(300);
  $today = date('Y-m-d'); $report = []; $errors = [];
  $d0 = db_read();
  $fetched = [];
  foreach ($d0['competitors'] as $cid => $c) {
    $h = strtolower(ltrim(trim((string)($c['handle'] ?? '')), '@'));
    if ($h === '' || !preg_match('/^[a-z0-9._]{1,30}$/', $h)) continue;
    $fields = 'business_discovery.username(' . $h . '){followers_count,follows_count,media_count,biography,'
            . 'media.limit(' . IG_MEDIA_LIMIT . '){caption,like_count,comments_count,media_type,media_product_type,permalink,timestamp}}';
    $url = 'https://graph.facebook.com/' . GRAPH_VERSION . '/' . rawurlencode(IG_USER_ID) . '?fields=' . rawurlencode($fields) . '&access_token=' . rawurlencode(IG_ACCESS_TOKEN);
    [$code, $j] = http_json($url);
    if ($code !== 200 || empty($j['business_discovery'])) { $errors[] = '@' . $h . ': ' . ($j['error']['message'] ?? 'kein Business- oder Creator-Account'); continue; }
    $fetched[$cid] = [$h, $j['business_discovery']];
  }
  $result = db_update(function (&$d) use ($fetched, $today) {
    $rep = [];
    foreach ($fetched as $cid => [$h, $bd]) {
      if (!isset($d['competitors'][$cid])) continue;
      $c = &$d['competitors'][$cid];
      $fol = (int)($bd['followers_count'] ?? 0);
      if ($fol) $c['followers'] = $fol;
      if (isset($bd['follows_count'])) $c['following'] = (int)$bd['follows_count'];
      if (isset($bd['media_count'])) $c['postsCount'] = (int)$bd['media_count'];
      if (!empty($bd['biography'])) $c['bio'] = (string)$bd['biography'];
      unset($c);
      // vorhandene Posts dieses Accounts nach Shortcode indizieren
      $byCode = [];
      foreach ($d['posts'] as $pid => $p) {
        if (strtolower(ltrim((string)($p['account'] ?? ''), '@')) !== $h) continue;
        if (preg_match('~/(?:p|reel)/([A-Za-z0-9_\-]+)~', (string)($p['url'] ?? ''), $m)) $byCode[$m[1]] = $pid;
      }
      $upd = 0; $new = 0;
      foreach ($bd['media']['data'] ?? [] as $m) {
        if (!preg_match('~/(?:p|reel)/([A-Za-z0-9_\-]+)~', (string)($m['permalink'] ?? ''), $mm)) continue;
        $code = $mm[1];
        $likes = (int)($m['like_count'] ?? 0); $com = (int)($m['comments_count'] ?? 0);
        if (isset($byCode[$code])) {
          $p = &$d['posts'][$byCode[$code]];
          $p['likes'] = $likes; $p['comments'] = $com; $p['captured'] = $today; if ($fol) $p['followers'] = $fol;
          unset($p); $upd++; continue;
        }
        $fmt = ($m['media_type'] ?? '') === 'CAROUSEL_ALBUM' ? 'Carousel' : ((($m['media_product_type'] ?? '') === 'REELS' || ($m['media_type'] ?? '') === 'VIDEO') ? 'Reel' : 'Post');
        // nur aufnehmen, wenn der Post in die Top 15 seines Formats käme
        $scores = [];
        foreach ($d['posts'] as $p) if (strtolower(ltrim((string)($p['account'] ?? ''), '@')) === $h && ($p['format'] ?? '') === $fmt) $scores[] = (int)($p['likes'] ?? 0) + (int)($p['comments'] ?? 0);
        rsort($scores);
        if (count($scores) >= 15 && $likes + $com <= $scores[14]) continue;
        $cap = trim((string)($m['caption'] ?? ''));
        $first = $cap === '' ? 'Neuer ' . $fmt : mb_substr(strtok($cap, "\n"), 0, 110);
        $d['posts']['api-' . $code] = [
          'account'=>$h, 'format'=>$fmt, 'topic'=>$first, 'likes'=>$likes, 'comments'=>$com, 'followers'=>$fol,
          'posted'=>substr((string)($m['timestamp'] ?? ''), 0, 10), 'captured'=>$today, 'pinned'=>'No', 'kind'=>'Content',
          'url'=>(string)$m['permalink'], 'notes'=>'Automatisch über die Instagram-API ergänzt. Bitte Thema und Einordnung prüfen.',
        ];
        $new++;
      }
      $d['competitors'][$cid]['analysed'] = $today;
      $rep[] = '@' . $h . ': ' . $upd . ' aktualisiert, ' . $new . ' neu';
    }
    return $rep;
  });
  $msg = $result ? 'Instagram aktualisiert. ' . implode(' · ', $result) : 'Keine Daten aktualisiert.';
  if ($errors) $msg .= ' Nicht abrufbar: ' . implode(' · ', $errors);
  out(['ok'=>true, 'message'=>$msg]);
}

default: out(['ok'=>false,'error'=>'Unbekannte Aktion'], 404);
}
