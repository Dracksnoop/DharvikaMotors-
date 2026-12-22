<?php
/* Dharvika Motors — admin panel API (JSON). Every call needs a signed-in session;
   every change also needs the page's CSRF token. */
require __DIR__ . '/_auth.php';
dm_headers();
header('Content-Type: application/json; charset=utf-8');
dm_session();

function reply(int $code, array $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

if (!dm_logged_in()) reply(401, ['ok' => false, 'error' => 'Please sign in again.', 'login' => true]);
$a = (string) ($_GET['a'] ?? '');
$post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
if ($post && !dm_csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) reply(403, ['ok' => false, 'error' => 'Your session expired. Please reload the page.']);
$in = [];
if ($post && str_starts_with((string) ($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
    $in = json_decode((string) file_get_contents('php://input', false, null, 0, 400000), true) ?: [];
}
if (dm_data_dir() === '') reply(500, ['ok' => false, 'error' => 'The server has no writable data folder. Ask your web host to check folder permissions.']);

const FUELS  = ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'];
const GEARS  = ['Manual', 'Automatic'];
const BODIES = ['Hatchback', 'Sedan', 'SUV', 'MUV'];
const TAGS   = ['', 'New arrival', 'Price drop', 'Low km', 'Rare find', 'Premium'];
const INSURE = ['', 'Comprehensive', 'Zero depreciation', 'Third party', 'Expired'];
const STATES = ['live', 'hidden', 'sold'];

function txt($v, int $max): string { return mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string) $v) ?? ''), 0, $max); }
function intv($v): ?int { return (is_numeric($v) || (is_string($v) && preg_match('/^\s*[\d,]+\s*$/', $v))) ? (int) str_replace(',', '', (string) $v) : null; }
function numv($v): ?float { return is_numeric($v) ? (float) $v : null; }
function find_index(array $cars, string $id): int { foreach ($cars as $i => $c) if (($c['id'] ?? '') === $id) return $i; return -1; }
function photo_ok(string $p): bool {
    return (bool) preg_match('#^(uploads/cars/[a-z0-9-]+\.(webp|jpg)|assets/cars/[a-z0-9-]+\.webp)$#', $p) && is_file(DM_ROOT . '/' . $p);
}
/** Delete uploaded photos no listing uses any more (never touches assets/). */
function clean_uploads(array $cars, array $candidates): void {
    $used = [];
    foreach ($cars as $c) foreach (($c['photos'] ?? []) as $p) $used[$p] = true;
    foreach ($candidates as $p) if (str_starts_with($p, 'uploads/cars/') && empty($used[$p]) && photo_ok($p)) @unlink(DM_ROOT . '/' . $p);
    // also tidy photos uploaded for a car that was never saved (older than a day)
    foreach (glob(dm_uploads_dir() . '/*.{webp,jpg}', GLOB_BRACE) ?: [] as $f) {
        $rel = 'uploads/cars/' . basename($f);
        if (empty($used[$rel]) && filemtime($f) < time() - 86400) @unlink($f);
    }
}

