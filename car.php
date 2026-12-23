<?php
/*
 * One car's page, ready for search engines, AI assistants and link previews (WhatsApp,
 * Facebook): the normal car.html, with this car's title, description, photo, schema.org data
 * and a plain-text summary already in the HTML. The page then works exactly as before in the
 * browser (car.js fills in the gallery, EMI calculator and so on).
 *
 * Unknown, hidden or sold cars answer 404 so search engines drop them.
 */
require __DIR__ . '/_inc/seo.php';

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache, max-age=0');
header('X-LiteSpeed-Cache-Control: no-cache');

$id = (string) ($_GET['id'] ?? '');
$car = null;
if (preg_match('/^[A-Za-z0-9_-]{1,80}$/', $id)) {
    foreach (dm_public_cars() as $c) if ((string) $c['id'] === $id) { $car = $c; break; }
}

$html = (string) file_get_contents(__DIR__ . '/car.html');
$e = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES | ENT_HTML5, 'UTF-8');

if (!$car) {
    http_response_code(404);
    echo str_replace('</head>', "  <meta name=\"robots\" content=\"noindex\" />\n</head>", $html);
    exit;
}

$name = dm_car_name($car) . ' ' . ($car['variant'] ?? '');
$title = 'Used ' . $name . ' — ' . dm_lakh($car['price'] ?? 0) . ' | Dharvika Motors, Indore';
$desc = dm_car_description($car);
$url = dm_car_url($car);
$photo = dm_abs(dm_car_photos($car)[0]);

$set = function (string $pattern, string $value) use (&$html) {
    $html = preg_replace_callback($pattern, fn($m) => $m[1] . $value . $m[2], $html, 1);
};
$set('~(<title>).*?(</title>)~s', $e($title));
$set('~(<meta name="description" content=")[^"]*(")~', $e($desc));
$set('~(<link rel="canonical" href=")[^"]*(")~', $e($url));
$set('~(<meta property="og:url" content=")[^"]*(")~', $e($url));
$set('~(<meta property="og:title" content=")[^"]*(")~', $e($title));
$set('~(<meta property="og:description" content=")[^"]*(")~', $e($desc));
$set('~(<meta property="og:image" content=")[^"]*(")~', $e($photo));
$set('~(<meta property="og:image:alt" content=")[^"]*(")~', $e($name));
$set('~(<meta name="twitter:title" content=")[^"]*(")~', $e($title));
$set('~(<meta name="twitter:description" content=")[^"]*(")~', $e($desc));
$set('~(<meta name="twitter:image" content=")[^"]*(")~', $e($photo));

$ld = json_encode(dm_car_schema($car), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
$html = str_replace('</head>', "  <script type=\"application/ld+json\" data-car>$ld</script>\n</head>", $html);

// Readable without JavaScript (AI crawlers, text browsers): the facts, in plain HTML.
$specs = array_filter([
    'Price' => dm_lakh($car['price'] ?? 0) . ' (fixed price, includes RC transfer)',
    'Year' => $car['year'] ?? '',
    'Kilometres' => number_format((int) ($car['km'] ?? 0)) . ' km',
    'Fuel' => $car['fuel'] ?? '',
    'Transmission' => $car['gear'] ?? '',
    'Ownership' => dm_owner($car['owner'] ?? 1),
    'Body type' => $car['body'] ?? '',
    'Seats' => $car['seats'] ?? '',
    'Colour' => $car['color'] ?? '',
    'Registration' => $car['reg'] ?? '',
    'Insurance' => trim(($car['insurance'] ?? '') . (!empty($car['insuranceTill']) ? ' till ' . $car['insuranceTill'] : '')),
    'Engine' => !empty($car['engine']) ? $car['engine'] . ' cc' : '',
    'Power' => !empty($car['power']) ? $car['power'] . ' bhp' : '',
]);
$rows = '';
foreach ($specs as $k => $v) $rows .= '<li><b>' . $e($k) . ':</b> ' . $e($v) . '</li>';
$feat = array_filter((array) ($car['features'] ?? []), 'is_string');
$noscript = '<noscript><section class="container" style="padding:24px 0">'
    . '<h1>' . $e('Used ' . $name) . '</h1><p>' . $e($desc) . '</p><ul>' . $rows . '</ul>'
    . ($feat ? '<p><b>Features:</b> ' . $e(implode(', ', $feat)) . '</p>' : '')
    . '<p>See it at our showroom: ' . $e(DM_ADDRESS) . '. Call ' . $e(DM_PHONE) . ' or WhatsApp to book a free test drive.</p>'
    . '</section></noscript>';
$html = preg_replace('~(<main id="main"[^>]*>)~', '$1' . "\n    " . str_replace(['\\', '$'], ['\\\\', '\\$'], $noscript), $html, 1);

echo $html;
