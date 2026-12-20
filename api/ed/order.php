<?php
/* Оформление: доступ открывается сразу (решение 16.12.2026), владелец сверяет Kaspi и может закрыть доступ ссылкой из письма. */
require __DIR__ . '/lib.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); ed_json(array('ok' => false)); }
function f($k, $max) { $v = isset($_POST[$k]) ? trim((string)$_POST[$k]) : ''; $v = str_replace(array("\r", "\n", "\0"), ' ', $v); return mb_substr($v, 0, $max); }
if (f('website', 50) !== '') ed_json(array('ok' => true));
$P = ed_product(f('p', 120)); $name = f('name', 80); $phone = f('phone', 30); $email = strtolower(f('email', 120)); $src = f('src', 160);
$digits = preg_replace('/\D/', '', $phone);
if (!$P || mb_strlen($name) < 2 || strlen($digits) < 10 || strlen($digits) > 15 || !filter_var($email, FILTER_VALIDATE_EMAIL)) { http_response_code(400); ed_json(array('ok' => false, 'error' => 'invalid')); }
if (!ed_rate('order', 6)) { http_response_code(429); ed_json(array('ok' => false, 'error' => 'rate')); }
$now = time(); $id = 'ME-' . strtoupper(bin2hex(random_bytes(3)));
$u = ed_update(function (&$db) use ($P, $name, $phone, $email, $src, $now, $id) {
  foreach ($db as &$x) if ($x['email'] === $email) {
    if (!in_array($P['id'], $x['products'], true)) $x['products'][] = $P['id'];
    $x['orders'][] = array('id' => $id, 'p' => $P['id'], 'price' => $P['price'], 'at' => $now, 'st' => 'open');
    $x['status'] = 'paid'; $x['until'] = max($x['until'], $now + ED_DAYS * 86400); $x['phone'] = $phone; return $x; }
  $x = array('id' => $id, 'token' => bin2hex(random_bytes(20)), 'name' => $name, 'phone' => $phone, 'email' => $email, 'status' => 'paid', 'products' => array($P['id']),
    'orders' => array(array('id' => $id, 'p' => $P['id'], 'price' => $P['price'], 'at' => $now, 'st' => 'open')), 'until' => $now + ED_DAYS * 86400, 'src' => $src, 'created' => $now);
  $db[] = $x; return $x;
});
if (!$u) ed_json(array('ok' => false, 'error' => 'db'));
ed_cookie($u['token']);
$login = ED_BASE . '/kabinet/?t=' . $u['token'];
$go = $P['kind'] === 'course' ? '/urok/?c=' . substr($P['id'], 7) . '&l=0' : ($P['kind'] === 'prof' ? '/professiya/' . substr($P['id'], 5) . '/' : '/kursy/');
$close = ED_BASE . '/api/ed/admin.php?o=' . $id . '&k=' . ed_sig($id);
ed_mail($email, 'Доступ MindEra открыт: ' . $P['name'], "Здравствуйте, {$name}!\n\nДоступ открыт: {$P['name']}.\nСумма к оплате в Kaspi: " . ed_fmt($P['price']) . "\nОплата: " . ED_KASPI . "\nНомер заказа: {$id}\n\nВход в кабинет с любого устройства:\n{$login}\n\nСохраните письмо и не пересылайте ссылку другим людям. Доступ на 12 месяцев.\n\nMindEra");
ed_mail(ED_TO, 'Заказ MindEra ' . $id . ': ' . $P['name'] . ' ' . ed_fmt($P['price']),
  "Новый заказ MindEra\n\nПродукт: {$P['name']}\nСумма к оплате в Kaspi: " . ed_fmt($P['price']) . "\nЗаказ: {$id}\n\nИмя: {$name}\nТелефон: {$phone}\nEmail: {$email}\nИсточник: " . ($src !== '' ? $src : 'не указан') . "\nВремя: " . ed_when($now) . " (Астана)\n\nДоступ открыт сразу. Сверьте поступление в Kaspi. Если денег нет, закройте доступ:\n{$close}&a=close\n", $email);
$line = implode(';', array_map(function ($v) { return '"' . str_replace('"', "'", (string)$v) . '"'; }, array(ed_when($now), $id, $P['id'], $P['price'], $name, $phone, $email, $src))) . "\n";
@file_put_contents(ed_dir() . '/edu-orders.csv', $line, FILE_APPEND | LOCK_EX);
ed_log("order $id {$P['id']} {$P['price']}");
ed_json(array('ok' => true, 'order' => $id, 'price' => $P['price'], 'kaspi' => ED_KASPI, 'email' => $email, 'go' => $go));