/** Check and tidy a car sent from the form. Returns [car, errors]. */
function clean_car(array $c, ?array $old): array {
    $e = [];
    $y = (int) date('Y');
    $car = [
        'id' => $old['id'] ?? '',
        'status' => in_array($c['status'] ?? '', STATES, true) ? $c['status'] : ($old['status'] ?? 'live'),
        'brand' => txt($c['brand'] ?? '', 40), 'model' => txt($c['model'] ?? '', 40), 'variant' => txt($c['variant'] ?? '', 60),
        'year' => intv($c['year'] ?? null), 'price' => intv($c['price'] ?? null),
    ];
    $was = intv($c['was'] ?? null); if ($was) $car['was'] = $was;
    $car += [
        'km' => intv($c['km'] ?? null), 'fuel' => $c['fuel'] ?? '', 'gear' => $c['gear'] ?? '', 'owner' => intv($c['owner'] ?? null),
        'body' => $c['body'] ?? '', 'seats' => intv($c['seats'] ?? null), 'color' => txt($c['color'] ?? '', 40),
        'reg' => strtoupper(txt($c['reg'] ?? '', 8)), 'regYear' => intv($c['regYear'] ?? null),
        'insurance' => in_array($c['insurance'] ?? '', INSURE, true) ? $c['insurance'] : '', 'insuranceTill' => txt($c['insuranceTill'] ?? '', 20),
        'engine' => intv($c['engine'] ?? null), 'power' => intv($c['power'] ?? null), 'mileage' => numv($c['mileage'] ?? null),
        'tag' => in_array($c['tag'] ?? '', TAGS, true) ? $c['tag'] : '',
        'features' => array_values(array_slice(array_filter(array_map(fn($f) => txt($f, 60), (array) ($c['features'] ?? []))), 0, 40)),
        'notes' => array_values(array_slice(array_filter(array_map(fn($f) => txt($f, 80), (array) ($c['notes'] ?? []))), 0, 12)),
        'photos' => array_values(array_unique(array_filter((array) ($c['photos'] ?? []), fn($p) => is_string($p) && photo_ok($p)))),
    ];
    if (!empty($old['credit'])) $car['credit'] = $old['credit'];
    if ($car['tag'] === '') unset($car['tag']);

    if ($car['brand'] === '') $e['brand'] = 'Choose the make.';
    if ($car['model'] === '') $e['model'] = 'Type the model, e.g. Swift.';
    if (!$car['year'] || $car['year'] < 1995 || $car['year'] > $y + 1) $e['year'] = 'Choose the year.';
    if (!$car['price'] || $car['price'] < 20000 || $car['price'] > 50000000) $e['price'] = 'Enter the price in rupees, e.g. 395000.';
    if (isset($car['was']) && $car['was'] <= ($car['price'] ?? 0)) $e['was'] = 'The old price must be higher than the new price (or leave it empty).';
    if ($car['km'] === null || $car['km'] < 0 || $car['km'] > 1000000) $e['km'] = 'Enter the kilometres driven.';
    if (!in_array($car['fuel'], FUELS, true)) $e['fuel'] = 'Choose the fuel.';
    if (!in_array($car['gear'], GEARS, true)) $e['gear'] = 'Choose manual or automatic.';
    if (!$car['owner'] || $car['owner'] < 1 || $car['owner'] > 6) $e['owner'] = 'Choose the number of owners.';
    if (!in_array($car['body'], BODIES, true)) $e['body'] = 'Choose the body type.';
    if (!$car['seats'] || $car['seats'] < 2 || $car['seats'] > 10) $e['seats'] = 'Choose the seats.';
    if ($car['reg'] !== '' && !preg_match('/^[A-Z]{2}-\d{1,2}$/', $car['reg'])) $e['reg'] = 'Write it like MP-09.';
    if ($car['reg'] === '') $car['reg'] = 'MP-09';
    if ($car['regYear'] && $car['year'] && ($car['regYear'] < $car['year'] || $car['regYear'] > $y)) $e['regYear'] = 'Registration year can’t be before the manufacturing year.';
    if (!$car['regYear']) $car['regYear'] = $car['year'];
    foreach (['engine' => [0, 8000], 'power' => [0, 1000]] as $k => [$lo, $hi]) if ($car[$k] !== null && ($car[$k] < $lo || $car[$k] > $hi)) $e[$k] = 'That number looks wrong.';
    if ($car['mileage'] !== null && ($car['mileage'] < 0 || $car['mileage'] > 100)) $e['mileage'] = 'That number looks wrong.';
    if ($car['status'] === 'live' && !$car['photos']) $e['photos'] = 'Add at least one photo before showing the car on the website.';
    foreach (['engine', 'power', 'mileage'] as $k) if ($car[$k] === null) unset($car[$k]);
    return [$car, $e];
}

