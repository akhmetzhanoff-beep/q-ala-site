<?php
/* БИЗНЕС + AI: заявка перед оплатой Kaspi. Письмо владельцу, копия в файл вне сайта. 16.12.2026 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
mb_internal_encoding('UTF-8');
$TO = 'Akhmetzhanoff@gmail.com';
function f($k, $max) { $v = isset($_POST[$k]) ? trim((string)$_POST[$k]) : ''; $v = str_replace(array("\r", "\n", "\0", "\t"), ' ', $v); return mb_substr($v, 0, $max); }
if (f('website', 50) !== '') { echo '{"ok":true}'; exit; }
$name = f('name', 80); $phone = f('phone', 30); $email = f('email', 120);
$tier = f('tier', 10); $order = preg_replace('/[^A-Z0-9\-]/', '', strtoupper(f('order', 20))); $src = f('src', 200);
$T = array('start' => array('Основа', 14900), 'pro' => array('Рост', 17900), 'max' => array('Масштаб', 20900));
$digits = preg_replace('/\D/', '', $phone);
if (!isset($T[$tier]) || mb_strlen($name) < 2 || strlen($digits) < 10 || strlen($digits) > 15 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400); echo '{"ok":false,"error":"invalid"}'; exit;
}
$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
$rl = sys_get_temp_dir() . '/bplus_rl_' . md5($ip); $now = time(); $hits = array();
if (is_file($rl)) { foreach (explode(',', (string)@file_get_contents($rl)) as $t) { if ($t !== '' && $now - (int)$t < 3600) $hits[] = $t; } }
if (count($hits) >= 8) { http_response_code(429); echo '{"ok":false,"error":"rate"}'; exit; }
$hits[] = $now; @file_put_contents($rl, implode(',', $hits));
$END = strtotime('2027-01-01 00:00:00 +0500');
$price = $now < $END ? $T[$tier][1] : $T[$tier][1] * 2;
$amt = number_format($price, 0, '', ' ');
$when = gmdate('d.m.Y H:i', $now + 5 * 3600) . ' (Астана)';
$body = "Новая заявка: AI-академия, витрина БИЗНЕС + AI\n\n"
  . "Тариф: {$T[$tier][0]}\nСумма к оплате в Kaspi: {$amt} ₸\nЗаказ: {$order}\n\n"
  . "Имя: {$name}\nТелефон: {$phone}\nEmail: {$email}\n\n"
  . "Время: {$when}\nИсточник: " . ($src !== '' ? $src : 'не указан') . "\n\n"
  . "Покупатель перешёл к оплате по ссылке Kaspi. Сверьте поступление в Kaspi Pay и откройте доступ на этот email.\n";
$subject = '=?UTF-8?B?' . base64_encode('Заявка AI-академия: БИЗНЕС + AI ' . $T[$tier][0] . ' ' . $amt . ' ₸') . '?=';
$headers = "From: =?UTF-8?B?" . base64_encode('БИЗНЕС + AI') . "?= <no-reply@q-ala.kz>\r\n"
  . "Reply-To: {$email}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
$sent = @mail($TO, $subject, $body, $headers, '-fno-reply@q-ala.kz');
$dir = dirname(__DIR__, 4) . '/academy-orders';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$csv = array($when, $order, 'BIZNES+AI ' . $T[$tier][0], $price, $name, $phone, $email, $src, $sent ? 'mail-ok' : 'mail-fail');
$line = implode(';', array_map(function ($v) { return '"' . str_replace('"', "'", (string)$v) . '"'; }, $csv)) . "\n";
$saved = @file_put_contents($dir . '/bplus-orders.csv', $line, FILE_APPEND | LOCK_EX) !== false;
echo json_encode(array('ok' => ($sent || $saved), 'mail' => (bool)$sent, 'saved' => $saved, 'price' => $price, 'order' => $order));
