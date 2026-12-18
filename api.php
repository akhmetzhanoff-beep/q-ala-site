<?php
// JUZ140 API: регистрация, вход, заказы, «Я оплатил», подтверждение оплат, рефералы, события.
// Данные лежат вне папки сайта (j140_data). Пароли не хранятся в открытом виде.
declare(strict_types=1);
date_default_timezone_set('Asia/Almaty');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

const PLANS = [
  'start' => ['days' => 31,  'sum' => 5160,  'old' => 12900, 'ru' => 'START · 1 месяц'],
  'pro'   => ['days' => 183, 'sum' => 9960,  'old' => 24900, 'ru' => 'PRO · 6 месяцев'],
  'max'   => ['days' => 365, 'sum' => 19960, 'old' => 49900, 'ru' => 'MAX · 12 месяцев'],
];
// Подарки пригласившему за оплаченные покупки друзей: число покупок => [тариф, дней].
// Подарки за друзей-покупателей. Купивший всегда получает больше. '' = продление своего тарифа.
const REWARDS_FREE = [1 => ['start', 31], 2 => ['start', 31], 3 => ['pro', 31]];
const REWARDS_BUYER = [1 => ['', 31], 2 => ['', 62], 3 => ['max', 365]];
const FRIEND_BONUS_DAYS = 14;
const MAX_DEVICES = 2;

