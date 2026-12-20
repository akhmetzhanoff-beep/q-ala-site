<?php
/* MindEra: доступ к каталогу курсов. Бесплатные уроки, покупки, проверка доступа. 21.12.2026
   Платные тексты уроков лежат на сервере в katalog-b7f3e1/data/c (закрыто от прямого доступа), не в Git.
   Покупатели: academy-orders/edu-users.json (вне веб-корня). Цены: academy-orders/edu-prices.json, иначе значения ниже. */
mb_internal_encoding('UTF-8');
define('ED_TO', 'Akhmetzhanoff@gmail.com');
define('ED_KASPI', 'https://pay.kaspi.kz/pay/0ygfmtdw');
define('ED_BASE', 'https://mindera.education');
define('ED_DAYS', 365);
function ed_root() { return dirname(__DIR__, 2); }
function ed_data() { return ed_root() . '/katalog-b7f3e1/data'; }
function ed_dir() { $d = dirname(__DIR__, 4) . '/academy-orders'; if (!is_dir($d)) @mkdir($d, 0700, true); return $d; }
function ed_prices() {
  static $p = null; if ($p !== null) return $p;
  $p = array('course' => 2900, 'prof' => 6900, 'pass' => 9900); /* предварительные, окончательные согласуются отдельно */
  $f = ed_dir() . '/edu-prices.json';
  if (is_file($f)) { $j = json_decode((string)@file_get_contents($f), true); if (is_array($j)) foreach ($p as $k => $v) if (isset($j[$k]) && (int)$j[$k] > 0) $p[$k] = (int)$j[$k]; }
  return $p;
}
function ed_catalog() { static $c = null; if ($c === null) { $c = json_decode((string)@file_get_contents(ed_data() . '/catalog.json'), true); if (!is_array($c)) $c = array('courses' => array(), 'profs' => array()); } return $c; }
function ed_course_meta($slug) { foreach (ed_catalog()['courses'] as $c) if ($c['s'] === $slug) return $c; return null; }
function ed_prof($id) { foreach (ed_catalog()['profs'] as $p) if ($p['id'] === $id) return $p; return null; }
function ed_course($slug) {
  if (!preg_match('/^[a-z0-9\-]{2,80}$/', $slug)) return null;
  $f = ed_data() . '/c/' . $slug . '.json'; if (!is_file($f)) return null;
  $j = json_decode((string)@file_get_contents($f), true); return is_array($j) ? $j : null;
}
/* Бесплатно: все саммари книг целиком; в остальных курсах первые 2 урока (в курсе из 1-2 уроков только первый). */
function ed_free_count($meta) { if ($meta['c'] === 'books') return (int)$meta['n']; return (int)$meta['n'] <= 2 ? 1 : 2; }
function ed_is_free($meta, $i) { return $i < ed_free_count($meta); }
/* product: pass | prof:<id> | course:<slug> */
function ed_product($p) {
  $pr = ed_prices();
  if ($p === 'pass') { $cat = ed_catalog(); $n = count($cat['courses']); $l = 0; foreach ($cat['courses'] as $c) $l += $c['n'];
    return array('id' => 'pass', 'kind' => 'pass', 'name' => 'MindEra Pass: весь каталог на 12 месяцев', 'price' => $pr['pass'], 'what' => "$n курсов, $l уроков и " . count($cat['profs']) . ' профессий. Новые курсы добавляются без доплаты.'); }
  if (strpos($p, 'prof:') === 0) { $x = ed_prof(substr($p, 5)); if (!$x) return null;
    return array('id' => $p, 'kind' => 'prof', 'name' => 'Профессия: ' . $x['t'], 'price' => $pr['prof'], 'what' => count($x['courses']) . ' курсов программы, доступ на 12 месяцев. ' . $x['d']); }
  if (strpos($p, 'course:') === 0) { $x = ed_course_meta(substr($p, 7)); if (!$x) return null;
    return array('id' => $p, 'kind' => 'course', 'name' => 'Курс: ' . $x['t'], 'price' => $pr['course'], 'what' => $x['n'] . ' уроков с заданиями и тестами, доступ на 12 месяцев.'); }
  return null;
}
function ed_secret() {
  $f = ed_dir() . '/kab-secret.txt';
  if (!is_file($f)) { @file_put_contents($f, bin2hex(random_bytes(32)), LOCK_EX); @chmod($f, 0600); }
  return trim((string)@file_get_contents($f));
}
function ed_sig($s) { return substr(hash_hmac('sha256', 'ed:' . $s, ed_secret()), 0, 32); }
function ed_db_path() { return ed_dir() . '/edu-users.json'; }
function ed_load() { $p = ed_db_path(); if (!is_file($p)) return array(); $j = json_decode((string)@file_get_contents($p), true); return is_array($j) ? $j : array(); }
function ed_update($fn) {
  $p = ed_db_path(); $fh = fopen($p, 'c+'); if (!$fh) return null;
  flock($fh, LOCK_EX); $raw = stream_get_contents($fh); $db = json_decode($raw ? $raw : '[]', true); if (!is_array($db)) $db = array();
  $res = $fn($db);
  ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($db, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)); fflush($fh); flock($fh, LOCK_UN); fclose($fh); @chmod($p, 0600);
  return $res;
}
function ed_find_token($t) { if (!preg_match('/^[a-f0-9]{40}$/', $t)) return null; foreach (ed_load() as $u) if (hash_equals($u['token'], $t)) return $u; return null; }
/* Покупатели прежних тарифов AI-академии (Start/Profession/Business) получают весь каталог в подарок. */
function ed_kab_user() {
  if (empty($_COOKIE['acad_kab']) || !preg_match('/^[a-f0-9]{40}$/', (string)$_COOKIE['acad_kab'])) return null;
  $f = ed_dir() . '/kab-users.json'; if (!is_file($f)) return null;
  $db = json_decode((string)@file_get_contents($f), true); if (!is_array($db)) return null;
  foreach ($db as $u) if (isset($u['token']) && hash_equals($u['token'], (string)$_COOKIE['acad_kab']) && ($u['status'] ?? '') === 'paid' && (empty($u['until']) || $u['until'] > time())) return $u;
  return null;
}
function ed_me() {
  $t = isset($_COOKIE['med']) ? (string)$_COOKIE['med'] : ''; $u = $t !== '' ? ed_find_token($t) : null;
  if ($u && ($u['status'] !== 'paid' || $u['until'] < time())) $u = null;
  return $u;
}
function ed_has_access($slug) {
  $u = ed_me();
  if ($u) foreach ($u['products'] as $p) {
    if ($p === 'pass' || $p === 'course:' . $slug) return true;
    if (strpos($p, 'prof:') === 0) { $x = ed_prof(substr($p, 5)); if ($x && in_array($slug, $x['courses'], true)) return true; }
  }
  return ed_kab_user() !== null;
}
function ed_cookie($t) { setcookie('med', $t, array('expires' => time() + ED_DAYS * 86400, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax')); }
function ed_mail($to, $subj, $body, $reply = '') {
  $h = "From: =?UTF-8?B?" . base64_encode('MindEra') . "?= <no-reply@q-ala.kz>\r\n" . ($reply !== '' ? "Reply-To: {$reply}\r\n" : '')
     . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
  return @mail($to, '=?UTF-8?B?' . base64_encode($subj) . '?=', $body, $h, '-fno-reply@q-ala.kz');
}
function ed_rate($key, $max) {
  $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : ''; $f = sys_get_temp_dir() . '/med_' . $key . '_' . md5($ip);
  $now = time(); $hits = array();
  if (is_file($f)) foreach (explode(',', (string)@file_get_contents($f)) as $t) if ($t !== '' && $now - (int)$t < 3600) $hits[] = $t;
  if (count($hits) >= $max) return false; $hits[] = $now; @file_put_contents($f, implode(',', $hits)); return true;
}
function ed_fmt($n) { return number_format($n, 0, '', ' ') . ' ₸'; }
function ed_when($t) { return gmdate('d.m.Y H:i', $t + 5 * 3600); }
function ed_json($a) { header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex'); echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function ed_log($line) { @file_put_contents(ed_dir() . '/edu-events.log', gmdate('Y-m-d H:i:s') . ' ' . $line . "\n", FILE_APPEND | LOCK_EX); }