function new_id(array $cars, array $car): string {
    $base = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(($car['year'] ?? '') . ' ' . ($car['model'] ?? 'car'))), '-') ?: 'car';
    do { $id = $base . '-' . substr(bin2hex(random_bytes(3)), 0, 4); } while (find_index($cars, $id) >= 0);
    return $id;
}

switch ($a) {
    case 'list':
        $creds = dm_creds();
        reply(200, ['ok' => true, 'cars' => dm_inventory_load(), 'defaultPassword' => !$creds['changed']]);

    case 'save': {
        if (!$post) reply(405, ['ok' => false]);
        $cars = dm_inventory_load();
        $id = (string) ($in['car']['id'] ?? '');
        $i = $id !== '' ? find_index($cars, $id) : -1;
        if ($id !== '' && $i < 0) reply(404, ['ok' => false, 'error' => 'That car no longer exists. Reload the page.']);
        $old = $i >= 0 ? $cars[$i] : null;
        [$car, $errors] = clean_car((array) ($in['car'] ?? []), $old);
        if ($errors) reply(422, ['ok' => false, 'error' => 'Please fix the highlighted fields.', 'fields' => $errors]);
        if ($i >= 0) $cars[$i] = $car; else { $car['id'] = new_id($cars, $car); $car['added'] = date('c'); array_unshift($cars, $car); }
        if ($i >= 0 && !empty($old['added'])) $cars[$i]['added'] = $old['added'];
        if ($i >= 0) $cars[$i]['updated'] = date('c'); else $cars[0]['updated'] = date('c');
        if (!dm_inventory_save($cars)) reply(500, ['ok' => false, 'error' => 'Could not save. Please try again.']);
        clean_uploads($cars, $old['photos'] ?? []);
        reply(200, ['ok' => true, 'car' => $i >= 0 ? $cars[$i] : $cars[0], 'cars' => $cars]);
    }

    case 'status': case 'delete': case 'move': {
        if (!$post) reply(405, ['ok' => false]);
        $cars = dm_inventory_load();
        $i = find_index($cars, (string) ($in['id'] ?? ''));
        if ($i < 0) reply(404, ['ok' => false, 'error' => 'That car no longer exists. Reload the page.']);
        $gone = [];
        if ($a === 'status') {
            $s = (string) ($in['status'] ?? '');
            if (!in_array($s, STATES, true)) reply(400, ['ok' => false]);
            if ($s === 'live' && empty($cars[$i]['photos'])) reply(422, ['ok' => false, 'error' => 'Add a photo before showing this car on the website.']);
            $cars[$i]['status'] = $s; $cars[$i]['updated'] = date('c');
            if ($s === 'sold') $cars[$i]['soldAt'] = date('c');
        } elseif ($a === 'delete') {
            $gone = $cars[$i]['photos'] ?? [];
            array_splice($cars, $i, 1);
        } else {
            // swap with the neighbouring car in the list the person is looking at
            $j = find_index($cars, (string) ($in['swap'] ?? ''));
            if ($j < 0) reply(400, ['ok' => false, 'error' => 'Could not move that car.']);
            [$cars[$i], $cars[$j]] = [$cars[$j], $cars[$i]];
        }
        if (!dm_inventory_save($cars)) reply(500, ['ok' => false, 'error' => 'Could not save. Please try again.']);
        if ($gone) clean_uploads($cars, $gone);
        reply(200, ['ok' => true, 'cars' => $cars]);
    }

    case 'upload': {
        if (!$post) reply(405, ['ok' => false]);
        $f = $_FILES['photo'] ?? null;
        if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK) reply(400, ['ok' => false, 'error' => ($f['error'] ?? 0) === UPLOAD_ERR_INI_SIZE ? 'That photo is too large.' : 'The photo did not upload. Please try again.']);
        if ($f['size'] > 15 * 1024 * 1024) reply(413, ['ok' => false, 'error' => 'That photo is too large (15 MB max).']);
        $info = @getimagesize($f['tmp_name']);
        $loaders = [IMAGETYPE_JPEG => 'imagecreatefromjpeg', IMAGETYPE_PNG => 'imagecreatefrompng', IMAGETYPE_WEBP => 'imagecreatefromwebp'];
        if (!$info || !isset($loaders[$info[2]]) || !function_exists($loaders[$info[2]])) reply(415, ['ok' => false, 'error' => 'Please use a JPG, PNG or WebP photo.']);
        if ($info[0] * $info[1] > 50e6) reply(413, ['ok' => false, 'error' => 'That photo is too large.']);
        $src = @$loaders[$info[2]]($f['tmp_name']);
        if (!$src) reply(415, ['ok' => false, 'error' => 'That file could not be read as a photo.']);
        // Turn phone photos the right way up
        if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
            $o = (int) (@exif_read_data($f['tmp_name'])['Orientation'] ?? 1);
            $rot = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
            if ($rot) { $r = imagerotate($src, $rot, 0); if ($r) { imagedestroy($src); $src = $r; } }
        }
        // Re-draw into a fresh image (max 1600 × 1200): this also strips anything hidden in the file
        $w = imagesx($src); $h = imagesy($src);
        $s = min(1, 1600 / $w, 1200 / $h);
        $nw = max(1, (int) round($w * $s)); $nh = max(1, (int) round($h * $s));
        $dst = imagecreatetruecolor($nw, $nh);
        imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
        imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
        imagedestroy($src);
        $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower((string) ($_POST['hint'] ?? 'car'))), '-') ?: 'car';
        $slug = substr($slug, 0, 40);
        $dir = dm_uploads_dir();
        $webp = function_exists('imagewebp');
        $name = $slug . '-' . date('ymd') . '-' . bin2hex(random_bytes(4)) . ($webp ? '.webp' : '.jpg');
        $ok = $webp ? imagewebp($dst, "$dir/$name", 80) : imagejpeg($dst, "$dir/$name", 84);
        imagedestroy($dst);
        if (!$ok) reply(500, ['ok' => false, 'error' => 'Could not save the photo on the server.']);
        @chmod("$dir/$name", 0644);
        reply(200, ['ok' => true, 'url' => "uploads/cars/$name", 'w' => $nw, 'h' => $nh]);
    }

    case 'leads': {
        $rows = [];
        $files = glob(dm_data_dir() . '/leads/leads-*.csv') ?: [];
        rsort($files);
        foreach (array_slice($files, 0, 3) as $file) {
            $h = fopen($file, 'r'); if (!$h) continue;
            $head = fgetcsv($h, 0, ',', '"', '');
            while (($r = fgetcsv($h, 0, ',', '"', '')) !== false) {
                if (count($r) < 7) continue;
                $rows[] = ['at' => $r[0], 'ref' => $r[1], 'type' => $r[2], 'name' => $r[3], 'mobile' => $r[4], 'email' => ltrim($r[5], "'"), 'details' => $r[6], 'page' => $r[7] ?? ''];
            }
            fclose($h);
        }
        usort($rows, fn($x, $y) => strcmp($y['at'] . $y['ref'], $x['at'] . $x['ref']));
        reply(200, ['ok' => true, 'leads' => array_slice($rows, 0, 300)]);
    }

    case 'password': {
        if (!$post) reply(405, ['ok' => false]);
        $c = dm_creds();
        if (!password_verify((string) ($in['old'] ?? ''), $c['hash'])) reply(422, ['ok' => false, 'error' => 'The current password is wrong.']);
        $new = (string) ($in['new'] ?? '');
        if (mb_strlen($new) < 8) reply(422, ['ok' => false, 'error' => 'Use at least 8 characters.']);
        if (!dm_set_password($c['user'], $new)) reply(500, ['ok' => false, 'error' => 'Could not save the new password.']);
        session_regenerate_id(true);
        reply(200, ['ok' => true]);
    }
}
reply(400, ['ok' => false, 'error' => 'Unknown action']);
