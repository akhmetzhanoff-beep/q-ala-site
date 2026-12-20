<?php
require __DIR__ . '/lib.php';
if (!empty($_GET['t'])) { $x = ed_find_token((string)$_GET['t']); if ($x) { ed_cookie($x['token']); $_COOKIE['med'] = $x['token']; } }
$u = ed_me(); $k = ed_kab_user();
if (!$u && !$k) ed_json(array('auth' => false));
$items = array();
if ($k) $items[] = array('kind' => 'Подарок покупателям AI-академии', 'name' => 'MindEra Pass: весь каталог', 'url' => '/kursy/');
if ($u) foreach ($u['products'] as $p) { $P = ed_product($p); if (!$P) continue;
  $url = $P['kind'] === 'course' ? '/kurs/' . substr($p, 7) . '/' : ($P['kind'] === 'prof' ? '/professiya/' . substr($p, 5) . '/' : '/kursy/');
  $items[] = array('kind' => $P['kind'] === 'pass' ? 'Весь каталог' : ($P['kind'] === 'prof' ? 'Профессия' : 'Курс'), 'name' => $P['name'], 'url' => $url); }
ed_json(array('auth' => true, 'name' => $u ? $u['name'] : ($k['name'] ?? ''), 'until' => gmdate('d.m.Y', ($u ? $u['until'] : ($k['until'] ?? time() + 86400 * 365)) + 5 * 3600), 'items' => $items));
