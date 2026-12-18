<?php
// JUZ140 · Google Ads: приёмник данных от скрипта в аккаунте Google Ads и сводка расходов для админки.
// Скрипт раз в час присылает расход, клики и показы кампаний JUZ140 по дням. В рекламе ничего не меняет.
// Файл отдельный от api.php: данные в j140_data/ads.json, ключ скрипта в j140_data/ads_key.json.
declare(strict_types=1);
date_default_timezone_set('Asia/Almaty');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function ad_dir(): string {
  $d = __DIR__; while (basename($d) !== 'httpdocs' && dirname($d) !== $d) $d = dirname($d);
  $base = basename($d) === 'httpdocs' ? dirname($d) : dirname(__DIR__);
  $a = $base . '/j140_data';
  return is_dir($a) ? $a : __DIR__ . '/_jd';
}
function ad_out($d, int $code = 200): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function ad_s($v, int $n = 80): string { return mb_substr(trim(preg_replace('/[\x00-\x1F<>]/u', '', (string)$v)), 0, $n); }
function ad_json(string $f): array { return is_readable($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; }
function ad_key(): string {
  $f = ad_dir() . '/ads_key.json'; $k = ad_json($f);
  if (empty($k['key'])) { $k = ['key' => bin2hex(random_bytes(20)), 't' => time()]; file_put_contents($f, json_encode($k), LOCK_EX); @chmod($f, 0600); }
  return $k['key'];
}
// Пришёл из Google Ads: метка gclid при первом заходе (src = google_ads) или utm_source = google / google_ads.
function ad_is_src(string $src): bool { return (bool)preg_match('/^google([ _-]?ads)?(\||$)/i', $src); }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') ad_out(['ok' => false, 'error' => 'method'], 405);
$raw = (string)file_get_contents('php://input', false, null, 0, 262144);
$in = json_decode($raw, true); if (!is_array($in)) $in = $_POST;
$a = (string)($in['a'] ?? '');

if ($a === 'push') {
  if (!hash_equals(ad_key(), (string)($in['key'] ?? ''))) ad_out(['ok' => false, 'error' => 'forbidden'], 403);
  $days = [];
  foreach (array_slice((array)($in['days'] ?? []), 0, 400) as $r) {
    $d = (string)($r['d'] ?? '');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) continue;
    $days[$d] = ['cost' => round(max(0, (float)($r['cost'] ?? 0)), 2), 'clicks' => max(0, (int)($r['clicks'] ?? 0)), 'impr' => max(0, (int)($r['impr'] ?? 0))];
  }
  $camps = [];
  foreach (array_slice((array)($in['camps'] ?? []), 0, 50) as $c) $camps[] = ['name' => ad_s($c['name'] ?? '', 120), 'st' => ad_s($c['st'] ?? '', 20), 'serving' => ad_s($c['serving'] ?? '', 30), 'type' => ad_s($c['type'] ?? '', 30), 'budget' => round((float)($c['budget'] ?? 0), 2)];
  $f = ad_dir() . '/ads.json'; $old = ad_json($f); $all = $old['days'] ?? [];
  foreach ($days as $d => $v) $all[$d] = $v; // свежие цифры заменяют старые
  ksort($all); $all = array_slice($all, -400, null, true);
  $rec = ['sync' => time(), 'cur' => ad_s($in['cur'] ?? '', 5), 'tz' => ad_s($in['tz'] ?? '', 40), 'acc' => ad_s($in['acc'] ?? '', 20), 'camps' => $camps, 'days' => $all];
  file_put_contents($f, json_encode($rec, JSON_UNESCAPED_UNICODE), LOCK_EX); @chmod($f, 0600);
  ad_out(['ok' => true, 'days' => count($days), 'camps' => count($camps)]);
}

// ниже только для админки: тот же ключ, что у админки сайта
$cfg = ad_json(ad_dir() . '/config.json');
if (empty($cfg['admin_key']) || !hash_equals((string)$cfg['admin_key'], (string)($in['key'] ?? ''))) ad_out(['ok' => false, 'error' => 'forbidden'], 403);

if ($a === 'script') ad_out(['ok' => true, 'key' => ad_key(), 'url' => 'https://' . ($_SERVER['HTTP_HOST'] ?? 'juz140-edu.kz') . '/ads.php']);

if ($a === 'stats') {
  $ndays = max(1, min(90, (int)($in['days'] ?? 7)));
  $from = strtotime('today') - ($ndays - 1) * 86400; $fromD = date('Y-m-d', $from);
  $ads = ad_json(ad_dir() . '/ads.json');
  $cost = 0; $clicks = 0; $impr = 0; $byDay = [];
  foreach (($ads['days'] ?? []) as $d => $v) {
    if ($d < $fromD) continue;
    $cost += $v['cost']; $clicks += $v['clicks']; $impr += $v['impr'];
    $byDay[$d] = ['cost' => $v['cost'], 'clicks' => $v['clicks'], 'impr' => $v['impr'], 'pv' => 0, 'reg' => 0, 'paid' => 0];
  }
  // посетители с рекламы: уникальные устройства, у которых был заход с меткой gclid или utm google
  $vis = []; $f = ad_dir() . '/events.jsonl';
  if (is_readable($f)) {
    $h = fopen($f, 'r');
    while (($line = fgets($h)) !== false) {
      if (strpos($line, '"e":"pv"') === false) continue;
      $r = json_decode($line, true); if (!$r || ($r['t'] ?? 0) < $from) continue;
      if (empty($r['gclid']) && !ad_is_src((string)($r['src'] ?? ''))) continue;
      $vid = (string)($r['vid'] ?? ''); $d = date('Y-m-d', (int)$r['t']);
      $k = $vid !== '' ? $vid : 'x' . count($vis);
      if (isset($vis[$k])) continue; $vis[$k] = 1;
      if (!isset($byDay[$d])) $byDay[$d] = ['cost' => 0, 'clicks' => 0, 'impr' => 0, 'pv' => 0, 'reg' => 0, 'paid' => 0];
      $byDay[$d]['pv']++;
    }
    fclose($h);
  }
  $db = ad_json(ad_dir() . '/db.json'); $reg = 0; $paid = 0; $money = 0; $buyers = [];
  foreach (($db['users'] ?? []) as $u) if (($u['created'] ?? 0) >= $from && ad_is_src((string)($u['src'] ?? ''))) {
    $reg++; $d = date('Y-m-d', (int)$u['created']); if (isset($byDay[$d])) $byDay[$d]['reg']++;
  }
  foreach (($db['orders'] ?? []) as $o) {
    if (($o['st'] ?? '') !== 'ok' || ($o['ok_at'] ?? 0) < $from) continue;
    $u = $db['users'][$o['uid'] ?? ''] ?? null; if (!$u || !ad_is_src((string)($u['src'] ?? ''))) continue;
    $money += (int)$o['sum'];
    if (!isset($buyers[$o['uid']])) { $buyers[$o['uid']] = 1; $paid++; $d = date('Y-m-d', (int)$o['ok_at']); if (isset($byDay[$d])) $byDay[$d]['paid']++; }
  }
  krsort($byDay);
  ad_out(['ok' => true, 'sync' => $ads['sync'] ?? 0, 'cur' => $ads['cur'] ?? '', 'acc' => $ads['acc'] ?? '', 'camps' => $ads['camps'] ?? [],
    'cost' => round($cost, 2), 'clicks' => $clicks, 'impr' => $impr, 'pv' => count($vis), 'reg' => $reg, 'paid' => $paid, 'money' => $money, 'byDay' => $byDay]);
}
ad_out(['ok' => false, 'error' => 'unknown'], 404);
