<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

$configPath = __DIR__ . '/telegram-config.php';
if (!is_readable($configPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Конфигурация сервера не найдена (telegram-config.php)'], JSON_UNESCAPED_UNICODE);
    exit;
}

$config = require $configPath;
$botToken = isset($config['bot_token']) ? (string) $config['bot_token'] : '';
$chatId = isset($config['chat_id']) ? (string) $config['chat_id'] : '';

if (
    $botToken === '' || $botToken === 'PUT_BOT_TOKEN_HERE'
    || $chatId === '' || $chatId === 'PUT_CHAT_ID_HERE'
) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Заполните server/telegram-config.php (токен и chat_id)'], JSON_UNESCAPED_UNICODE);
    exit;
}

$fullName = $_POST['fullName'] ?? 'Не указано';
$city = $_POST['city-search'] ?? 'Не указано';
$phone = $_POST['phone'] ?? 'Не указано';
$email = $_POST['email'] ?? 'Не указано';
$telegram = $_POST['telegram'] ?? 'Не указано';

$specializationArray = $_POST['specializations'] ?? [];
if (is_array($specializationArray)) {
    $specialization = implode(', ', $specializationArray);
} else {
    $specialization = (string) $specializationArray;
}

$skillsDepth = $_POST['skillsDepth'] ?? 'Не указано';
$avgCheck = $_POST['avgCheck'] ?? 'Не указано';
$fieldExperience = $_POST['fieldExperience'] ?? 'Не указано';
$siteRegion = isset($_POST['siteRegion']) ? trim((string) $_POST['siteRegion']) : '';

$text = "📝 <b>Новая анкета на позицию мастера!</b>\n\n";
if ($siteRegion !== '') {
    $text .= '<b>Страна (сайт):</b> ' . htmlspecialchars($siteRegion, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
}
$text .= '<b>ФИО:</b> ' . htmlspecialchars($fullName, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Город:</b> ' . htmlspecialchars($city, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Телефон:</b> ' . htmlspecialchars($phone, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Email:</b> ' . htmlspecialchars($email, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Телеграм:</b> ' . htmlspecialchars($telegram, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Специализация:</b> ' . htmlspecialchars($specialization, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Глубина познания:</b> ' . htmlspecialchars($skillsDepth, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Средний чек:</b> ' . htmlspecialchars($avgCheck, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";
$text .= '<b>Опыт выездной работы:</b> ' . htmlspecialchars($fieldExperience, ENT_QUOTES | ENT_HTML5, 'UTF-8') . "\n";

$url = 'https://api.telegram.org/bot' . $botToken . '/sendMessage';
$postData = [
    'chat_id' => $chatId,
    'text' => $text,
    'parse_mode' => 'HTML',
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$tgPayload = null;
if (is_string($response) && $response !== '') {
    $tgPayload = json_decode($response, true);
}

$tgOk = is_array($tgPayload) && !empty($tgPayload['ok']);

if ($response === false || $httpCode >= 400 || !$tgOk) {
    http_response_code(502);
    $detail = '';
    if (is_array($tgPayload) && isset($tgPayload['description'])) {
        $detail = (string) $tgPayload['description'];
    }
    echo json_encode([
        'ok' => false,
        'error' => 'Не удалось отправить в Telegram',
        'detail' => $detail,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
