<?php
// Приём заявок с сайта: письмо на почту владельца и сообщение в его Телеграм-бот.
// Почта и токен бота не хранятся в открытом коде: при выкладке GitHub подставляет их
// из скрытых настроек (секреты LEAD_EMAIL и TELEGRAM_BOT_TOKEN) вместо меток ниже.
date_default_timezone_set('Europe/Kiev');
$TO       = '__LEAD_EMAIL__';
$FROM     = 'noreply@grandartel.com.ua';
$TG_TOKEN = '__TG_TOKEN__';
$TG_API   = 'https://api.telegram.org';

// ---------- Телеграм ----------
// Чат владельца бот узнаёт сам: берёт того, кто первым нажал «Старт» в боте,
// и запоминает его в файле на сервере. После этого заявки идут только в этот чат,
// сколько бы людей потом ни написали боту.
function tg_ready($token) { return strpos($token, ':') !== false; }

function tg_call($method, $params) {
  global $TG_TOKEN, $TG_API;
  $url = $TG_API . '/bot' . $TG_TOKEN . '/' . $method;
  if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, array(
      CURLOPT_POST => true, CURLOPT_POSTFIELDS => $params, CURLOPT_RETURNTRANSFER => true,
      CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 8));
    $res = curl_exec($ch);
    curl_close($ch);
  } else {
    $ctx = stream_context_create(array('http' => array('method' => 'POST', 'timeout' => 8,
      'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
      'content' => http_build_query($params))));
    $res = @file_get_contents($url, false, $ctx);
  }
  $d = $res ? json_decode($res, true) : null;
  return (is_array($d) && !empty($d['ok'])) ? $d : null;
}

// Файл с номером чата. Сначала пробуем папку выше сайта (туда нет доступа из интернета),
// иначе папку сайта. Это .php-файл, поэтому даже если его открыть в браузере, он ничего не покажет.
function tg_chat_files() {
  return array(dirname(__DIR__) . '/.grandartel_tg_chat.php', __DIR__ . '/.tg_chat.php');
}

function tg_saved_chat() {
  foreach (tg_chat_files() as $f) {
    if (is_file($f)) { $id = include $f; if (preg_match('/^-?\d+$/', (string)$id)) return (string)$id; }
  }
  return null;
}

function tg_save_chat($id) {
  $php = "<?php return '" . $id . "';\n";
  foreach (tg_chat_files() as $f) {
    if (@file_put_contents($f, $php, LOCK_EX) !== false) { @chmod($f, 0600); return true; }
  }
  return false;
}

// Возвращает номер чата владельца или строку-причину, почему его нет.
function tg_chat(&$why) {
  global $TG_TOKEN;
  if (!tg_ready($TG_TOKEN)) { $why = 'no_token'; return null; }
  $id = tg_saved_chat();
  if ($id !== null) { $why = 'connected'; return $id; }
  $d = tg_call('getUpdates', array('allowed_updates' => '["message"]', 'limit' => 100));
  if (!$d) { $why = 'telegram_unreachable'; return null; }
  foreach ($d['result'] as $u) {
    $m = isset($u['message']) ? $u['message'] : null;
    if ($m && isset($m['chat']['type'], $m['text']) && $m['chat']['type'] === 'private'
        && strpos($m['text'], '/start') === 0) {
      $id = (string)$m['chat']['id'];
      if (!tg_save_chat($id)) { $why = 'cant_save'; return null; }
      tg_call('sendMessage', array('chat_id' => $id,
        'text' => "Готово! Заявки с сайта grandartel.com.ua теперь будут приходить сюда."));
      $why = 'connected_now';
      return $id;
    }
  }
  $why = 'no_start_yet';
  return null;
}

// Служебная проверка после выкладки: подключает бота и говорит только статус.
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['tg']) && $_GET['tg'] === 'setup') {
  header('Content-Type: text/plain; charset=utf-8');
  $why = '';
  tg_chat($why);
  echo $why;
  exit;
}

// ---------- Заявка ----------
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

$body  = "Новая заявка с сайта grandartel.com.ua\n\n";
$body .= "Что нужно: "    . $kind    . "\n";
$body .= "Имя: "          . $name    . "\n";
$body .= "Телефон/Telegram: " . $contact . "\n";
$body .= "Сообщение:\n"   . $message . "\n\n";
$body .= "Страница: "     . $page    . "\n";
$body .= "Время: "        . date('d.m.Y H:i') . "\n";

// 1. Письмо на почту
$mailOk = false;
if (strpos($TO, '@') !== false) {
  $subject = '=?UTF-8?B?' . base64_encode('Заявка с сайта: ' . $kind) . '?=';
  $headers  = "From: Grand Artel <" . $FROM . ">\r\n";
  $headers .= "MIME-Version: 1.0\r\n";
  $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
  $headers .= "Content-Transfer-Encoding: 8bit\r\n";
  $mailOk = @mail($TO, $subject, $body, $headers, '-f' . $FROM);
}

// 2. Сообщение в Телеграм (если Телеграм недоступен, заявка всё равно ушла на почту)
$tgOk = false;
$why = '';
$chat = tg_chat($why);
if ($chat !== null) {
  $tgOk = tg_call('sendMessage', array('chat_id' => $chat, 'text' => $body,
    'disable_web_page_preview' => 'true')) !== null;
}

done($mailOk || $tgOk, $isAjax);
