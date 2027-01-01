<?php
// Приём заявок с сайта и отправка на почту владельца.
// Адрес почты не хранится в открытом коде: при выкладке GitHub подставляет его
// из скрытой настройки (секрет LEAD_EMAIL) вместо метки ниже. В браузер он не попадает.
date_default_timezone_set('Europe/Kiev');
$TO   = '__LEAD_EMAIL__';
$FROM = 'noreply@grandartel.com.ua';

$isAjax = isset($_SERVER['HTTP_X_REQUESTED_WITH']) && $_SERVER['HTTP_X_REQUESTED_WITH'] === 'fetch';

function done($ok, $isAjax) {
  if ($isAjax) {
    header('Content-Type: application/json; charset=utf-8');
    if (!$ok) http_response_code(500);
    echo json_encode(array('ok' => $ok));
  } else {
    header('Location: ' . ($ok ? '/spasibo/' : '/spasibo/?error=1'), true, 303);
  }
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: /', true, 303);
  exit;
}

// Защита от спама: это поле скрыто от людей, его заполняют только боты.
if (!empty($_POST['bot'])) done(true, $isAjax);

function field($name, $max) {
  $v = isset($_POST[$name]) ? trim((string)$_POST[$name]) : '';
  $v = str_replace("\0", '', $v);
  return mb_substr($v, 0, $max, 'UTF-8');
}

$kind    = field('kind', 50);
$name    = field('name', 100);
$contact = field('contact', 100);
$message = field('message', 3000);
$page    = field('page', 300);

if ($name === '' || $contact === '') done(false, $isAjax);
if (strpos($TO, '@') === false) done(false, $isAjax); // почта не подставлена при выкладке

$body  = "Новая заявка с сайта grandartel.com.ua\n\n";
$body .= "Что нужно: "    . $kind    . "\n";
$body .= "Имя: "          . $name    . "\n";
$body .= "Телефон/Telegram: " . $contact . "\n";
$body .= "Сообщение:\n"   . $message . "\n\n";
$body .= "Страница: "     . $page    . "\n";
$body .= "Время: "        . date('d.m.Y H:i') . "\n";

$subject = '=?UTF-8?B?' . base64_encode('Заявка с сайта: ' . $kind) . '?=';
$headers  = "From: Grand Artel <" . $FROM . ">\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit\r\n";

$ok = @mail($TO, $subject, $body, $headers, '-f' . $FROM);
done($ok, $isAjax);
