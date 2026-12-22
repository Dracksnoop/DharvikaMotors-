<?php
/*
 * Dharvika Motors — receives the website's forms (test drives, sell requests,
 * newsletter sign-ups), keeps a copy of each one, and emails it to the showroom.
 *
 *  - Every lead is appended to a monthly CSV (opens in Excel / Google Sheets) and is
 *    listed under "Enquiries" in the admin panel. The folder sits OUTSIDE public_html
 *    when the host allows it, so nobody can download it from the web:
 *    /home/<account>/dharvika-data/leads/leads-YYYY-MM.csv  (fallback: public_html/_data/, locked).
 *  - A copy is emailed to LEAD_TO. That mailbox must exist (Hostinger → Emails).
 *
 * Change these two lines if the address changes.
 */
const LEAD_TO   = 'hello@dharvikamotors.in';
const SITE_NAME = 'Dharvika Motors';

const MAX_BODY  = 20000;   // bytes
const RATE_MAX  = 8;       // submissions per IP ...
const RATE_WIN  = 600;     // ... per 10 minutes

ini_set('display_errors', '0');          // never let a PHP notice break the JSON reply
date_default_timezone_set('Asia/Kolkata');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out(int $code, array $body): void { http_response_code($code); echo json_encode($body); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); out(405, ['ok' => false, 'error' => 'POST only']); }

// Only accept posts from this site's own pages.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host   = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
if ($origin !== '' && strtolower((string) parse_url($origin, PHP_URL_HOST)) !== $host) out(403, ['ok' => false, 'error' => 'Wrong origin']);

$raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if ($raw === false || strlen($raw) > MAX_BODY) out(413, ['ok' => false, 'error' => 'Too large']);
$in = json_decode($raw, true);
if (!is_array($in)) out(400, ['ok' => false, 'error' => 'Bad request']);

/* ---------- Where leads are kept (shared data folder, see _inc/store.php) ---------- */
require __DIR__ . '/_inc/store.php';
$dir = dm_data_dir();
if ($dir !== '') { $dir .= '/leads'; if (!is_dir($dir)) @mkdir($dir, 0750, true); if (!is_writable($dir)) $dir = ''; }

/* ---------- Bots and floods ---------- */
// Hidden "website" field (people never see it) or a form sent within a second of loading = bot.
// Answer as if it worked so the bot moves on, but keep nothing.
if (!empty($in['website']) || (isset($in['t']) && (int) $in['t'] < 1000)) out(200, ['ok' => true, 'ref' => 'DM-' . strtoupper(bin2hex(random_bytes(3)))]);

$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
if ($dir !== '') {
    $rf = fopen("$dir/.rate.json", 'c+');
    if ($rf && flock($rf, LOCK_EX)) {
        $now = time();
        $all = json_decode(stream_get_contents($rf) ?: '{}', true) ?: [];
        $key = hash('sha256', $ip);
        foreach ($all as $k => $ts) { $all[$k] = array_values(array_filter($ts, fn($t) => $t > $now - RATE_WIN)); if (!$all[$k]) unset($all[$k]); }
        $mine = $all[$key] ?? [];
        if (count($mine) >= RATE_MAX) { flock($rf, LOCK_UN); fclose($rf); out(429, ['ok' => false, 'error' => 'Too many requests. Please call or WhatsApp us instead.']); }
        $mine[] = $now; $all[$key] = $mine;
        ftruncate($rf, 0); rewind($rf); fwrite($rf, json_encode($all));
        flock($rf, LOCK_UN); fclose($rf);
    }
}

/* ---------- What each form may send ---------- */
$FORMS = [
    'test-drive' => [
        'title' => 'Test drive request', 'prefix' => 'TD',
        'fields' => ['car' => 'Car', 'name' => 'Name', 'mobile' => 'Mobile', 'where' => 'Where', 'date' => 'Date', 'slot' => 'Time'],
        'required' => ['name', 'mobile', 'date'],
    ],
    'sell' => [
        'title' => 'Sell request', 'prefix' => 'SL',
        'fields' => [
            'name' => 'Name', 'mobile' => 'Mobile', 'whatsapp' => 'WhatsApp', 'city' => 'City',
            'reg' => 'Registration', 'state' => 'State', 'mfgYear' => 'Manufactured', 'regYear' => 'Registered',
            'brand' => 'Brand', 'model' => 'Model', 'variant' => 'Variant', 'fuel' => 'Fuel', 'transmission' => 'Gearbox',
            'km' => 'Kilometres', 'owner' => 'Owner', 'accident' => 'Accident history', 'extras' => 'Extras',
            'photos' => 'Photos on phone', 'expectedPrice' => 'Expected price (₹)', 'inspection' => 'Inspection', 'callTime' => 'Best time to call',
        ],
        'required' => ['name', 'mobile', 'reg', 'brand', 'model'],
    ],
    'newsletter' => [
        'title' => 'Newsletter sign-up', 'prefix' => 'NL',
        'fields' => ['email' => 'Email'],
        'required' => ['email'],
    ],
];
$type = (string) ($in['type'] ?? '');
if (!isset($FORMS[$type])) out(400, ['ok' => false, 'error' => 'Unknown form']);
$form = $FORMS[$type];