function jdir(): string {
  // Данные кладём рядом с папкой httpdocs, то есть вне сайта. Если её нет, на уровень выше папки сайта.
  $d = __DIR__; while (basename($d) !== 'httpdocs' && dirname($d) !== $d) $d = dirname($d);
  $base = basename($d) === 'httpdocs' ? dirname($d) : dirname(__DIR__);
  $a = $base . '/j140_data';
  if (!is_dir($a)) @mkdir($a, 0750);
  if (is_dir($a) && !file_exists($a . '/.htaccess')) @file_put_contents($a . '/.htaccess', "Require all denied\nDeny from all\n");
  if (is_dir($a) && is_writable($a)) return $a;
  $b = __DIR__ . '/_jd';
  if (!is_dir($b)) @mkdir($b, 0750);
  if (!file_exists($b . '/.htaccess')) @file_put_contents($b . '/.htaccess', "Require all denied\nDeny from all\n");
  return $b;
}
function cfg(): array {
  static $c = null; if ($c) return $c;
  $f = jdir() . '/config.json';
  $c = is_readable($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
  $ch = false;
  foreach (['secret' => 32, 'admin_key' => 18, 'ads_key' => 20] as $k => $n) if (empty($c[$k])) { $c[$k] = bin2hex(random_bytes($n)); $ch = true; }
  if (!isset($c['ntfy'])) { $c['ntfy'] = 'juz140-pay-' . bin2hex(random_bytes(6)); $ch = true; }
  foreach (['notify_email' => '', 'kaspi_url' => 'https://pay.kaspi.kz/pay/0ygfmtdw', 'admin_url' => ''] as $k => $v) if (!isset($c[$k])) { $c[$k] = $v; $ch = true; }
  if ($ch) { file_put_contents($f, json_encode($c, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); @chmod($f, 0600); }
  return $c;
}
function out($d, int $code = 200): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $e, int $code = 400): void { out(['ok' => false, 'error' => $e], $code); }
function inp(): array {
  static $d = null; if ($d !== null) return $d;
  $raw = (string)file_get_contents('php://input', false, null, 0, 65536);
  $j = json_decode($raw, true);
  $d = array_merge($_GET, is_array($j) ? $j : $_POST);
  return $d;
}
function s($v, int $n = 80): string { return mb_substr(trim(preg_replace('/[\x00-\x1F<>]/u', '', (string)$v)), 0, $n); }
function phone($x): string {
  $d = preg_replace('/\D/', '', (string)$x);
  if (strlen($d) === 11 && ($d[0] === '8' || $d[0] === '7')) $d = '7' . substr($d, 1);
  if (strlen($d) === 10) $d = '7' . $d;
  return (strlen($d) === 11 && $d[0] === '7') ? $d : '';
}

// ---------- хранилище: один JSON с блокировкой ----------
function db_tx(callable $fn) {
  $f = jdir() . '/db.json';
  $h = fopen($f, 'c+'); if (!$h) fail('storage', 500);
  flock($h, LOCK_EX);
  $db = json_decode((string)stream_get_contents($h), true) ?: [];
  $db += ['users' => [], 'phones' => [], 'codes' => [], 'orders' => [], 'seq' => 0, 'fails' => []];
  $before = json_encode($db);
  try { $res = $fn($db); }
  catch (Throwable $e) { flock($h, LOCK_UN); fclose($h); throw $e; }
  $after = json_encode($db, JSON_UNESCAPED_UNICODE);
  if ($after !== $before) {
    @copy($f, $f . '.bak');
    ftruncate($h, 0); rewind($h); fwrite($h, $after); fflush($h);
  }
  flock($h, LOCK_UN); fclose($h);
  return $res;
}
function db_read(): array {
  $f = jdir() . '/db.json';
  $db = is_readable($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
  return $db + ['users' => [], 'phones' => [], 'codes' => [], 'orders' => [], 'seq' => 0];
}

// ---------- токены ----------
function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function tok_make(string $uid, string $dev): string {
  $p = $uid . '.' . $dev . '.' . time();
  return b64u($p) . '.' . b64u(hash_hmac('sha256', $p, cfg()['secret'], true));
}
function tok_read(string $t): ?array {
  $x = explode('.', $t); if (count($x) !== 2) return null;
  $p = base64_decode(strtr($x[0], '-_', '+/')); if (!$p) return null;
  if (!hash_equals(b64u(hash_hmac('sha256', $p, cfg()['secret'], true)), $x[1])) return null;
  $q = explode('.', $p); if (count($q) !== 3) return null;
  return ['uid' => $q[0], 'dev' => $q[1]];
}
function auth(array &$db): array {
  $t = tok_read((string)(inp()['tok'] ?? ''));
  if (!$t || empty($db['users'][$t['uid']])) fail('auth', 401);
  $u = $db['users'][$t['uid']];
  if (!in_array($t['dev'], $u['devices'] ?? [], true)) fail('device', 401);
  return $t;
}
function newcode(array $db): string {
  $al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  do { $c = ''; for ($i = 0; $i < 6; $i++) $c .= $al[random_int(0, strlen($al) - 1)]; } while (isset($db['codes'][$c]));
  return $c;
}
function access(array $u): array {
  $until = (int)($u['until'] ?? 0);
  return ['active' => $until > time(), 'plan' => $until > time() ? ($u['plan'] ?? '') : '', 'until' => $until ? date('d.m.Y', $until) : ''];
}
function pub(array $db, string $uid): array {
  $u = $db['users'][$uid];
  $ord = null;
  foreach (array_reverse($u['orders'] ?? []) as $no) { $o = $db['orders'][$no] ?? null; if ($o && in_array($o['st'], ['new', 'check'], true)) { $ord = ['no' => $no, 'plan' => $o['plan'], 'sum' => $o['sum'], 'st' => $o['st']]; break; } }
  $paidRefs = (int)($u['paid_refs'] ?? 0);
  return [
    'name' => $u['name'], 'phone' => '+' . $u['phone'], 'email' => $u['email'] ?? '', 'code' => $u['code'],
    'goal' => $u['goal'] ?? 0, 'pair' => $u['pair'] ?? '', 'lang' => $u['lang'] ?? 'ru',
    'access' => access($u), 'order' => $ord, 'results' => array_slice($u['results'] ?? [], -10),
    'refs' => ['joined' => (int)($u['ref_joined'] ?? 0), 'paid' => $paidRefs], 'buyer' => !empty($u['bought']), 'bonus' => !empty($u['ref']),
    'progress' => $u['progress'] ?? (object)[],
  ];
}
function notify(string $title, string $msg, string $click = ''): void {
  $c = cfg(); if (empty($c['ntfy'])) return;
  $hdr = "Content-Type: application/json\r\n";
  $body = ['topic' => $c['ntfy'], 'title' => $title, 'message' => $msg, 'tags' => ['moneybag'], 'priority' => 4];
  if ($click !== '') $body['click'] = $click;
  if (!empty($c['notify_email'])) {
    $h = "From: JUZ140 <noreply@juz140-edu.kz>\r\nContent-Type: text/plain; charset=utf-8\r\n";
    @mail($c['notify_email'], '=?UTF-8?B?' . base64_encode($title) . '?=', $msg . ($click !== '' ? "\n\n" . $click : ''), $h);
  }
  @file_get_contents('https://ntfy.sh/', false, stream_context_create(['http' => ['method' => 'POST', 'timeout' => 5, 'ignore_errors' => true, 'header' => $hdr, 'content' => json_encode($body, JSON_UNESCAPED_UNICODE)]]));
}
function grant(array &$u, string $plan, int $days): void {
  $base = max(time(), (int)($u['until'] ?? 0));
  $u['until'] = $base + $days * 86400;
  $rank = ['start' => 1, 'pro' => 2, 'max' => 3];
  if (($rank[$plan] ?? 0) >= ($rank[$u['plan'] ?? ''] ?? 0) || (int)($u['until'] ?? 0) <= time()) $u['plan'] = $plan;
}
// Пришёл из Google Ads: метка gclid (src = google_ads) или utm_source = google / google_ads / googleads.
function is_ads_src(string $src): bool { return (bool)preg_match('/^google[ _-]?ads(\||$)|^google\|/i', $src) || $src === 'google'; }
function log_ev(string $e, array $extra = []): void {
  $r = ['t' => time(), 'e' => $e] + $extra;
  @file_put_contents(jdir() . '/events.jsonl', json_encode($r, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
}

// ---------- маршруты ----------
$in = inp();
$a = (string)($in['a'] ?? '');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') exit;

if ($a === 'cfg') {
  out(['ok' => true, 'plans' => PLANS, 'kaspi' => cfg()['kaspi_url'], 'rewards' => ['free' => REWARDS_FREE, 'buyer' => REWARDS_BUYER], 'bonus' => FRIEND_BONUS_DAYS]);
}

if ($a === 'ev') {
  $ok = ['pv', 'test_start', 'test_q', 'test_finish', 'wa', 'prices', 'reg_open', 'reg', 'order', 'paid_click', 'train', 'ref_open', 'save'];
  $e = (string)($in['e'] ?? '');
  if (!in_array($e, $ok, true)) out(['ok' => true]);
  $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
  if (preg_match('~bot|crawl|spider|Google-|AdsBot|Lighthouse|HeadlessChrome|facebookexternalhit|WhatsApp/|TelegramBot~i', $ua)) out(['ok' => true]);
  $r = ['vid' => s($in['vid'] ?? '', 40), 'v' => s($in['v'] ?? '', 60), 'lang' => ($in['lang'] ?? '') === 'kk' ? 'kk' : 'ru'];
  if ($e === 'pv') {
    foreach (['src', 'med', 'cmp', 'term', 'ref', 'rc', 'role'] as $k) if (!empty($in[$k])) $r[$k] = s($in[$k], 100);
    $r['gclid'] = !empty($in['gclid']) ? 1 : 0;
    $r['dev'] = preg_match('~iPad|Tablet~i', $ua) ? 'tab' : (preg_match('~Mobi|Android|iPhone~i', $ua) ? 'mob' : 'pc');
  }
  log_ev($e, $r);
  out(['ok' => true]);
}

if ($a === 'reg') {
  $name = s($in['name'] ?? '', 60); $ph = phone($in['phone'] ?? ''); $em = s($in['email'] ?? '', 80); $pin = (string)($in['pin'] ?? '');
  $dev = preg_replace('/[^a-z0-9]/i', '', s($in['dev'] ?? '', 40));
  if (mb_strlen($name) < 2) fail('name');
  if (!$ph) fail('phone');
  if ($em !== '' && !filter_var($em, FILTER_VALIDATE_EMAIL)) fail('email');
  if (!preg_match('/^\d{4,8}$/', $pin)) fail('pin');
  if (strlen($dev) < 8) fail('dev');
  if (empty($in['agree'])) fail('agree');
  $res = db_tx(function (&$db) use ($name, $ph, $em, $pin, $dev, $in) {
    if (isset($db['phones'][$ph])) return ['error' => 'exists'];
    $uid = 'u' . bin2hex(random_bytes(6));
    $code = newcode($db);
    $ref = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string)($in['ref'] ?? '')));
    $refUid = ($ref !== '' && isset($db['codes'][$ref])) ? $db['codes'][$ref] : '';
    $u = ['id' => $uid, 'name' => $name, 'phone' => $ph, 'email' => $em, 'pin' => password_hash($pin, PASSWORD_DEFAULT),
      'code' => $code, 'created' => time(), 'devices' => [$dev], 'lang' => ($in['lang'] ?? '') === 'kk' ? 'kk' : 'ru',
      'role' => ($in['role'] ?? '') === 'parent' ? 'parent' : 'student', 'src' => s($in['src'] ?? '', 100), 'results' => []];
    if ($refUid) { $u['ref'] = $refUid; $db['users'][$refUid]['ref_joined'] = (int)($db['users'][$refUid]['ref_joined'] ?? 0) + 1; }
    if (!empty($in['result']) && is_array($in['result'])) $u['results'][] = clean_result($in['result']);
    if (!empty($in['pair'])) $u['pair'] = s($in['pair'], 20);
    $db['users'][$uid] = $u; $db['phones'][$ph] = $uid; $db['codes'][$code] = $uid;
    return ['uid' => $uid, 'dev' => $dev];
  });
  if (!empty($res['error'])) fail($res['error']);
  log_ev('reg', ['v' => !empty($in['ref']) ? 'ref' : '']);
  $db = db_read();
  out(['ok' => true, 'tok' => tok_make($res['uid'], $res['dev']), 'me' => pub($db, $res['uid'])]);
}

function clean_result($r): array {
  $o = ['t' => time(), 'kind' => s($r['kind'] ?? 'super', 12), 'ok' => (int)($r['ok'] ?? 0), 'n' => (int)($r['n'] ?? 0), 'pts' => (int)($r['pts'] ?? 0), 'pair' => s($r['pair'] ?? '', 20)];
  $o['weak'] = array_slice(array_map(fn($x) => s($x, 12), (array)($r['weak'] ?? [])), 0, 6);
  $o['strong'] = array_slice(array_map(fn($x) => s($x, 12), (array)($r['strong'] ?? [])), 0, 6);
  return $o;
}

if ($a === 'login') {
  $ph = phone($in['phone'] ?? ''); $pin = (string)($in['pin'] ?? '');
  $dev = preg_replace('/[^a-z0-9]/i', '', s($in['dev'] ?? '', 40));
  if (!$ph || strlen($dev) < 8) fail('phone');
  $res = db_tx(function (&$db) use ($ph, $pin, $dev) {
    $f = $db['fails'][$ph] ?? ['n' => 0, 't' => 0];
    if ($f['n'] >= 5 && $f['t'] > time() - 900) return ['error' => 'wait'];
    $uid = $db['phones'][$ph] ?? '';
    if (!$uid || !password_verify($pin, $db['users'][$uid]['pin'])) {
      $db['fails'][$ph] = ['n' => ($f['t'] > time() - 900 ? $f['n'] : 0) + 1, 't' => time()];
      return ['error' => 'wrong'];
    }
    unset($db['fails'][$ph]);
    $d = $db['users'][$uid]['devices'] ?? [];
    $d = array_values(array_filter($d, fn($x) => $x !== $dev)); $d[] = $dev;
    $db['users'][$uid]['devices'] = array_slice($d, -MAX_DEVICES);
    return ['uid' => $uid];
  });
  if (!empty($res['error'])) fail($res['error']);
  $db = db_read();
  out(['ok' => true, 'tok' => tok_make($res['uid'], $dev), 'me' => pub($db, $res['uid'])]);
}

if ($a === 'ref') { // данные о пригласившем для страницы приглашения
  $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string)($in['c'] ?? '')));
  $db = db_read(); $uid = $db['codes'][$c] ?? '';
  if (!$uid) out(['ok' => false]);
  $n = $db['users'][$uid]['name'];
  out(['ok' => true, 'name' => mb_substr(explode(' ', $n)[0], 0, 20)]);
}

