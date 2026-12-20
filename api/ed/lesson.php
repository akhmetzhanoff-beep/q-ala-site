<?php
/* Урок: бесплатный отдаём всем, платный только при доступе. */
require __DIR__ . '/lib.php';
$slug = isset($_GET['c']) ? (string)$_GET['c'] : ''; $i = max(0, (int)(isset($_GET['l']) ? $_GET['l'] : 0));
$meta = ed_course_meta($slug); $c = $meta ? ed_course($slug) : null;
if (!$c || !isset($c['lessons'][$i])) { http_response_code(404); ed_json(array('ok' => false)); }
$free = ed_is_free($meta, $i); $ok = $free || ed_has_access($slug);
$out = array('ok' => true, 'free' => $free, 'course' => array('s' => $meta['s'], 't' => $meta['t'], 'n' => count($c['lessons']), 'c' => $meta['c']),
  'titles' => array_map(function ($l) { return $l['title']; }, $c['lessons']), 'prices' => ed_prices());
if ($ok) { $L = $c['lessons'][$i]; unset($L['kk']); $out['lesson'] = $L; }
if (!$free) ed_log(($ok ? 'paid-view ' : 'paywall ') . $slug . ' ' . $i);
ed_json($out);
