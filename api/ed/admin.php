<?php
/* Ссылка владельца из письма: закрыть или вернуть доступ по заказу. */
require __DIR__ . '/lib.php';
header('Content-Type: text/html; charset=utf-8'); header('X-Robots-Tag: noindex');
$o = isset($_GET['o']) ? (string)$_GET['o'] : ''; $k = isset($_GET['k']) ? (string)$_GET['k'] : ''; $a = isset($_GET['a']) ? (string)$_GET['a'] : '';
if (!preg_match('/^ME-[A-F0-9]{6}$/', $o) || !hash_equals(ed_sig($o), $k)) { http_response_code(403); exit('Нет доступа'); }
$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && in_array($a, array('close', 'open'), true)) {
  ed_update(function (&$db) use ($o, $a) { foreach ($db as &$x) foreach ($x['orders'] as &$r) if ($r['id'] === $o) {
    $r['st'] = $a; $p = $r['p'];
    if ($a === 'close') { $x['products'] = array_values(array_diff($x['products'], array($p))); if (!$x['products']) $x['status'] = 'closed'; }
    else { if (!in_array($p, $x['products'], true)) $x['products'][] = $p; $x['status'] = 'paid'; }
    return true; } return null; });
  ed_log("admin $a $o"); $msg = $a === 'close' ? 'Доступ закрыт.' : 'Доступ открыт.';
}
$found = null; foreach (ed_load() as $x) foreach ($x['orders'] as $r) if ($r['id'] === $o) $found = array($x, $r);
if (!$found) exit('Заказ не найден');
list($x, $r) = $found; $P = ed_product($r['p']);
echo '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;max-width:520px;margin:30px auto;padding:0 16px">';
echo '<h2>Заказ ' . htmlspecialchars($o) . '</h2><p>' . htmlspecialchars($P ? $P['name'] : $r['p']) . '<br>' . ed_fmt($r['price']) . '<br>' . htmlspecialchars($x['name'] . ', ' . $x['phone'] . ', ' . $x['email']) . '<br>Статус: <b>' . ($r['st'] === 'close' ? 'закрыт' : 'открыт') . '</b></p>';
if ($msg) echo '<p style="color:green">' . $msg . '</p>';
foreach (array('close' => 'Закрыть доступ (денег нет)', 'open' => 'Открыть доступ (оплата есть)') as $act => $lbl)
  echo '<form method="post" action="?o=' . $o . '&k=' . $k . '&a=' . $act . '"><button style="font-size:16px;padding:12px 18px;margin:6px 0;width:100%">' . $lbl . '</button></form>';