if (in_array($a, ['me', 'save', 'order', 'paid', 'logout'], true)) {
  $r = db_tx(function (&$db) use ($a, $in) {
    $t = auth($db); $uid = $t['uid']; $u = &$db['users'][$uid];
    if ($a === 'logout') { $u['devices'] = array_values(array_filter($u['devices'], fn($x) => $x !== $t['dev'])); return ['uid' => $uid, 'out' => 1]; }
    if ($a === 'save') {
      if (!empty($in['result']) && is_array($in['result'])) { $u['results'][] = clean_result($in['result']); $u['results'] = array_slice($u['results'], -30); }
      if (isset($in['goal'])) $u['goal'] = max(0, min(140, (int)$in['goal']));
      if (!empty($in['pair'])) $u['pair'] = s($in['pair'], 20);
      if (isset($in['lang'])) $u['lang'] = $in['lang'] === 'kk' ? 'kk' : 'ru';
      if (!empty($in['prog']) && is_array($in['prog'])) {
        $p = $u['progress'] ?? [];
        foreach ($in['prog'] as $k => $v) { $k = s($k, 12); if ($k === '') continue; $p[$k] = ['ok' => (int)(($p[$k]['ok'] ?? 0) + (int)($v['ok'] ?? 0)), 'n' => (int)(($p[$k]['n'] ?? 0) + (int)($v['n'] ?? 0))]; }
        $u['progress'] = array_slice($p, 0, 300, true);
      }
    }
    if ($a === 'order') {
      $plan = (string)($in['plan'] ?? '');
      if (!isset(PLANS[$plan])) return ['error' => 'plan'];
      foreach ($u['orders'] ?? [] as $no) { $o = &$db['orders'][$no]; if ($o['st'] === 'new') { $o['st'] = 'cancel'; } unset($o); }
      $db['seq'] = (int)$db['seq'] + 1;
      $no = 'JUZ-' . str_pad((string)$db['seq'], 6, '0', STR_PAD_LEFT);
      $db['orders'][$no] = ['no' => $no, 'uid' => $uid, 'plan' => $plan, 'sum' => PLANS[$plan]['sum'], 'st' => 'new', 't' => time()];
      $u['orders'][] = $no;
      return ['uid' => $uid, 'ev' => ['order', $plan]];
    }
    if ($a === 'paid') {
      $no = s($in['no'] ?? '', 12); $o = &$db['orders'][$no];
      if (!$o || $o['uid'] !== $uid) return ['error' => 'order'];
      if ($o['st'] === 'new') { $o['st'] = 'check'; $o['paid_at'] = time(); $o['payer'] = s($in['payer'] ?? '', 60); return ['uid' => $uid, 'notify' => $no]; }
      unset($o);
    }
    return ['uid' => $uid];
  });
  if (!empty($r['error'])) fail($r['error']);
  if (!empty($r['out'])) out(['ok' => true]);
  if (!empty($r['ev'])) log_ev($r['ev'][0], ['v' => $r['ev'][1]]);
  $db = db_read();
  if (!empty($r['notify'])) {
    $o = $db['orders'][$r['notify']]; $u = $db['users'][$o['uid']];
    log_ev('paid_click', ['v' => $o['plan']]);
    $msg = $o['no'] . ' · ' . number_format($o['sum'], 0, ',', ' ') . ' ₸ · ' . PLANS[$o['plan']]['ru'] . "\n" . $u['name'] . ' · +' . $u['phone'] . ($o['payer'] ? "\nПлательщик в Kaspi: " . $o['payer'] : '') . "\nПроверьте Kaspi и подтвердите в админке.";
    notify('JUZ140: новая оплата', $msg, cfg()['admin_url']);
  }
  out(['ok' => true, 'me' => pub($db, $r['uid'])]);
}

