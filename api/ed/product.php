<?php
require __DIR__ . '/lib.php';
$p = ed_product(isset($_GET['p']) ? (string)$_GET['p'] : '');
ed_json($p ? array('ok' => true) + $p : array('ok' => false));