$clean = function ($v): string {
    if (is_array($v)) $v = implode(', ', array_map('strval', array_filter($v, 'is_scalar')));
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', trim((string) $v));
    return mb_substr($v ?? '', 0, 300);
};
$data = [];
foreach ($form['fields'] as $k => $label) if (isset($in[$k]) && $in[$k] !== '') $data[$k] = $clean($in[$k]);

$errors = [];
foreach ($form['required'] as $k) if (($data[$k] ?? '') === '') $errors[] = "$k is required";
foreach (['mobile', 'whatsapp'] as $k) {
    if (isset($data[$k])) {
        $digits = substr(preg_replace('/\D/', '', $data[$k]), -10);
        if (!preg_match('/^[6-9]\d{9}$/', $digits)) $errors[] = "$k is not a valid Indian mobile number";
        else $data[$k] = $digits;
    }
}
if (isset($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) $errors[] = 'email is not valid';
if (isset($data['name']) && mb_strlen($data['name']) < 2) $errors[] = 'name is too short';
if ($errors) out(422, ['ok' => false, 'error' => 'Please check the form: ' . implode('; ', $errors) . '.']);

$page = $clean($in['page'] ?? '');
$ref  = $form['prefix'] . '-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
$when = date('Y-m-d H:i');

/* ---------- 1. Keep a copy ---------- */
$saved = false;
if ($dir !== '') {
    $file = "$dir/leads-" . date('Y-m') . '.csv';
    $isNew = !is_file($file);
    $fh = fopen($file, 'a');
    if ($fh && flock($fh, LOCK_EX)) {
        $cell = fn($s) => preg_match('/^[=+\-@\t\r]/', $s) ? "'" . $s : $s; // stop spreadsheet formulas
        if ($isNew) { fwrite($fh, "\xEF\xBB\xBF"); fputcsv($fh, ['Received (IST)', 'Ref', 'Type', 'Name', 'Mobile', 'Email', 'Details', 'Page'], ',', '"', ''); }
        $details = [];
        foreach ($data as $k => $v) if (!in_array($k, ['name', 'mobile', 'email'], true)) $details[] = $form['fields'][$k] . ': ' . $v;
        $saved = fputcsv($fh, array_map($cell, [$when, $ref, $form['title'], $data['name'] ?? '', $data['mobile'] ?? '', $data['email'] ?? '', implode(' | ', $details), $page]), ',', '"', '') !== false;
        flock($fh, LOCK_UN); fclose($fh);
    }
}

/* ---------- 2. Email the showroom ---------- */
$lines = ["New {$form['title']} from the website", "Ref: $ref", "Received: $when IST", ''];
foreach ($data as $k => $v) $lines[] = str_pad($form['fields'][$k] . ':', 22) . $v;
if (isset($data['mobile'])) { $lines[] = ''; $lines[] = 'Call: tel:+91' . $data['mobile']; $lines[] = 'WhatsApp: https://wa.me/91' . ($data['whatsapp'] ?? $data['mobile']); }
if ($page) { $lines[] = ''; $lines[] = "Sent from: $page"; }

$subjectBits = array_filter([$form['title'], $data['name'] ?? ($data['email'] ?? ''), $data['car'] ?? trim(($data['brand'] ?? '') . ' ' . ($data['model'] ?? ''))]);
$subject = '=?UTF-8?B?' . base64_encode('[' . SITE_NAME . '] ' . implode(' — ', $subjectBits)) . '?=';
$fromHost = preg_replace('/^www\./', '', $host) ?: 'localhost';
$headers = [
    'From: ' . SITE_NAME . " Website <no-reply@$fromHost>",
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: dharvika-lead',
];
if (isset($data['email'])) $headers[] = 'Reply-To: ' . $data['email'];
$mailed = @mail(LEAD_TO, $subject, implode("\r\n", $lines), implode("\r\n", $headers));

if (!$saved && !$mailed) out(500, ['ok' => false, 'error' => 'We could not record your request just now.']);
out(200, ['ok' => true, 'ref' => $ref]);