// ---------- Google Ads: приёмник от скрипта в аккаунте Google Ads ----------
// Скрипт раз в час присылает расход, клики и показы кампаний JUZ140 по дням. В рекламе ничего не меняет.
if ($a === 'ads_push') {
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('method', 405);
  if (!hash_equals(cfg()['ads_key'], (string)($in['key'] ?? ''))) fail('forbidden', 403);
  $days = [];
  foreach (array_slice((array)($in['days'] ?? []), 0, 400) as $r) {
    $d = (string)($r['d'] ?? '');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) continue;
    $days[$d] = ['cost' => round(max(0, (float)($r['cost'] ?? 0)), 2), 'clicks' => max(0, (int)($r['clicks'] ?? 0)), 'impr' => max(0, (int)($r['impr'] ?? 0))];
  }
  $camps = [];
  foreach (array_slice((array)($in['camps'] ?? []), 0, 50) as $c) $camps[] = ['name' => s($c['name'] ?? '', 120), 'st' => s($c['st'] ?? '', 20), 'serving' => s($c['serving'] ?? '', 30), 'type' => s($c['type'] ?? '', 30), 'budget' => round((float)($c['budget'] ?? 0), 2)];
  $f = jdir() . '/ads.json';
  $old = is_readable($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
  $all = ($old['days'] ?? []);
  // свежие дни заменяют старые, старше 400 дней выбрасываем
  foreach ($days as $d => $v) $all[$d] = $v;
  ksort($all); $all = array_slice($all, -400, null, true);
  $rec = ['sync' => time(), 'cur' => s($in['cur'] ?? '', 5), 'tz' => s($in['tz'] ?? '', 40), 'acc' => s($in['acc'] ?? '', 20), 'match' => s($in['match'] ?? '', 40), 'camps' => $camps, 'days' => $all];
  file_put_contents($f, json_encode($rec, JSON_UNESCAPED_UNICODE), LOCK_EX); @chmod($f, 0600);
  out(['ok' => true, 'days' => count($days), 'camps' => count($camps)]);
}

// ---------- админка ----------
if (strpos($a, 'adm_') === 0) {
  if (!hash_equals(cfg()['admin_key'], (string)($in['key'] ?? ''))) fail('forbidden', 403);
  if ($a === 'adm_list') {
    $db = db_read(); $users = [];
    foreach ($db['users'] as $id => $u) {
      $users[] = ['id' => $id, 'name' => $u['name'], 'phone' => '+' . $u['phone'], 'email' => $u['email'] ?? '', 'created' => $u['created'], 'role' => $u['role'] ?? '',
        'src' => $u['src'] ?? '', 'ref' => isset($u['ref'], $db['users'][$u['ref']]) ? $db['users'][$u['ref']]['name'] : '', 'code' => $u['code'],
        'ref_joined' => (int)($u['ref_joined'] ?? 0), 'paid_refs' => (int)($u['paid_refs'] ?? 0), 'access' => access($u), 'last' => end($u['results']) ?: null, 'tests' => count($u['results'] ?? [])];
    }
    $orders = array_values($db['orders']);
    foreach ($orders as &$o) { $u = $db['users'][$o['uid']] ?? null; $o['name'] = $u['name'] ?? '—'; $o['phone'] = $u ? '+' . $u['phone'] : ''; $o['ref'] = !empty($u['ref']); } unset($o);
    usort($orders, fn($x, $y) => $y['t'] <=> $x['t']);
    out(['ok' => true, 'users' => $users, 'orders' => $orders, 'plans' => PLANS, 'ntfy' => cfg()['ntfy']]);
  }
  if ($a === 'adm_ads_key') out(['ok' => true, 'key' => cfg()['ads_key'], 'url' => 'https://' . ($_SERVER['HTTP_HOST'] ?? 'juz140-edu.kz') . '/api.php']);
  if ($a === 'adm_stats') {
    $days = max(1, min(90, (int)($in['days'] ?? 14)));
    $from = strtotime('today', time()) - ($days - 1) * 86400;
    $f = jdir() . '/events.jsonl'; $byDay = []; $src = []; $funnel = []; $seen = []; $qs = []; $lang = []; $adsPv = 0;
    if (is_readable($f)) {
      $h = fopen($f, 'r');
      while (($line = fgets($h)) !== false) {
        $r = json_decode($line, true); if (!$r || $r['t'] < $from) continue;
        $d = date('Y-m-d', $r['t']); $e = $r['e']; $vid = $r['vid'] ?? '';
        if ($e === 'test_q') { $qs[$r['v'] ?? ''] = ($qs[$r['v'] ?? ''] ?? 0) + 1; continue; }
        $k = $e . '|' . $vid . '|' . ($e === 'pv' ? $d : '');
        if ($vid !== '' && isset($seen[$k])) continue; $seen[$k] = 1;
        $byDay[$d][$e] = ($byDay[$d][$e] ?? 0) + 1;
        $funnel[$e] = ($funnel[$e] ?? 0) + 1;
        if ($e === 'pv') {
          $s = !empty($r['rc']) ? 'Реферал' : (!empty($r['gclid']) ? 'Google Ads' : (!empty($r['src']) ? $r['src'] : (!empty($r['ref']) ? parse_url($r['ref'], PHP_URL_HOST) ?: 'Ссылка' : 'Прямой')));
          $src[$s] = ($src[$s] ?? 0) + 1;
          if (!empty($r['gclid']) || is_ads_src((string)($r['src'] ?? ''))) $adsPv++;
        }
        if ($e === 'test_start') $lang[$r['lang'] ?? 'ru'] = ($lang[$r['lang'] ?? 'ru'] ?? 0) + 1;
      }
      fclose($h);
    }
    $db = db_read(); $money = 0; $paid = 0; $adsReg = 0; $adsPaid = 0; $adsMoney = 0;
    foreach ($db['orders'] as $o) if ($o['st'] === 'ok' && ($o['ok_at'] ?? 0) >= $from) {
      $money += $o['sum']; $paid++;
      if (is_ads_src((string)($db['users'][$o['uid']]['src'] ?? ''))) { $adsPaid++; $adsMoney += $o['sum']; }
    }
    foreach ($db['users'] as $u) if (($u['created'] ?? 0) >= $from && is_ads_src((string)($u['src'] ?? ''))) $adsReg++;
    $af = jdir() . '/ads.json'; $ads = is_readable($af) ? (json_decode((string)file_get_contents($af), true) ?: []) : [];
    $cost = 0; $clicks = 0; $impr = 0; $fromD = date('Y-m-d', $from);
    foreach (($ads['days'] ?? []) as $d => $v) {
      if ($d < $fromD) continue;
      $cost += $v['cost']; $clicks += $v['clicks']; $impr += $v['impr'];
      $byDay[$d]['cost'] = round(($byDay[$d]['cost'] ?? 0) + $v['cost'], 2); $byDay[$d]['clk'] = ($byDay[$d]['clk'] ?? 0) + $v['clicks'];
    }
    ksort($byDay); arsort($src); ksort($qs, SORT_NATURAL);
    $adsOut = ['sync' => $ads['sync'] ?? 0, 'cur' => $ads['cur'] ?? '', 'acc' => $ads['acc'] ?? '', 'match' => $ads['match'] ?? '', 'camps' => $ads['camps'] ?? [],
      'cost' => round($cost, 2), 'clicks' => $clicks, 'impr' => $impr, 'pv' => $adsPv, 'reg' => $adsReg, 'paid' => $adsPaid, 'money' => $adsMoney];
    out(['ok' => true, 'days' => $byDay, 'src' => $src, 'funnel' => $funnel, 'money' => $money, 'paid' => $paid, 'qs' => $qs, 'lang' => $lang, 'ads' => $adsOut]);
  }
  if (in_array($a, ['adm_ok', 'adm_no', 'adm_grant', 'adm_reset'], true)) {
    $r = db_tx(function (&$db) use ($a, $in) {
      if ($a === 'adm_ok' || $a === 'adm_no') {
        $no = s($in['no'] ?? '', 12); if (empty($db['orders'][$no])) return ['error' => 'order'];
        $o = &$db['orders'][$no];
        if ($a === 'adm_no') { $o['st'] = 'no'; $o['no_at'] = time(); return ['ok' => 1]; }
        if ($o['st'] === 'ok') return ['ok' => 1];
        $o['st'] = 'ok'; $o['ok_at'] = time();
        $u = &$db['users'][$o['uid']];
        $first = empty($u['bought']);
        grant($u, $o['plan'], PLANS[$o['plan']]['days']);
        $u['bought'] = (int)($u['bought'] ?? 0) + 1;
        $msg = ['ev' => ['paid', $o['plan']]];
        if ($first && !empty($u['ref']) && isset($db['users'][$u['ref']])) {
          grant($u, $o['plan'], FRIEND_BONUS_DAYS);
          $rf = &$db['users'][$u['ref']];
          $rf['paid_refs'] = (int)($rf['paid_refs'] ?? 0) + 1;
          $lv = $rf['paid_refs'];
          $buyer = !empty($rf['bought']); $tbl = $buyer ? REWARDS_BUYER : REWARDS_FREE;
          if (isset($tbl[$lv])) { $gp = $tbl[$lv][0] !== '' ? $tbl[$lv][0] : (($rf['plan'] ?? '') ?: 'start'); grant($rf, $gp, $tbl[$lv][1]); $rf['gifts'][] = ['lv' => $lv, 'p' => $gp, 'buyer' => $buyer, 't' => time()]; }
        }
        return $msg;
      }
      $uid = s($in['uid'] ?? '', 20); if (empty($db['users'][$uid])) return ['error' => 'user'];
      if ($a === 'adm_grant') { $p = (string)($in['plan'] ?? 'start'); if (!isset(PLANS[$p])) return ['error' => 'plan']; grant($db['users'][$uid], $p, (int)($in['days'] ?? PLANS[$p]['days'])); }
      if ($a === 'adm_reset') { $db['users'][$uid]['devices'] = []; }
      return ['ok' => 1];
    });
    if (!empty($r['error'])) fail($r['error']);
    if (!empty($r['ev'])) log_ev($r['ev'][0], ['v' => $r['ev'][1]]);
    out(['ok' => true]);
  }
}
fail('unknown', 404);
